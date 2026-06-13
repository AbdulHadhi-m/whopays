import clientPromise from "@/lib/mongodb";

export type AuditAction =
  | "login"
  | "register"
  | "password_reset"
  | "email_verified"
  | "profile_update"
  | "logout"
  | "rate_limited";

interface AuditEntry {
  action: AuditAction;
  userId: string;
  email: string;
  ip: string;
  userAgent?: string;
  metadata?: Record<string, unknown>;
  createdAt?: Date;
}

/**
 * Log a security-sensitive action to the audit_logs collection.
 */
export async function logAuditEvent(entry: AuditEntry) {
  const client = await clientPromise;
  if (!client) return;

  try {
    const db = client.db();
    await db.collection("audit_logs").insertOne({
      ...entry,
      createdAt: new Date(),
    });
  } catch (err) {
    console.error("Audit log error:", err);
  }
}

/**
 * Shortcut to extract IP and User-Agent from a Request-like object.
 */
export function getRequestMetadata(req: Request): {
  ip: string;
  userAgent: string;
} {
  const headers = req.headers;
  const ip =
    headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    headers.get("x-real-ip") ||
    "unknown";
  const userAgent = headers.get("user-agent") || "unknown";
  return { ip, userAgent };
}
