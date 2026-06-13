import { NextResponse } from "next/server"
import clientPromise from "@/lib/mongodb"
import bcrypt from "bcryptjs"
import { registerSchema } from "@/lib/validation"
import { sendOtpEmail } from "@/lib/send-email"
import { checkRateLimit } from "@/lib/rate-limit"
import { verifyTurnstileToken } from "@/lib/turnstile"
import { generateOtp, hashOtp, getOtpExpiry } from "@/lib/otp"
import { logAuditEvent, getRequestMetadata } from "@/lib/audit"

export async function POST(request: Request) {
  try {
    const body = await request.json()

    // 1. Zod validation
    const parsed = registerSchema.safeParse(body)
    if (!parsed.success) {
      const firstError = parsed.error.issues[0]
      return NextResponse.json(
        { error: firstError.message },
        { status: 400 }
      )
    }

    const { name, email, password, turnstileToken } = parsed.data

    // 2. Turnstile verification
    const validTurnstile = await verifyTurnstileToken(turnstileToken)
    if (!validTurnstile) {
      return NextResponse.json(
        { error: "Security check failed. Please try again." },
        { status: 400 }
      )
    }

    const normalizedEmail = email.toLowerCase().trim()

    // 3. Rate limit (IP + email)
    const rateCheck = await checkRateLimit("register", request, normalizedEmail)
    if (!rateCheck.allowed) {
      return NextResponse.json(
        { error: `Too many attempts. Try again in ${rateCheck.retryAfter}s` },
        { status: 429 }
      )
    }

    const client = await clientPromise
    if (!client) {
      return NextResponse.json({ error: "Database unavailable" }, { status: 500 })
    }

    const db = client.db()
    const existing = await db.collection("users").findOne({ email: normalizedEmail })

    if (existing) {
      if (existing.emailVerified) {
        return NextResponse.json(
          { error: "An account with this email already exists" },
          { status: 409 }
        )
      }
      // Allow re-registration if not yet verified — clean up old record
      await db.collection("users").deleteOne({ _id: existing._id })
    }

    const hashedPassword = await bcrypt.hash(password, 12)
    const trimmedName = name.trim()

    await db.collection("users").insertOne({
      name: trimmedName,
      email: normalizedEmail,
      password: hashedPassword,
      image: null,
      provider: "credentials",
      emailVerified: null,
      createdAt: new Date(),
      updatedAt: new Date(),
    })

    // 4. Generate and store hashed OTP
    const otp = generateOtp()
    const { hash, salt } = hashOtp(otp)
    const expires = getOtpExpiry()

    await db.collection("verification_tokens").deleteMany({
      identifier: normalizedEmail,
    })

    await db.collection("verification_tokens").insertOne({
      identifier: normalizedEmail,
      tokenHash: hash,
      tokenSalt: salt,
      expires,
      attempts: 0,
      purpose: "verification",
      createdAt: new Date(),
    })

    // 5. Send OTP via email
    const result = await sendOtpEmail(normalizedEmail, otp, "verification")
    if (!result.success) {
      await db.collection("verification_tokens").deleteMany({
        identifier: normalizedEmail,
      })
      return NextResponse.json(
        { error: result.error || "Failed to send email" },
        { status: 500 }
      )
    }

    // 6. Audit log
    const { ip, userAgent } = getRequestMetadata(request)
    logAuditEvent({
      action: "register",
      userId: normalizedEmail,
      email: normalizedEmail,
      ip,
      userAgent,
    })

    return NextResponse.json({
      success: true,
      message: "Verification code sent to your email",
    })
  } catch (err) {
    console.error("Register error:", err)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
