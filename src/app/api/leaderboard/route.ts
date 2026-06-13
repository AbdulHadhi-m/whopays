import { NextRequest, NextResponse } from "next/server";
import clientPromise, { getMockDb } from "@/lib/mongodb";
import { auth } from "@/auth";
import { checkRateLimit } from "@/lib/rate-limit";

export interface LeaderboardEntry {
  name: string;
  wins: number;
  totalPaid: number;
}

export interface LeaderboardApiResponse {
  entries: LeaderboardEntry[];
  totalRounds: number;
  success: boolean;
  error?: string;
}

export async function GET(req: NextRequest) {
  const session = await auth();
  const userEmail = session?.user?.email;

  if (userEmail) {
    const rateCheck = await checkRateLimit("get-leaderboard", req, userEmail);
    if (!rateCheck.allowed) {
      return NextResponse.json(
        { error: `Too many requests. Try again in ${rateCheck.retryAfter}s` },
        { status: 429 }
      );
    }
  }

  if (!userEmail) {
    return NextResponse.json({ entries: [], totalRounds: 0, success: true });
  }

  try {
    const client = await clientPromise;
    if (client) {
      const db = client.db();
      const pipeline = [
        { $match: { userEmail } },
        {
          $group: {
            _id: "$winner",
            wins: { $sum: 1 },
          },
        },
        { $sort: { wins: -1 } },
        {
          $project: {
            _id: 0,
            name: "$_id",
            wins: 1,
          },
        },
      ];
      const entries = await db.collection("spins").aggregate(pipeline).toArray();
      const totalRounds = await db.collection("spins").countDocuments({ userEmail });
      return NextResponse.json({ entries, totalRounds, success: true });
    }
  } catch (err) {
    console.error("MongoDB leaderboard error:", err);
  }

  const mockDb = getMockDb();
  const userSpins = mockDb.filter((s) => s.userEmail === userEmail);
  const winCounts: Record<string, number> = {};
  for (const spin of userSpins) {
    winCounts[spin.winner] = (winCounts[spin.winner] || 0) + 1;
  }
  const entries = Object.entries(winCounts)
    .map(([name, wins]) => ({ name, wins }))
    .sort((a, b) => b.wins - a.wins);

  return NextResponse.json({ entries, totalRounds: userSpins.length, success: true });
}
