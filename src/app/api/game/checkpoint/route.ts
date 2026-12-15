import { NextResponse } from "next/server";
import { ensureLeaderboardTable } from "@/lib/neon";
import {
  checkCompositeRateLimit,
  getClientIpHash,
  getOrCreateDeviceContext,
  maxDistanceScoreAtElapsed,
  verifySessionToken,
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
    const device = getOrCreateDeviceContext(request);
    const allowed = await checkCompositeRateLimit(sql, {
      action: "ckpt",
      ipHash,
      deviceHash: device.deviceHash,
      perDeviceMax: 25,
      perIpMax: 300,
      windowMs: 60_000,
    });
    if (!allowed) {
      return NextResponse.json(
        { error: "Too many checkpoints" },
        { status: 429 }
      );
    }

    const body = (await request.json()) as {
      token?: unknown;
      distanceScore?: unknown;
      coinsCollected?: unknown;
      jumps?: unknown;
    };

    if (typeof body.token !== "string" || !body.token) {
      return NextResponse.json(
        { error: "Missing game session token" },
        { status: 401 }
      );
    }

    const session = verifySessionToken(body.token);
    if (!session) {
      return NextResponse.json(
        { error: "Invalid session token" },
        { status: 401 }
      );
    }

    if (
      typeof body.distanceScore !== "number" ||
      !Number.isInteger(body.distanceScore) ||
      body.distanceScore < 0 ||
      typeof body.coinsCollected !== "number" ||
      !Number.isInteger(body.coinsCollected) ||
      body.coinsCollected < 0 ||
      typeof body.jumps !== "number" ||
      !Number.isInteger(body.jumps) ||
      body.jumps < 0
    ) {
      return NextResponse.json(
        { error: "Invalid checkpoint telemetry" },
        { status: 400 }
      );
    }

    const rows = await sql`
      SELECT started_at, checkpoints, last_checkpoint_score, last_checkpoint_at
      FROM technora_game_sessions
      WHERE session_id = ${session.sessionId}
        AND nonce = ${session.nonce}
        AND seed = ${session.seed}
        AND ip_hash = ${ipHash}
        AND device_hash = ${device.deviceHash}
        AND used = FALSE
      LIMIT 1;
    `;

    if (rows.length === 0) {
      return NextResponse.json(
        { error: "Active session not found" },
        { status: 404 }
      );
    }

    const now = Date.now();
    const serverStartedAt = Number(rows[0].started_at);
    const lastCheckpointScore = Number(rows[0].last_checkpoint_score ?? 0);
    const lastCheckpointAt = Number(rows[0].last_checkpoint_at ?? 0);
    const elapsedMs = now - serverStartedAt;

    if (elapsedMs < 3500 || elapsedMs > 3_600_000) {
      return NextResponse.json(
        { error: "Invalid checkpoint timing" },
        { status: 400 }
      );
    }

    if (lastCheckpointAt > 0 && now - lastCheckpointAt < 3500) {
      return NextResponse.json(
        { error: "Checkpoint interval too short" },
        { status: 429 }
      );
    }

    const elapsedSec = elapsedMs / 1000;
    const maxDist = maxDistanceScoreAtElapsed(elapsedSec);
    const maxCoins = Math.ceil(elapsedSec * 2.2) + 3;

    if (body.distanceScore > maxDist || body.coinsCollected > maxCoins) {
      return NextResponse.json(
        { error: "Checkpoint exceeds physical maximum" },
        { status: 400 }
      );
    }

    const currentTotal = body.distanceScore + body.coinsCollected * 25;
    if (currentTotal < lastCheckpointScore) {
      return NextResponse.json(
        { error: "Checkpoint score regressed" },
        { status: 400 }
      );
    }

    const updated = await sql`
      UPDATE technora_game_sessions
      SET checkpoints = checkpoints + 1,
          last_checkpoint_score = ${currentTotal},
          last_checkpoint_at = ${now}
      WHERE session_id = ${session.sessionId}
        AND used = FALSE
        AND (last_checkpoint_at = 0 OR ${now} - last_checkpoint_at >= 3500)
        AND last_checkpoint_score <= ${currentTotal}
      RETURNING session_id;
    `;

    if (updated.length === 0) {
      return NextResponse.json(
        { error: "Checkpoint conflict or interval too short" },
        { status: 409 }
      );
    }

    return NextResponse.json(
      { ok: true },
      { headers: { "Cache-Control": "no-store" } }
    );
  } catch (err) {
    console.error("POST /api/game/checkpoint error:", err);
    return NextResponse.json(
      { error: "Checkpoint failed" },
      { status: 500 }
    );
  }
}
