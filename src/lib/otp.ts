import crypto from "crypto";

const OTP_LENGTH = 6;
const OTP_EXPIRY_MS = 10 * 60 * 1000; // 10 minutes
const MAX_ATTEMPTS = 5;

/**
 * Generate a cryptographically secure random OTP.
 */
export function generateOtp(): string {
  return crypto.randomInt(10 ** (OTP_LENGTH - 1), 10 ** OTP_LENGTH).toString();
}

/**
 * Hash the OTP with a random salt so plaintext OTPs are never stored.
 */
export function hashOtp(otp: string): { hash: string; salt: string } {
  const salt = crypto.randomBytes(16).toString("hex");
  const hash = crypto
    .createHash("sha256")
    .update(otp + salt)
    .digest("hex");
  return { hash, salt };
}

/**
 * Verify a plaintext OTP against a stored hash+salt.
 */
export function verifyOtpHash(
  otp: string,
  hash: string,
  salt: string
): boolean {
  const computed = crypto
    .createHash("sha256")
    .update(otp + salt)
    .digest("hex");
  return crypto.timingSafeEqual(Buffer.from(computed), Buffer.from(hash));
}

/**
 * Return the standard OTP expiry Date (10 minutes from now).
 */
export function getOtpExpiry(): Date {
  return new Date(Date.now() + OTP_EXPIRY_MS);
}

export { OTP_EXPIRY_MS, MAX_ATTEMPTS };
