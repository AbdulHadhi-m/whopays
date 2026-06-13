import { NextRequest } from "next/server";
import clientPromise from "@/lib/mongodb";

type LimitTarget = "ip" | "user" | "both";

interface RateLimitConfig {
  window: number;
  max: number;
  target: LimitTarget;
}

const LIMITS: Record<string, RateLimitConfig> = {
  // ── Authentication (strict) ──────────────────────────────────────────────
  login:             { window: 15 * 60 * 1000, max: 5,  target: "ip" },
  register:          { window: 60 * 60 * 1000, max: 3,  target: "both" },
  "send-otp":        { window: 15 * 60 * 1000, max: 3,  target: "both" },
  "verify-otp":      { window: 10 * 60 * 1000, max: 5,  target: "both" },
  "forgot-password": { window: 60 * 60 * 1000, max: 3,  target: "both" },
  "reset-password":  { window: 60 * 60 * 1000, max: 3,  target: "both" },
  "email-otp":       { window: 15 * 60 * 1000, max: 5,  target: "ip" },

  // ── Authenticated actions ────────────────────────────────────────────────
  "update-profile":  { window: 60 * 1000,  max: 5,   target: "user" },
  spin:              { window: 1000,        max: 10,  target: "user" },

  // ── Group management ─────────────────────────────────────────────────────
  "create-group":    { window: 60 * 1000,  max: 3,   target: "user" },
  "update-group":    { window: 60 * 1000,  max: 10,  target: "user" },
  "delete-group":    { window: 60 * 1000,  max: 5,   target: "user" },

  // ── Read endpoints ───────────────────────────────────────────────────────
  "get-groups":      { window: 60 * 1000,  max: 30,  target: "user" },
  "get-leaderboard": { window: 60 * 1000,  max: 60,  target: "user" },
  "get-history":     { window: 60 * 1000,  max: 30,  target: "user" },
};

// Progressive back-off delays (in ms) per consecutive failure bucket
const PROGRESSIVE_DELAYS = [0, 1000, 3000, 8000, 20000, 60000];

export function getClientIp(req: NextRequest | Request): string {
  return (
    req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    req.headers.get("x-real-ip") ||
    "127.0.0.1"
  );
}

function getIpFromHeaders(headers: Headers): string {
  return (
    headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    headers.get("x-real-ip") ||
    "unknown"
  );
}

export function getRequestIp(req: Request): string {
  return getIpFromHeaders(req.headers);
}

// Helper for auth API routes that receive a standard `Request` object
export function ipFromRequest(request: Request): string {
  return (
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    request.headers.get("x-real-ip") ||
    "127.0.0.1"
  );
}

// ── Core rate-limit check ───────────────────────────────────────────────────

export async function checkRateLimit(
  action: string,
  req?: NextRequest | Request,
  userIdOrIp?: string
): Promise<{ allowed: boolean; retryAfter?: number }> {
  const config = LIMITS[action];
  if (!config) return { allowed: true };

  let client;
  try {
    client = await clientPromise;
  } catch {
    return { allowed: true };
  }
  if (!client) return { allowed: true };

  const ip = req ? getClientIp(req) : (userIdOrIp || "127.0.0.1");

  const identifiers: string[] = [];
  if (config.target === "ip" || config.target === "both") {
    identifiers.push(`${action}:ip:${ip}`);
  }
  const targetUserId = config.target === "user" ? userIdOrIp : undefined;
  if (config.target === "user" || (config.target === "both" && targetUserId)) {
    identifiers.push(`${action}:user:${targetUserId}`);
  }
  if (identifiers.length === 0) return { allowed: true };

  const db = client.db();
  const collection = db.collection("rate_limits");
  const now = Date.now();

  // Clean expired entries (sampling — 1 % chance per call to reduce write load)
  if (Math.random() < 0.01) {
    await collection.deleteMany({ expiresAt: { $lt: new Date(now) } }).catch(() => {});
  }

  // Check all applicable keys
  for (const key of identifiers) {
    const count = await collection.countDocuments({
      key,
      createdAt: { $gte: new Date(now - config.window) },
    });

    if (count >= config.max) {
      const withinWindow = await collection
        .find({ key, createdAt: { $gte: new Date(now - config.window) } })
        .sort({ createdAt: 1 })
        .skip(Math.max(0, count - config.max))
        .limit(1)
        .toArray();

      const retryAfter = withinWindow[0]
        ? Math.max(1, Math.ceil(
            (withinWindow[0].createdAt.getTime() + config.window - now) / 1000
          ))
        : Math.ceil(config.window / 1000);

      // Log rate-limit hit for security monitoring
      logRateLimitHit(action, ip, targetUserId).catch(() => {});

      return { allowed: false, retryAfter };
    }
  }

  // Insert rate-limit records
  const records = identifiers.map((key) => ({
    key,
    createdAt: new Date(now),
    expiresAt: new Date(now + config.window * 2),
  }));
  if (records.length > 0) {
    await collection.insertMany(records);
  }

  return { allowed: true };
}

