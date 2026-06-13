import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/auth";
import clientPromise from "@/lib/mongodb";
import { updateProfileSchema } from "@/lib/validation";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";
import { logAuditEvent } from "@/lib/audit";

export async function PATCH(req: NextRequest) {
  try {
    // 1. Authorization — verify authenticated session
    const session = await auth();
    if (!session?.user?.email) {
      return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
    }

    const body = await req.json();

    // 2. Zod validation
    const parsed = updateProfileSchema.safeParse(body);
    if (!parsed.success) {
      const firstError = parsed.error.issues[0];
      return NextResponse.json({ error: firstError.message }, { status: 400 });
    }

    const { name, avatarStyle } = parsed.data;
    const trimmedName = name.trim();

    // 3. Rate limiting by user
    const rateCheck = await checkRateLimit("update-profile", req, session.user.email);
    if (!rateCheck.allowed) {
      return NextResponse.json(
        { error: `Too many attempts. Try again in ${rateCheck.retryAfter}s` },
        { status: 429 }
      );
    }

    // 4. Update user in MongoDB
    const client = await clientPromise;
    if (!client) {
      return NextResponse.json({ error: "Database unavailable" }, { status: 503 });
    }

    const db = client.db();
    const update: Record<string, unknown> = { name: trimmedName, updatedAt: new Date() };
    if (avatarStyle !== undefined) update.avatarStyle = avatarStyle;

    const result = await db.collection("users").updateOne(
      { email: session.user.email },
      { $set: update }
    );

    if (result.matchedCount === 0) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    // 5. Audit log
    const ip = getClientIp(req);
    logAuditEvent({
      action: "profile_update",
      userId: session.user.email,
      email: session.user.email,
      ip,
      userAgent: req.headers.get("user-agent") || "unknown",
      metadata: { oldName: session.user.name, newName: trimmedName, avatarStyle },
    });

    return NextResponse.json({ name: trimmedName, avatarStyle, success: true });
  } catch (err) {
    console.error("Update profile error:", err);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
