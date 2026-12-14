import crypto from "crypto";
import { NextResponse } from "next/server";
import { ensureLeaderboardTable } from "@/lib/neon";
import {
  checkRateLimit,
  createSessionToken,
  getClientIpHash,
} from "@/lib/gameSecurity";

export async function POST(request: Request) {
  try {
    const sql = await ensureLeaderboardTable();
    if (!sql) {
      return NextResponse.json(
        { error: "DATABASE_URL is not configured" },
        { status: 503 }
      );
    }

    const ipHash = getClientIpHash(request);
    const allowed = await checkRateLimit(sql, `start:${ipHash}`, 25, 60_000);
    if (!allowed) {
      return NextResponse.json(
        { error: "Too many game sessions started. Please wait a moment." },
        { status: 429 }
      );
    }

    const sessionId = crypto.randomUUID();
    const nonce = crypto.randomBytes(16).toString("hex");
    const startedAt = Date.now();

    await sql`
      INSERT INTO technora_game_sessions (session_id, nonce, started_at, ip_hash, used)
      VALUES (${sessionId}, ${nonce}, ${startedAt}, ${ipHash}, FALSE);
    `;

    const token = createSessionToken({ sessionId, nonce, startedAt });

    return NextResponse.json(
      { token, sessionId, nonce, startedAt },
      { headers: { "Cache-Control": "no-store" } }
    );
  } catch (err) {
    console.error("POST /api/game/start error:", err);
    return NextResponse.json(
      { error: "Failed to start game session" },
      { status: 500 }
    );
  }
}
