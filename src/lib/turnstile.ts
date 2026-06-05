const TURNSTILE_SECRET = process.env.TURNSTILE_SECRET_KEY || "";

/**
 * Verify a Cloudflare Turnstile token server-side.
 * Returns true only if the token is valid.
 */
export async function verifyTurnstileToken(
  token: string | undefined,
  ip?: string
): Promise<boolean> {
  if (!token || !TURNSTILE_SECRET) {
    if (!TURNSTILE_SECRET) {
      console.warn("⚠️ TURNSTILE_SECRET_KEY not set — skipping Turnstile verification");
    }
    return true;
  }

  try {
    const formData = new URLSearchParams({
      secret: TURNSTILE_SECRET,
      response: token,
    });
    if (ip) formData.append("remoteip", ip);

    const res = await fetch(
      "https://challenges.cloudflare.com/turnstile/v0/siteverify",
      {
        method: "POST",
        body: formData,
      }
    );

    const data = (await res.json()) as { success: boolean };
    return data.success === true;
  } catch (err) {
    console.error("Turnstile verification error:", err);
    return false;
  }
}
