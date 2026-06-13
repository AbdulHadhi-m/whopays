const TURNSTILE_SECRET = process.env.TURNSTILE_SECRET_KEY || "";

/**
 * Verify a Cloudflare Turnstile token server-side.
 * Returns true only if the token is valid.
 * In production, missing secret key is treated as a blocker.
 */
export async function verifyTurnstileToken(
  token: string | undefined,
  ip?: string
): Promise<boolean> {
  if (!TURNSTILE_SECRET) {
    if (process.env.NODE_ENV === "production") {
      console.error("TURNSTILE_SECRET_KEY not set — blocking request");
      return false;
    }
    console.warn("TURNSTILE_SECRET_KEY not set — skipping Turnstile verification (dev only)");
    return true;
  }
  if (!token) {
    console.error("Turnstile token missing but secret is configured");
    return false;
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
