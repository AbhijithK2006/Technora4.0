import { NextResponse } from "next/server";
import { ensureLeaderboardTable } from "@/lib/neon";
import {
  checkCompositeRateLimit,
  getClientIpHash,
  getOrCreateDeviceContext,
  maxDistanceScoreAtElapsed,
  verifySessionToken,
} from "@/lib/gameSecurity";
import { FIXED_DT, MAX_RUN_TICKS } from "@/lib/gameSimulation";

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
      tick?: unknown;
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
      typeof body.tick !== "number" ||
      !Number.isInteger(body.tick) ||
      body.tick <= 0 ||
      body.tick > MAX_RUN_TICKS ||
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
      SELECT started_at, checkpoint_count, last_checkpoint_tick, last_checkpoint_score, last_checkpoint_at
      FROM technora_game_sessions
      WHERE session_id = ${session.sessionId}
        AND nonce = ${session.nonce}
        AND seed = ${session.seed}
        AND ip_hash = ${ipHash}
        AND device_hash = ${device.deviceHash}
        AND consumed_at IS NULL
        AND used = FALSE
        AND expires_at > NOW()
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
    const lastCheckpointTick = Number(rows[0].last_checkpoint_tick ?? 0);
    const lastCheckpointScore = Number(rows[0].last_checkpoint_score ?? 0);
    const lastCheckpointAt = Number(rows[0].last_checkpoint_at ?? 0);
    const wallElapsedMs = now - serverStartedAt;

    if (wallElapsedMs < 3500 || wallElapsedMs > 7_200_000) {
      return NextResponse.json(
        { error: "Invalid checkpoint timing" },
        { status: 400 }
      );
    }

    if (body.tick <= lastCheckpointTick) {
      return NextResponse.json(
        { error: "Checkpoint tick must strictly advance" },
        { status: 400 }
      );
    }

    if (lastCheckpointAt > 0 && now - lastCheckpointAt < 3500) {
      return NextResponse.json(
        { error: "Checkpoint interval too short" },
        { status: 429 }
      );
    }

    // Verify wall-clock elapsed delta aligns with simulation tick delta (blocks idle-buffering/spoofing)
    const simElapsedMs = body.tick * FIXED_DT * 1000;
    if (simElapsedMs > wallElapsedMs + 1500) {
      return NextResponse.json(
        { error: "Checkpoint simulation outpaced real time" },
        { status: 400 }
      );
    }
    if (wallElapsedMs - simElapsedMs > 4500) {
      return NextResponse.json(
        { error: "Checkpoint delayed by idle or backgrounded tab" },
        { status: 400 }
      );
    }
    if (lastCheckpointAt > 0 && lastCheckpointTick > 0) {
      const wallDeltaMs = now - lastCheckpointAt;
      const simDeltaMs = (body.tick - lastCheckpointTick) * FIXED_DT * 1000;
      if (Math.abs(wallDeltaMs - simDeltaMs) > 4500) {
        return NextResponse.json(
          { error: "Checkpoint delta mismatch" },
          { status: 400 }
        );
      }
    }

    const elapsedSec = wallElapsedMs / 1000;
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
          checkpoint_count = checkpoint_count + 1,
          last_checkpoint_tick = ${body.tick},
          last_checkpoint_score = ${currentTotal},
          last_checkpoint_at = ${now}
      WHERE session_id = ${session.sessionId}
        AND consumed_at IS NULL
        AND used = FALSE
        AND expires_at > NOW()
        AND (last_checkpoint_at = 0 OR ${now} - last_checkpoint_at >= 3500)
        AND last_checkpoint_tick < ${body.tick}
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
