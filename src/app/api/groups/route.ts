import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/auth";
import clientPromise from "@/lib/mongodb";
import { createGroupSchema } from "@/lib/validation";
import { checkRateLimit } from "@/lib/rate-limit";

export async function GET(req: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user?.email) {
      return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
    }

    const rateCheck = await checkRateLimit("get-groups", req, session.user.email);
    if (!rateCheck.allowed) {
      return NextResponse.json(
        { error: `Too many requests. Try again in ${rateCheck.retryAfter}s` },
        { status: 429 }
      );
    }

    const client = await clientPromise;
    if (!client) {
      return NextResponse.json({ error: "Database unavailable" }, { status: 503 });
    }

    const db = client.db();
    const groups = await db
      .collection("groups")
      .find({ userId: session.user.email })
      .sort({ createdAt: -1 })
      .toArray();

    const mapped = groups.map((g) => ({
      id: g._id.toString(),
      name: g.name,
      emoji: g.emoji,
      members: g.members,
      rounds: g.rounds,
      totalPaid: g.totalPaid,
      activity: g.activity,
    }));

    return NextResponse.json(mapped);
  } catch (err) {
    console.error("GET groups error:", err);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user?.email) {
      return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
    }

    const rateCheck = await checkRateLimit("create-group", req, session.user.email);
    if (!rateCheck.allowed) {
      return NextResponse.json(
        { error: `Too many requests. Try again in ${rateCheck.retryAfter}s` },
        { status: 429 }
      );
    }

    const body = await req.json();

    const parsed = createGroupSchema.safeParse(body);
    if (!parsed.success) {
      const firstError = parsed.error.issues[0];
      return NextResponse.json({ error: firstError.message }, { status: 400 });
    }

    const { name, members, emoji } = parsed.data;

    const client = await clientPromise;
    if (!client) {
      return NextResponse.json({ error: "Database unavailable" }, { status: 503 });
    }

    const db = client.db();
    const id = body.id || `group-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;

    const doc = {
      _id: id,
      userId: session.user.email,
      name,
      emoji: emoji || "party",
      members,
      rounds: 0,
      totalPaid: 0,
      activity: [],
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    await db.collection("groups").insertOne(doc);

    return NextResponse.json({
      id: doc._id,
      name: doc.name,
      emoji: doc.emoji,
      members: doc.members,
      rounds: doc.rounds,
      totalPaid: doc.totalPaid,
      activity: doc.activity,
    }, { status: 201 });
  } catch (err) {
    console.error("POST groups error:", err);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
