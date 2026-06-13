import { NextRequest, NextResponse } from "next/server";
import clientPromise, { getMockDb } from "@/lib/mongodb";
import { auth } from "@/auth";
import { gameParticipantsSchema } from "@/lib/validation";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";

// GET: Fetch current user's recent spins (limit to 10)
export async function GET(req: NextRequest) {
  const session = await auth();
  const userEmail = session?.user?.email;

  // Unauthenticated users get empty history
  if (!userEmail) {
    return NextResponse.json({ history: [], success: true });
  }

  const rateCheck = await checkRateLimit("get-history", req, userEmail);
  if (!rateCheck.allowed) {
    return NextResponse.json(
      { error: `Too many requests. Try again in ${rateCheck.retryAfter}s` },
      { status: 429 }
    );
  }

  try {
      const client = await clientPromise;
    if (client) {
      const db = client.db();
      const spins = await db
        .collection("spins")
        .find({ userEmail })
        .sort({ createdAt: -1 })
        .limit(10)
        .toArray();

      const history = spins.map((spin) => ({
        id: spin._id.toString(),
        participants: spin.participants,
        winner: spin.winner,
        createdAt: spin.createdAt.toISOString(),
        type: spin.type || "spin",
        dice1: spin.dice1,
        dice2: spin.dice2,
        spinnerName: spin.spinnerName,
      }));

      return NextResponse.json({ history, success: true });
    }
  } catch (err) {
    console.error("MongoDB GET error:", err);
  }

  // Fallback to mock in-memory DB — filter by userEmail
  const mockDb = getMockDb();
  const sortedHistory = [...mockDb]
    .filter((item) => item.userEmail === userEmail)
    .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime())
    .slice(0, 10)
    .map((item) => ({
      id: item.id,
      participants: item.participants,
      winner: item.winner,
      createdAt: item.createdAt.toISOString(),
      type: item.type || "spin",
      dice1: item.dice1,
      dice2: item.dice2,
      spinnerName: item.spinnerName,
    }));

  return NextResponse.json({ history: sortedHistory, success: true });
}

// POST: Trigger a new server spin and log it
export async function POST(req: NextRequest) {
  try {
    const body = await req.json();

    // 1. Zod validation
    const parsed = gameParticipantsSchema.safeParse(body);
    if (!parsed.success) {
      const firstError = parsed.error.issues[0];
      return NextResponse.json({ error: firstError.message }, { status: 400 });
    }

    const { participants, type = "spin", spinnerName } = parsed.data;

    // 2. Authorization — verify session
    const session = await auth();
    const userEmail = session?.user?.email;

    // 3. Rate limiting by user (or IP if not authenticated)
    const rateCheck = await checkRateLimit("spin", req, userEmail || getClientIp(req));
    if (!rateCheck.allowed) {
      return NextResponse.json(
        { error: `Too many requests. Try again in ${rateCheck.retryAfter}s` },
        { status: 429 }
      );
    }

    // 4. Server-side random selection
    let selectedIndex: number;
    let winnerName: string;
    let dice1: number | undefined;
    let dice2: number | undefined;

    if (type === "dice") {
      const N = participants.length;
      selectedIndex = Math.floor(Math.random() * N);
      winnerName = participants[selectedIndex];
      let found = false;
      for (let d1 = 1; d1 <= 6 && !found; d1++) {
        for (let d2 = 1; d2 <= 6 && !found; d2++) {
          if ((d1 + d2) % N === selectedIndex) {
            dice1 = d1;
            dice2 = d2;
            found = true;
          }
        }
      }
      if (!found) {
        dice1 = Math.floor(Math.random() * 6) + 1;
        dice2 = Math.floor(Math.random() * 6) + 1;
      }
    } else {
      selectedIndex = Math.floor(Math.random() * participants.length);
      winnerName = participants[selectedIndex];
    }

    const spinData: {
      type: string;
      participants: string[];
      winner: string;
      createdAt: Date;
      dice1?: number;
      dice2?: number;
      userEmail?: string;
      spinnerName?: string;
    } = {
      type,
      participants,
      winner: winnerName,
      createdAt: new Date(),
      userEmail: userEmail || undefined,
      spinnerName: spinnerName || session?.user?.name || undefined,
    };

    if (type === "dice") {
      spinData.dice1 = dice1;
      spinData.dice2 = dice2;
    }

    // Try MongoDB
    try {
      const client = await clientPromise;
      if (client) {
      const db = client.db();
        const result = await db.collection("spins").insertOne(spinData);
        return NextResponse.json({
          id: result.insertedId.toString(),
          selectedIndex,
          winner: winnerName,
          dice1,
          dice2,
          type,
          success: true,
        });
      }
    } catch (dbErr) {
      console.error("MongoDB POST save error:", dbErr);
    }

    // Local Mock DB Fallback
    const mockDb = getMockDb();
    const newMockItem = {
      id: `mock-${Date.now()}`,
      type,
      participants,
      winner: winnerName,
      createdAt: new Date(),
      dice1,
      dice2,
      userEmail: userEmail || undefined,
      spinnerName: spinnerName || session?.user?.name || undefined,
    };
    mockDb.push(newMockItem);

    return NextResponse.json({
      id: newMockItem.id,
      selectedIndex,
      winner: winnerName,
      dice1,
      dice2,
      type,
      success: true,
    });
  } catch (err) {
    console.error("Global API POST error:", err);
    return NextResponse.json(
      { error: "Internal Server Error during spin" },
      { status: 500 }
    );
  }
}
