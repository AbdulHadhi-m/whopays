import { NextRequest } from "next/server";
import clientPromise from "@/lib/mongodb";

type LimitTarget = "ip" | "user" | "both";

interface RateLimitConfig {
  window: number;
  max: number;
  target: LimitTarget;
}

const LIMITS: Record<string, RateLimitConfig> = {
  register: { window: 15 * 60 * 1000, max: 5, target: "both" },
  "send-otp": { window: 60 * 1000, max: 3, target: "both" },
  "verify-otp": { window: 60 * 1000, max: 5, target: "both" },
  "forgot-password": { window: 15 * 60 * 1000, max: 3, target: "both" },
  "reset-password": { window: 60 * 1000, max: 3, target: "both" },
  login: { window: 60 * 1000, max: 5, target: "ip" },
  "update-profile": { window: 60 * 1000, max: 5, target: "user" },
  spin: { window: 1000, max: 10, target: "user" },
};

export function getClientIp(req: NextRequest): string {
  return (
    req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    req.headers.get("x-real-ip") ||
    "127.0.0.1"
  );
}

export async function checkRateLimit(
  action: string,
  req?: NextRequest,
  userId?: string
): Promise<{ allowed: boolean; retryAfter?: number }> {
  const config = LIMITS[action];
  if (!config) return { allowed: true };

  const client = await clientPromise;
  if (!client) return { allowed: true };

  const ip = req ? getClientIp(req) : "127.0.0.1";

  const identifiers: string[] = [];
  if (config.target === "ip" || config.target === "both") {
    identifiers.push(`${action}:ip:${ip}`);
  }
  if (config.target === "user" || (config.target === "both" && userId)) {
    identifiers.push(`${action}:user:${userId}`);
  }
  if (identifiers.length === 0) return { allowed: true };

  const db = client.db();
  const collection = db.collection("rate_limits");
  const now = Date.now();

  // Clean expired entries
  await collection.deleteMany({ expiresAt: { $lt: new Date(now) } });

  // Check all applicable keys
  for (const key of identifiers) {
    const count = await collection.countDocuments({
      key,
      createdAt: { $gte: new Date(now - config.window) },
    });

    if (count >= config.max) {
      const oldest = await collection
        .find({ key })
        .sort({ createdAt: 1 })
        .limit(1)
        .toArray();

      const retryAfter = oldest[0]
        ? Math.ceil(
            (oldest[0].createdAt.getTime() + config.window - now) / 1000
          )
        : Math.ceil(config.window / 1000);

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
