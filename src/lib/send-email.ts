const FROM = process.env.EMAIL_FROM || "WhoPay <noreply@whopay.app>"

function buildEmailHtml(otp: string, purpose: "verification" | "reset"): string {
  const title = purpose === "verification"
    ? "Verify your email"
    : "Reset your password"

  const body = purpose === "verification"
    ? "Enter this code to verify your email address and create your account."
    : "Enter this code to reset your password."

  return `
    <div style="font-family: 'Nunito', Arial, sans-serif; max-width: 480px; margin: 0 auto; padding: 32px 24px; background: linear-gradient(135deg, #0a0a1a 0%, #1a1a3e 100%); border-radius: 16px;">
      <div style="text-align: center; margin-bottom: 24px;">
        <h1 style="color: #f5f0ff; font-size: 28px; margin: 0; font-weight: 800;">WhoPay</h1>
        <p style="color: #3b82f6; font-size: 14px; margin: 4px 0 0;">Spin it. Roll it. You pay it!</p>
      </div>
      <div style="background: rgba(255,255,255,0.05); border-radius: 12px; padding: 24px; text-align: center;">
        <p style="color: #c4b5fd; font-size: 16px; margin: 0 0 16px;">${title}</p>
        <p style="color: #9ca3af; font-size: 13px; margin: 0 0 16px;">${body}</p>
        <div style="background: #12122a; border: 2px solid #3b82f6; border-radius: 12px; padding: 16px 32px; display: inline-block; letter-spacing: 12px;">
          <span style="font-size: 36px; font-weight: 900; color: #f5f0ff;">${otp}</span>
        </div>
        <p style="color: #6b7280; font-size: 12px; margin: 16px 0 0;">
          This code expires in 10 minutes. If you didn't request this, ignore this email.
        </p>
      </div>
    </div>
  `
}

export async function sendOtpEmail(
  email: string,
  otp: string,
  purpose: "verification" | "reset"
): Promise<{ success: boolean; error?: string }> {
  if (process.env.NODE_ENV === "development") {
    console.log(`
┌────────────────────────────────────────────────────────┐
│  🔑 WHOPAY AUTHENTICATION OTP                          │
├────────────────────────────────────────────────────────┤
│  Recipient:  ${email.padEnd(41)} │
│  Purpose:    ${purpose.padEnd(41)} │
│  OTP Code:   ${otp.padEnd(41)} │
├────────────────────────────────────────────────────────┤
│  Copy and enter this code on the verification page.    │
└────────────────────────────────────────────────────────┘
`);
  }

  if (
    !process.env.RESEND_API_KEY ||
    !process.env.RESEND_API_KEY.startsWith("re_")
  ) {
    if (process.env.NODE_ENV === "development") {
      console.warn("⚠️ Resend API key is not configured. Falling back to console OTP.");
    }
    return { success: true };
  }

  try {
    const { Resend } = await import("resend")
    const resend = new Resend(process.env.RESEND_API_KEY)

    const subject =
      purpose === "verification"
        ? "Verify your WhoPay account"
        : "Reset your WhoPay password"

    const { error } = await resend.emails.send({
      from: FROM,
      to: email,
      subject,
      html: buildEmailHtml(otp, purpose),
    })

    if (error) {
      console.error("Resend error:", error)
      return { success: false, error: error.message }
    }

    return { success: true }
  } catch (err) {
    console.error("Send email error:", err)
    return { success: false, error: "Failed to send email" }
  }
}
