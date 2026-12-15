import crypto from "crypto";
import { NextResponse } from "next/server";
import { ensureLeaderboardTable } from "@/lib/neon";
import {
  checkRateLimit,
  computeRunProof,
  getClientIpHash,
  validateScorePhysics,
  verifySessionToken,
} from "@/lib/gameSecurity";

export async function GET(request: Request) {
  try {
    const sql = await ensureLeaderboardTable();
    if (!sql) {
      return NextResponse.json(
        { configured: false, entries: [], me: null },
        { headers: { "Cache-Control": "no-store" } }
      );
    }

    const { searchParams } = new URL(request.url);
    const rawName = searchParams.get("name") ?? "";
    const cleanName = rawName
      .trim()
      .toUpperCase()
      .replace(/[^A-Z0-9 _-]/g, "")
      .slice(0, 14);

    const rows = await sql`
      SELECT player_name AS name, high_score AS score
      FROM technora_scores
      ORDER BY high_score DESC, updated_at ASC
      LIMIT 15;
    `;

    let me: { name: string; score: number; rank: number } | null = null;
    if (cleanName) {
      const userRows = await sql`
        SELECT player_name AS name, high_score AS score
        FROM technora_scores
        WHERE player_name = ${cleanName}
        LIMIT 1;
      `;
      if (userRows.length > 0) {
        const userScore = Number(userRows[0].score);
        const rankRows = await sql`
          SELECT COUNT(*)::int + 1 AS rank
          FROM technora_scores
          WHERE high_score > ${userScore};
        `;
        me = {
          name: String(userRows[0].name),
          score: userScore,
          rank: Number(rankRows[0]?.rank ?? 1),
        };
      }
    }

    return NextResponse.json(
      { configured: true, entries: rows, me },
      {
        headers: {
          "Cache-Control": "no-store",
          "X-Robots-Tag": "noindex, nofollow",
        },
      }
    );
  } catch (err) {
    console.error("GET /api/leaderboard error:", err);
    return NextResponse.json(
      { error: "Failed to load leaderboard" },
      { status: 500 }
    );
  }
}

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
    const allowed = await checkRateLimit(sql, `submit:${ipHash}`, 15, 60_000);
    if (!allowed) {
      return NextResponse.json(
        { error: "Too many score submissions. Please wait a moment." },
        { status: 429 }
      );
    }

    const body = (await request.json()) as {
      name?: unknown;
      score?: unknown;
      isNewReservation?: unknown;
      token?: unknown;
      coinsCollected?: unknown;
      jumps?: unknown;
      durationMs?: unknown;
      proof?: unknown;
    };

    // 1. Strict input validation
    if (typeof body.token !== "string" || !body.token) {
      return NextResponse.json(
        { error: "Missing game session token" },
        { status: 401 }
      );
    }

    const session = verifySessionToken(body.token);
    if (!session) {
      return NextResponse.json(
        { error: "Invalid session token signature" },
        { status: 401 }
      );
    }

    if (
      typeof body.score !== "number" ||
      !Number.isInteger(body.score) ||
      body.score < 0 ||
      body.score > 250_000
    ) {
      return NextResponse.json(
        { error: "Invalid score value" },
        { status: 400 }
      );
    }

    if (
      typeof body.coinsCollected !== "number" ||
      !Number.isInteger(body.coinsCollected) ||
      body.coinsCollected < 0 ||
      typeof body.jumps !== "number" ||
      !Number.isInteger(body.jumps) ||
      body.jumps < 0 ||
      typeof body.durationMs !== "number" ||
      !Number.isInteger(body.durationMs) ||
      body.durationMs < 0
    ) {
      return NextResponse.json(
        { error: "Invalid run telemetry" },
        { status: 400 }
      );
    }

    if (typeof body.proof !== "string" || !/^[a-f0-9]{64}$/.test(body.proof)) {
      return NextResponse.json(
        { error: "Invalid run proof" },
        { status: 400 }
      );
    }

    const rawName = typeof body.name === "string" ? body.name : "";
    const baseName = rawName
      .trim()
      .toUpperCase()
      .replace(/[^A-Z0-9 _-]/g, "")
      .slice(0, 12);

    if (!baseName) {
      return NextResponse.json(
        { error: "Player name is required" },
        { status: 400 }
      );
    }

    // 2. Verify run proof digest
    const expectedProof = computeRunProof({
      sessionId: session.sessionId,
      nonce: session.nonce,
      score: body.score,
      coinsCollected: body.coinsCollected,
      jumps: body.jumps,
      durationMs: body.durationMs,
    });

    const proofA = Buffer.from(body.proof, "utf8");
    const proofB = Buffer.from(expectedProof, "utf8");
    if (proofA.length !== proofB.length || !crypto.timingSafeEqual(proofA, proofB)) {
      return NextResponse.json(
        { error: "Run proof verification failed" },
        { status: 403 }
      );
    }

    // 3. Atomically consume single-use session token (prevents replay attacks)
    const consumed = await sql`
      UPDATE technora_game_sessions
      SET used = TRUE
      WHERE session_id = ${session.sessionId}
        AND nonce = ${session.nonce}
        AND used = FALSE
      RETURNING started_at;
    `;

    if (consumed.length === 0) {
      return NextResponse.json(
        { error: "Game session already consumed or not found" },
        { status: 409 }
      );
    }

    // 4. Server-side timing & physics sanity check
    const serverStartedAt = Number(consumed[0].started_at);
    const elapsedMs = Date.now() - serverStartedAt;
    const physicsCheck = validateScorePhysics({
      score: body.score,
      coinsCollected: body.coinsCollected,
      jumps: body.jumps,
      elapsedMs,
      clientDurationMs: body.durationMs,
    });

    if (!physicsCheck.valid) {
      return NextResponse.json(
        { error: physicsCheck.reason ?? "Score failed physics validation" },
        { status: 400 }
      );
    }

    // 5. Unique name reservation (append 2-digit suffix if new user collides)
    const isNewReservation = body.isNewReservation === true;
    let finalName = baseName;

    if (isNewReservation) {
      const existing = await sql`
        SELECT 1 FROM technora_scores WHERE player_name = ${finalName} LIMIT 1;
      `;

      if (existing.length > 0) {
        for (let attempt = 0; attempt < 25; attempt++) {
          const suffix = String(Math.floor(10 + Math.random() * 90));
          const candidate = `${baseName.slice(0, 12)}${suffix}`;
          const clash = await sql`
            SELECT 1 FROM technora_scores WHERE player_name = ${candidate} LIMIT 1;
          `;
          if (clash.length === 0) {
            finalName = candidate;
            break;
          }
        }
      }
    }

    const cleanScore = body.score;

    await sql`
      INSERT INTO technora_scores (player_name, high_score, updated_at)
      VALUES (${finalName}, ${cleanScore}, NOW())
      ON CONFLICT (player_name)
      DO UPDATE SET
        high_score = GREATEST(technora_scores.high_score, EXCLUDED.high_score),
        updated_at = CASE
          WHEN EXCLUDED.high_score > technora_scores.high_score THEN NOW()
          ELSE technora_scores.updated_at
        END;
    `;

    const rows = await sql`
      SELECT player_name AS name, high_score AS score
      FROM technora_scores
      ORDER BY high_score DESC, updated_at ASC
      LIMIT 15;
    `;

    const userRows = await sql`
      SELECT high_score AS score
      FROM technora_scores
      WHERE player_name = ${finalName}
      LIMIT 1;
    `;
    const userScore = Number(userRows[0]?.score ?? cleanScore);

    const rankRows = await sql`
      SELECT COUNT(*)::int + 1 AS rank
      FROM technora_scores
      WHERE high_score > ${userScore};
    `;

    const rank = Number(rankRows[0]?.rank ?? 1);

    return NextResponse.json(
      {
        ok: true,
        name: finalName,
        entries: rows,
        rank,
        me: { name: finalName, score: userScore, rank },
      },
      { headers: { "Cache-Control": "no-store" } }
    );
  } catch (err) {
    console.error("POST /api/leaderboard error:", err);
    return NextResponse.json(
      { error: "Failed to save score" },
      { status: 500 }
    );
  }
}
