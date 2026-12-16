import crypto from "crypto";
import { NextResponse } from "next/server";
import { ensureLeaderboardTable } from "@/lib/neon";
import {
  attachDeviceCookie,
  checkCompositeRateLimit,
  createSessionToken,
  getClientIpHash,
  getOrCreateDeviceContext,
  verifyStartBotMitigation,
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

    let viewportMode: ViewportMode = "desktop";
    let turnstileToken: unknown;
    let clientSignals: unknown;
    try {
      const body = (await request.json()) as {
        viewportMode?: unknown;
        turnstileToken?: unknown;
        clientSignals?: unknown;
      };
      if (body?.viewportMode === "mobile") {
        viewportMode = "mobile";
      }
      turnstileToken = body?.turnstileToken;
      clientSignals = body?.clientSignals;
    } catch {
      // Allow empty POST body (defaults to desktop)
    }

    const botCheck = await verifyStartBotMitigation({
      request,
      turnstileToken,
      clientSignals,
    });
    if (!botCheck.ok) {
      return NextResponse.json(
        { error: botCheck.reason ?? "Automated requests blocked" },
        { status: botCheck.status }
      );
    }

    const ipHash = getClientIpHash(request);
    const device = getOrCreateDeviceContext(request);
    const allowed = await checkCompositeRateLimit(sql, {
      action: "start",
      ipHash,
      deviceHash: device.deviceHash,
      perDeviceMax: botCheck.elevatedRisk ? 5 : 20,
      perIpMax: 200,
      windowMs: 60_000,
    });
    if (!allowed) {
      return NextResponse.json(
        { error: "Too many game sessions started. Please wait a moment." },
        { status: 429 }
      );
    }

    const sessionId = crypto.randomUUID();
    const nonce = crypto.randomBytes(16).toString("hex");
    const seed = crypto.randomInt(1, 0x7fffffff);
    const startedAt = Date.now();

    // Enforce single active run per device by superseding prior unconsumed sessions
    await sql`
      UPDATE technora_game_sessions
      SET used = TRUE,
          consumed_at = COALESCE(consumed_at, NOW())
      WHERE device_hash = ${device.deviceHash}
        AND (consumed_at IS NULL OR used = FALSE);
    `;

    // Probabilistically prune expired sessions (1 in 20 starts) to keep /start fast
    if (crypto.randomInt(0, 20) === 0) {
      await sql`
        DELETE FROM technora_game_sessions
        WHERE created_at < NOW() - INTERVAL '3 hours';
      `;
    }

    const insertPromise = sql`
      INSERT INTO technora_game_sessions (
        session_id, nonce, seed, viewport_mode, started_at, ip_hash, device_hash, used, consumed_at, expires_at
      )
      VALUES (
        ${sessionId}, ${nonce}, ${seed}, ${viewportMode}, ${startedAt}, ${ipHash}, ${device.deviceHash}, FALSE, NULL, NOW() + INTERVAL '2 hours'
      );
    `;

    // Sync personalHi & reservedName from Neon in parallel with session insert
    const deviceLookupPromise = !device.isNew
      ? sql`
          SELECT player_name AS name, high_score AS score
          FROM technora_scores
          WHERE device_hash = ${device.deviceHash}
          ORDER BY high_score DESC
          LIMIT 1;
        `
      : Promise.resolve([]);

    const [, deviceRows] = await Promise.all([
      insertPromise,
      deviceLookupPromise,
    ]);

    let personalHi = 0;
    let reservedName: string | null = null;
    if (deviceRows.length > 0) {
      reservedName = String(deviceRows[0].name);
      personalHi = Number(deviceRows[0].score ?? 0);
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
