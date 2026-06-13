import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/auth";
import clientPromise from "@/lib/mongodb";
import { z } from "zod";
import { checkRateLimit } from "@/lib/rate-limit";

const patchGroupSchema = z.object({
  name: z.string().trim().min(1).max(30).optional(),
  emoji: z.string().min(1).max(50).optional(),
  members: z.array(z.string().trim().min(1)).min(2).max(50).optional(),
  rounds: z.number().int().min(0).optional(),
  totalPaid: z.number().min(0).optional(),
  activity: z.array(z.object({
    name: z.string(),
    action: z.string(),
    time: z.string(),
    amount: z.number().optional(),
  })).optional(),
});

export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const session = await auth();
    if (!session?.user?.email) {
      return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
    }

    const rateCheck = await checkRateLimit("update-group", req, session.user.email);
    if (!rateCheck.allowed) {
      return NextResponse.json(
        { error: `Too many requests. Try again in ${rateCheck.retryAfter}s` },
        { status: 429 }
      );
    }

    const { id } = await params;
    const body = await req.json();

    const parsed = patchGroupSchema.safeParse(body);
    if (!parsed.success) {
      const firstError = parsed.error.issues[0];
      return NextResponse.json({ error: firstError.message }, { status: 400 });
    }

    const client = await clientPromise;
    if (!client) {
      return NextResponse.json({ error: "Database unavailable" }, { status: 503 });
    }

    const db = client.db();
    const update: Record<string, unknown> = { updatedAt: new Date(), ...parsed.data };

    const result = await db.collection("groups").updateOne(
      { _id: id as unknown as import("mongodb").ObjectId, userId: session.user.email },
      { $set: update },
    );

    if (result.matchedCount === 0) {
      return NextResponse.json({ error: "Group not found" }, { status: 404 });
    }

    return NextResponse.json({ success: true });
  } catch (err) {
    console.error("PATCH groups error:", err);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const session = await auth();
    if (!session?.user?.email) {
      return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
    }

    const rateCheck = await checkRateLimit("delete-group", req, session.user.email);
    if (!rateCheck.allowed) {
      return NextResponse.json(
        { error: `Too many requests. Try again in ${rateCheck.retryAfter}s` },
        { status: 429 }
      );
    }

    const { id } = await params;

    const client = await clientPromise;
    if (!client) {
      return NextResponse.json({ error: "Database unavailable" }, { status: 503 });
    }

    const db = client.db();
    const result = await db.collection("groups").deleteOne({
      _id: id as unknown as import("mongodb").ObjectId,
      userId: session.user.email,
    });

    if (result.deletedCount === 0) {
      return NextResponse.json({ error: "Group not found" }, { status: 404 });
    }

    return NextResponse.json({ success: true });
  } catch (err) {
    console.error("DELETE groups error:", err);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
