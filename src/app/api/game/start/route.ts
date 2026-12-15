import crypto from "crypto";
import { NextResponse } from "next/server";
import { ensureLeaderboardTable } from "@/lib/neon";
import {
  attachDeviceCookie,
  checkCompositeRateLimit,
  createSessionToken,
  getClientIpHash,
  getOrCreateDeviceContext,
} from "@/lib/gameSecurity";
import type { ViewportMode } from "@/lib/gameSimulation";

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
      action: "start",
      ipHash,
      deviceHash: device.deviceHash,
      perDeviceMax: 10,
      perIpMax: 150,
      windowMs: 60_000,
    });
    if (!allowed) {
      return NextResponse.json(
        { error: "Too many game sessions started. Please wait a moment." },
        { status: 429 }
      );
    }

    let viewportMode: ViewportMode = "desktop";
    try {
      const body = (await request.json()) as { viewportMode?: unknown };
      if (body?.viewportMode === "mobile") {
        viewportMode = "mobile";
      }
    } catch {
      // Allow empty POST body (defaults to desktop)
    }

    const sessionId = crypto.randomUUID();
    const nonce = crypto.randomBytes(16).toString("hex");
    const seed = crypto.randomInt(1, 0x7fffffff);
    const startedAt = Date.now();

    // Opportunistically prune expired sessions older than 2 hours
    await sql`
      DELETE FROM technora_game_sessions
      WHERE created_at < NOW() - INTERVAL '2 hours';
    `;

    await sql`
      INSERT INTO technora_game_sessions (
        session_id, nonce, seed, viewport_mode, started_at, ip_hash, device_hash, used
      )
      VALUES (
        ${sessionId}, ${nonce}, ${seed}, ${viewportMode}, ${startedAt}, ${ipHash}, ${device.deviceHash}, FALSE
      );
    `;

    // Sync personalHi & reservedName from Neon for this device (survives localStorage clear)
    let personalHi = 0;
    let reservedName: string | null = null;
    if (!device.isNew) {
      const deviceRows = await sql`
        SELECT player_name AS name, high_score AS score
        FROM technora_scores
        WHERE device_hash = ${device.deviceHash}
        ORDER BY high_score DESC
        LIMIT 1;
      `;
      if (deviceRows.length > 0) {
        reservedName = String(deviceRows[0].name);
        personalHi = Number(deviceRows[0].score ?? 0);
      }
    }

    const token = createSessionToken({
      sessionId,
      nonce,
      seed,
      viewportMode,
      startedAt,
    });

    const res = NextResponse.json(
      {
        token,
        sessionId,
        nonce,
        seed,
        viewportMode,
        startedAt,
        personalHi,
        reservedName,
      },
      { headers: { "Cache-Control": "no-store" } }
    );
    if (device.isNew) {
      attachDeviceCookie(res, device.deviceId);
    }
    return res;
  } catch (err) {
    console.error("POST /api/game/start error:", err);
    return NextResponse.json(
      { error: "Failed to start game session" },
      { status: 500 }
    );
  }
}
