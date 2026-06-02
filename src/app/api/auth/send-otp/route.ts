import { NextResponse } from "next/server"
import clientPromise from "@/lib/mongodb"
import { sendOtpSchema } from "@/lib/validation"
import { sendOtpEmail } from "@/lib/send-email"
import { checkRateLimit } from "@/lib/rate-limit"
import { verifyTurnstileToken } from "@/lib/turnstile"
import { generateOtp, hashOtp, getOtpExpiry } from "@/lib/otp"

export async function POST(request: Request) {
  try {
    const body = await request.json()

    // 1. Zod validation
    const parsed = sendOtpSchema.safeParse(body)
    if (!parsed.success) {
      const firstError = parsed.error.issues[0]
      return NextResponse.json({ error: firstError.message }, { status: 400 })
    }

    const { email, purpose, turnstileToken } = parsed.data
    const normalizedEmail = email.toLowerCase().trim()

    // 2. Turnstile verification
    const validTurnstile = await verifyTurnstileToken(turnstileToken)
    if (!validTurnstile) {
      return NextResponse.json(
        { error: "Security check failed. Please try again." },
        { status: 400 }
      )
    }

    // 3. Rate limiting
    const rateCheck = await checkRateLimit("send-otp", undefined, normalizedEmail)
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
      purpose,
      createdAt: new Date(),
    })

    // 5. Send email
    const result = await sendOtpEmail(normalizedEmail, otp, purpose)
    if (!result.success) {
      return NextResponse.json(
        { error: result.error || "Failed to send email" },
        { status: 500 }
      )
    }

    return NextResponse.json({
      success: true,
      message:
        purpose === "reset"
          ? "Password reset code sent to your email"
          : "Verification code sent to your email",
    })
  } catch (err) {
    console.error("Send OTP error:", err)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