// ── Progressive-delay check for sensitive actions (login) ──────────────────

export async function checkProgressiveRateLimit(
  action: string,
  identifier: string,
  ip: string
): Promise<{ allowed: boolean; retryAfter?: number; delayMs: number }> {
  let client;
  try {
    client = await clientPromise;
  } catch {
    return { allowed: true, delayMs: 0 };
  }
  if (!client) return { allowed: true, delayMs: 0 };

  const db = client.db();
  const collection = db.collection("rate_limits");
  const now = Date.now();
  const config = LIMITS[action];
  if (!config) return { allowed: true, delayMs: 0 };

  const mainKey = `${action}:ip:${ip}`;
  const streakKey = `${action}:streak:${identifier}`;

  // Hard limit: block if exceeding window max
  const count = await collection.countDocuments({
    key: mainKey,
    createdAt: { $gte: new Date(now - config.window) },
  });

  if (count >= config.max) {
    logRateLimitHit(action, ip, identifier).catch(() => {});
    const withinWindow = await collection
      .find({ key: mainKey, createdAt: { $gte: new Date(now - config.window) } })
      .sort({ createdAt: 1 })
      .skip(Math.max(0, count - config.max))
      .limit(1)
      .toArray();
    const retryAfter = withinWindow[0]
      ? Math.max(1, Math.ceil((withinWindow[0].createdAt.getTime() + config.window - now) / 1000))
      : Math.ceil(config.window / 1000);
    return { allowed: false, retryAfter, delayMs: 0 };
  }

  // Progressive delay based on consecutive-failure streak
  const streakDoc = await collection.findOne({ key: streakKey });
  const consecutiveFailures = (streakDoc?.count as number) || 0;
  const delayBucket = Math.min(consecutiveFailures, PROGRESSIVE_DELAYS.length - 1);
  const delayMs = PROGRESSIVE_DELAYS[delayBucket];

  // Write rate-limit record
  await collection.insertOne({
    key: mainKey,
    createdAt: new Date(now),
    expiresAt: new Date(now + config.window * 2),
  });

  return { allowed: true, retryAfter: 0, delayMs };
}

// ── Streak management ───────────────────────────────────────────────────────

export async function incrementFailureStreak(
  action: string,
  identifier: string
): Promise<void> {
  let client;
  try {
    client = await clientPromise;
  } catch {
    return;
  }
  if (!client) return;

  const db = client.db();
  const collection = db.collection("rate_limits");
  const key = `${action}:streak:${identifier}`;

  await collection.updateOne(
    { key },
    { $inc: { count: 1 }, $setOnInsert: { createdAt: new Date(), expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000) } },
    { upsert: true }
  );
}

export async function resetFailureStreak(
  action: string,
  identifier: string
): Promise<void> {
  let client;
  try {
    client = await clientPromise;
  } catch {
    return;
  }
  if (!client) return;

  const db = client.db();
  const collection = db.collection("rate_limits");
  await collection.deleteMany({ key: `${action}:streak:${identifier}` });
}

// ── Audit logging for rate-limit events ─────────────────────────────────────

async function logRateLimitHit(
  action: string,
  ip: string,
  userId?: string
): Promise<void> {
  let client;
  try {
    client = await clientPromise;
  } catch {
    return;
  }
  if (!client) return;

  try {
    const db = client.db();
    await db.collection("rate_limit_events").insertOne({
      action,
      ip,
      userId: userId || null,
      timestamp: new Date(),
    });
  } catch {
    // Non-blocking — logging should never break the request
  }
}
