import { NextResponse } from "next/server"
import clientPromise from "@/lib/mongodb"
import { verifyOtpSchema } from "@/lib/validation"
import { checkRateLimit } from "@/lib/rate-limit"
import { verifyOtpHash, MAX_ATTEMPTS } from "@/lib/otp"
import { logAuditEvent, getRequestMetadata } from "@/lib/audit"

export async function POST(request: Request) {
  try {
    const body = await request.json()

    // 1. Zod validation
    const parsed = verifyOtpSchema.safeParse(body)
    if (!parsed.success) {
      const firstError = parsed.error.issues[0]
      return NextResponse.json({ error: firstError.message }, { status: 400 })
    }

    const { email, otp } = parsed.data
    const normalizedEmail = email.toLowerCase().trim()

    // 2. Rate limiting
    const rateCheck = await checkRateLimit("verify-otp", undefined, normalizedEmail)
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

    // 3. Find the stored verification token
    const tokenDoc = await db
      .collection("verification_tokens")
      .findOne({ identifier: normalizedEmail })

    if (!tokenDoc) {
      return NextResponse.json(
        { error: "No verification code found. Request a new one." },
        { status: 400 }
      )
    }

    // 4. Check expiry
    if (new Date() > tokenDoc.expires) {
      await db.collection("verification_tokens").deleteOne({ _id: tokenDoc._id })
      return NextResponse.json(
        { error: "Verification code expired. Request a new one." },
        { status: 400 }
      )
    }

    // 5. Check attempt limit
    const attempts = (tokenDoc.attempts || 0) + 1
    await db.collection("verification_tokens").updateOne(
      { _id: tokenDoc._id },
      { $inc: { attempts: 1 } }
    )

    if (attempts > MAX_ATTEMPTS) {
      await db.collection("verification_tokens").deleteOne({ _id: tokenDoc._id })
      return NextResponse.json(
        { error: "Too many incorrect attempts. Request a new code." },
        { status: 429 }
      )
    }

    // 6. Verify OTP using hash + salt (timing-safe comparison)
    const isValid = verifyOtpHash(otp, tokenDoc.tokenHash, tokenDoc.tokenSalt)
    if (!isValid) {
      return NextResponse.json(
        { error: "Invalid verification code" },
        { status: 400 }
      )
    }

    // 7. Delete OTP after successful verification
    await db.collection("verification_tokens").deleteOne({ _id: tokenDoc._id })

    // 8. Mark email as verified if this was a verification OTP
    if (tokenDoc.purpose === "verification" || !tokenDoc.purpose) {
      await db.collection("users").updateOne(
        { email: normalizedEmail },
        { $set: { emailVerified: new Date(), updatedAt: new Date() } }
      )
    }

    // 9. Audit log
    const { ip, userAgent } = getRequestMetadata(request)
    logAuditEvent({
      action: "email_verified",
      userId: normalizedEmail,
      email: normalizedEmail,
      ip,
      userAgent,
    })

    return NextResponse.json({
      success: true,
      message: "Email verified successfully",
    })
  } catch (err) {
    console.error("Verify OTP error:", err)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
