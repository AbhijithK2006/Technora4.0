import crypto from "crypto";
import { NextResponse } from "next/server";
import { ensureLeaderboardTable, getPool } from "@/lib/neon";
import {
  attachDeviceCookie,
  checkCompositeRateLimit,
  computeInputDigest,
  computeRunProof,
  escapeLikePattern,
  generateOwnerToken,
  getClientIpHash,
  getOrCreateDeviceContext,
  hashOwnerToken,
  validateReplayTiming,
  verifyOwnerTokenHash,
  verifySessionToken,
} from "@/lib/gameSecurity";
import {
  MAX_INPUT_EVENTS,
  MAX_RUN_TICKS,
  replayRun,
  type SimInputEvent,
} from "@/lib/gameSimulation";

function shuffleArray<T>(arr: T[]): T[] {
  for (let i = arr.length - 1; i > 0; i--) {
    const j = crypto.randomInt(0, i + 1);
    const tmp = arr[i];
    arr[i] = arr[j];
    arr[j] = tmp;
  }
  return arr;
}

class HttpRouteError extends Error {
  status: number;
  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

export async function GET(request: Request) {
  try {
    const sql = await ensureLeaderboardTable();
    if (!sql) {
      return NextResponse.json(
        { configured: false, entries: [], me: null },
        { headers: { "Cache-Control": "no-store" } }
      );
    }

    const device = getOrCreateDeviceContext(request);
    const { searchParams } = new URL(request.url);
    const rawName = searchParams.get("name") ?? "";
    const cleanName = rawName
      .trim()
      .toUpperCase()
      .replace(/[^A-Z0-9 _-]/g, "")
      .slice(0, 14);
    const headerOwnerToken =
      request.headers.get("x-technora-owner-token")?.trim() ?? "";

    const rows = await sql`
      SELECT player_name AS name, high_score AS score
      FROM technora_scores
      ORDER BY high_score DESC, updated_at ASC
      LIMIT 15;
    `;

    // Prevent arbitrary ?name= spoofing: only return `me` if matched by verified
    // HTTP-only device_hash cookie OR verified X-Technora-Owner-Token header.
    let me: { name: string; score: number; rank: number } | null = null;
    let verifiedRow:
      | { name: string; score: number; updated_at: unknown }
      | undefined;

    if (cleanName && (!device.isNew || headerOwnerToken)) {
      const candidateRows = await sql`
        SELECT player_name AS name, high_score AS score, owner_token_hash, owner_key_hash, device_hash, updated_at
        FROM technora_scores
        WHERE player_name = ${cleanName}
        LIMIT 1;
      `;
      if (candidateRows.length > 0) {
        const cand = candidateRows[0];
        const tokenMatches = verifyOwnerTokenHash(
          headerOwnerToken,
          cand.owner_token_hash ? String(cand.owner_token_hash) : null,
          cand.owner_key_hash ? String(cand.owner_key_hash) : null
        );
        const deviceMatches =
          !device.isNew &&
          Boolean(cand.device_hash) &&
          String(cand.device_hash) === device.deviceHash;
        if (tokenMatches || deviceMatches) {
          verifiedRow = {
            name: String(cand.name),
            score: Number(cand.score),
            updated_at: cand.updated_at,
          };
        }
      }
    } else if (!device.isNew) {
      const deviceRows = await sql`
        SELECT player_name AS name, high_score AS score, updated_at
        FROM technora_scores
        WHERE device_hash = ${device.deviceHash}
        ORDER BY high_score DESC, updated_at ASC
        LIMIT 1;
      `;
      if (deviceRows.length > 0) {
        verifiedRow = {
          name: String(deviceRows[0].name),
          score: Number(deviceRows[0].score),
          updated_at: deviceRows[0].updated_at,
        };
      }
    }

    if (verifiedRow) {
      const userScore = verifiedRow.score;
      const userUpdatedAt = verifiedRow.updated_at;
      const rankRows = await sql`
        SELECT COUNT(*)::int + 1 AS rank
        FROM technora_scores
        WHERE high_score > ${userScore}
           OR (high_score = ${userScore} AND updated_at < ${userUpdatedAt});
      `;
      me = {
        name: verifiedRow.name,
        score: userScore,
        rank: Number(rankRows[0]?.rank ?? 1),
      };
    }

    const res = NextResponse.json(
      { configured: true, entries: rows, me },
      {
        headers: {
          "Cache-Control": "no-store",
          "X-Robots-Tag": "noindex, nofollow",
        },
      }
    );
    if (device.isNew) {
      attachDeviceCookie(res, device.deviceId);
    }
    return res;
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
    const pool = getPool();
    if (!sql || !pool) {
      return NextResponse.json(
        { error: "DATABASE_URL is not configured" },
        { status: 503 }
      );
    }

    const ipHash = getClientIpHash(request);
    const device = getOrCreateDeviceContext(request);
    const allowed = await checkCompositeRateLimit(sql, {
      action: "submit",
      ipHash,
      deviceHash: device.deviceHash,
      perDeviceMax: 20,
      perIpMax: 200,
      windowMs: 60_000,
    });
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
      ownerToken?: unknown;
      playerKey?: unknown;
      token?: unknown;
      totalTicks?: unknown;
      inputLog?: unknown;
      durationMs?: unknown;
      proof?: unknown;
    };

    // 1. Strict input validation (before touching session row)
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
      body.score > 500_000
    ) {
      return NextResponse.json(
        { error: "Invalid score value" },
        { status: 400 }
      );
    }

    if (
      typeof body.totalTicks !== "number" ||
      !Number.isInteger(body.totalTicks) ||
      body.totalTicks < 0 ||
      body.totalTicks > MAX_RUN_TICKS ||
      typeof body.durationMs !== "number" ||
      !Number.isInteger(body.durationMs) ||
      body.durationMs < 0
    ) {
      return NextResponse.json(
        { error: "Invalid run telemetry" },
        { status: 400 }
      );
    }

    if (
      !Array.isArray(body.inputLog) ||
      body.inputLog.length > MAX_INPUT_EVENTS
    ) {
      return NextResponse.json(
        { error: "Invalid input log" },
        { status: 400 }
      );
    }

    if (typeof body.proof !== "string" || !/^[a-f0-9]{64}$/.test(body.proof)) {
      return NextResponse.json(
        { error: "Invalid run proof" },
        { status: 400 }
      );
    }

    const isNewReservation = body.isNewReservation === true;
    const maxNameLen = isNewReservation ? 12 : 14;
    const rawName = typeof body.name === "string" ? body.name : "";
    const baseName = rawName
      .trim()
      .toUpperCase()
      .replace(/[^A-Z0-9 _-]/g, "")
      .slice(0, maxNameLen);

    if (!baseName || !/^[A-Z0-9 _-]{1,14}$/.test(baseName)) {
      return NextResponse.json(
        { error: "Valid player name is required (A-Z, 0-9, space, _, -)" },
        { status: 400 }
      );
    }

    // 2. Verify run proof digest binding token + seed + viewport + totalTicks + inputLog
    const inputLog = body.inputLog as SimInputEvent[];
    const inputDigest = computeInputDigest(inputLog);
    const expectedProof = computeRunProof({
      sessionId: session.sessionId,
      nonce: session.nonce,
      seed: session.seed,
      viewportMode: session.viewportMode,
      totalTicks: body.totalTicks,
      inputDigest,
      score: body.score,
      durationMs: body.durationMs,
    });

    const proofA = Buffer.from(body.proof, "utf8");
    const proofB = Buffer.from(expectedProof, "utf8");
    if (
      proofA.length !== proofB.length ||
      !crypto.timingSafeEqual(proofA, proofB)
    ) {
      return NextResponse.json(
        { error: "Run proof verification failed" },
        { status: 403 }
      );
    }

    // 3. Atomic single-use session consumption BEFORE calling replayRun
    const consumedRows = await sql`
      UPDATE technora_game_sessions
      SET consumed_at = NOW(),
          used = TRUE
      WHERE session_id = ${session.sessionId}
        AND nonce = ${session.nonce}
        AND seed = ${session.seed}
        AND ip_hash = ${ipHash}
        AND device_hash = ${device.deviceHash}
        AND consumed_at IS NULL
        AND used = FALSE
        AND expires_at > NOW()
      RETURNING started_at, seed, viewport_mode, checkpoints, checkpoint_count,
                last_checkpoint_tick, last_checkpoint_score, last_checkpoint_at;
    `;

    if (consumedRows.length === 0) {
      return NextResponse.json(
        { error: "Game session already consumed, expired, or not found" },
        { status: 409 }
      );
    }

    const sessionRow = consumedRows[0];
    const serverViewportMode =
      sessionRow.viewport_mode === "mobile" ? "mobile" : "desktop";
    if (serverViewportMode !== session.viewportMode) {
      return NextResponse.json(
        { error: "Session viewport mismatch" },
        { status: 403 }
      );
    }

    // 4. Authoritative server-side deterministic replay & oracle defense
    const replayed = replayRun({
      seed: session.seed,
      viewportMode: serverViewportMode,
      inputLog,
      totalTicks: body.totalTicks,
      options: {
        expectedViewportMode: serverViewportMode,
      },
    });

    if (!replayed.valid) {
      return NextResponse.json(
        { error: replayed.reason ?? "Replay verification failed" },
        { status: 400 }
      );
    }

    if (replayed.score !== body.score) {
      return NextResponse.json(
        { error: "Submitted score does not match authoritative replay" },
        { status: 400 }
      );
    }

    // 5. Timing & checkpoint verification
    const serverStartedAt = Number(sessionRow.started_at);
    const checkpointCount = Math.max(
      Number(sessionRow.checkpoint_count ?? 0),
      Number(sessionRow.checkpoints ?? 0)
    );
    const lastCheckpointTick = Number(sessionRow.last_checkpoint_tick ?? 0);
    const lastCheckpointScore = Number(sessionRow.last_checkpoint_score ?? 0);
    const lastCheckpointAt = Number(sessionRow.last_checkpoint_at ?? 0);
    const elapsedMs = Date.now() - serverStartedAt;

    const timingCheck = validateReplayTiming({
      replayedScore: replayed.score,
      totalTicks: body.totalTicks,
      elapsedMs,
      startedAt: serverStartedAt,
      clientDurationMs: body.durationMs,
      checkpoints: checkpointCount,
      lastCheckpointTick,
      lastCheckpointScore,
      lastCheckpointAt,
      isNewReservation,
    });

    if (!timingCheck.valid) {
      return NextResponse.json(
        { error: timingCheck.reason ?? "Run timing verification failed" },
        { status: 400 }
      );
    }

    // 6. Transactional leaderboard write, owner token hardening, and atomic suffix allocation
    const providedToken =
      typeof body.ownerToken === "string" && body.ownerToken
        ? body.ownerToken
        : typeof body.playerKey === "string"
          ? body.playerKey
          : "";
    const cleanScore = replayed.score;

    const client = await pool.connect();
    let finalName = baseName;
    let issuedOwnerToken: string | null = null;
    let userScore = cleanScore;
    let rank = 1;
    let topEntries: Array<{ name: string; score: number }> = [];

    try {
      await client.query("BEGIN");
      await client.query("SELECT pg_advisory_xact_lock(hashtext($1))", [
        baseName.slice(0, 11),
      ]);

      const checkDeviceSlotCap = async (): Promise<boolean> => {
        const res = await client.query<{ cnt: number }>(
          `SELECT COUNT(*)::int AS cnt FROM technora_scores WHERE device_hash = $1`,
          [device.deviceHash]
        );
        return Number(res.rows[0]?.cnt ?? 0) < 2;
      };

      let ownerTokenHash: string;

      if (isNewReservation) {
        if (!(await checkDeviceSlotCap())) {
          throw new HttpRouteError(
            403,
            "Device limit reached: maximum 2 reserved leaderboard names per browser"
          );
        }

        const existingRes = await client.query(
          `SELECT 1 FROM technora_scores WHERE player_name = $1 FOR UPDATE LIMIT 1`,
          [finalName]
        );

        if (existingRes.rows.length > 0) {
          const prefix12 = baseName.slice(0, 12);
          const prefix11 = baseName.slice(0, 11);
          const escaped12 = `${escapeLikePattern(prefix12)}%`;
          const escaped11 = `${escapeLikePattern(prefix11)}%`;
          const takenRes = await client.query<{ player_name: string }>(
            `SELECT player_name FROM technora_scores WHERE player_name LIKE $1 ESCAPE '\\' OR player_name LIKE $2 ESCAPE '\\' FOR UPDATE`,
            [escaped12, escaped11]
          );
          const takenSet = new Set(takenRes.rows.map((r) => r.player_name));

          let allocated: string | null = null;
          const twoDigitPool = shuffleArray(
            Array.from({ length: 90 }, (_, idx) => String(10 + idx))
          );
          for (const suffix of twoDigitPool) {
            const candidate = `${prefix12}${suffix}`;
            if (!takenSet.has(candidate)) {
              allocated = candidate;
              break;
            }
          }

          if (!allocated) {
            const threeDigitPool = shuffleArray(
              Array.from({ length: 900 }, (_, idx) => String(100 + idx))
            );
            for (const suffix of threeDigitPool) {
              const candidate = `${prefix11}${suffix}`;
              if (!takenSet.has(candidate)) {
                allocated = candidate;
                break;
              }
            }
          }

          if (!allocated) {
            throw new HttpRouteError(
              409,
              "All suffix slots for this name are taken. Please choose another name."
            );
          }

          finalName = allocated;
        }

        issuedOwnerToken = generateOwnerToken();
        ownerTokenHash = hashOwnerToken(issuedOwnerToken);
      } else {
        const existingOwnerRes = await client.query<{
          owner_token_hash: string | null;
          owner_key_hash: string | null;
          device_hash: string | null;
        }>(
          `SELECT owner_token_hash, owner_key_hash, device_hash FROM technora_scores WHERE player_name = $1 FOR UPDATE LIMIT 1`,
          [finalName]
        );

        if (existingOwnerRes.rows.length === 0) {
          if (!(await checkDeviceSlotCap())) {
            throw new HttpRouteError(
              403,
              "Device limit reached: maximum 2 reserved leaderboard names per browser"
            );
          }
          issuedOwnerToken = generateOwnerToken();
          ownerTokenHash = hashOwnerToken(issuedOwnerToken);
        } else {
          const row = existingOwnerRes.rows[0];
          const storedTokenHash = row.owner_token_hash;
          const storedKeyHash = row.owner_key_hash;
          const storedDevice = String(row.device_hash ?? "");

          const hasStoredSecret = Boolean(storedTokenHash || storedKeyHash);
          const tokenMatches = verifyOwnerTokenHash(
            providedToken,
            storedTokenHash,
            storedKeyHash
          );
          const deviceMatches =
            !device.isNew &&
            Boolean(storedDevice) &&
            storedDevice === device.deviceHash;

          if (hasStoredSecret && !tokenMatches && !deviceMatches) {
            throw new HttpRouteError(
              403,
              "Player ownership verification failed"
            );
          }
          if (!hasStoredSecret && storedDevice && storedDevice !== device.deviceHash) {
            throw new HttpRouteError(
              403,
              "Player ownership verification failed"
            );
          }

          if (!tokenMatches) {
            issuedOwnerToken = generateOwnerToken();
            ownerTokenHash = hashOwnerToken(issuedOwnerToken);
          } else {
            ownerTokenHash =
              storedTokenHash ?? hashOwnerToken(providedToken);
          }
        }
      }

      const shouldRotateToken = Boolean(issuedOwnerToken);
      await client.query(
        `INSERT INTO technora_scores (
           player_name, high_score, owner_token_hash, owner_key_hash, device_hash, updated_at
         )
         VALUES ($1, $2, $3, $3, $4, NOW())
         ON CONFLICT (player_name)
         DO UPDATE SET
           high_score = GREATEST(technora_scores.high_score, EXCLUDED.high_score),
           owner_token_hash = CASE
             WHEN $5 THEN EXCLUDED.owner_token_hash
             ELSE COALESCE(technora_scores.owner_token_hash, EXCLUDED.owner_token_hash)
           END,
           owner_key_hash = CASE
             WHEN $5 THEN EXCLUDED.owner_key_hash
             ELSE COALESCE(technora_scores.owner_key_hash, EXCLUDED.owner_key_hash)
           END,
           device_hash = COALESCE(NULLIF(technora_scores.device_hash, ''), EXCLUDED.device_hash),
           updated_at = CASE
             WHEN EXCLUDED.high_score > technora_scores.high_score THEN NOW()
             ELSE technora_scores.updated_at
           END;`,
        [finalName, cleanScore, ownerTokenHash, device.deviceHash, shouldRotateToken]
      );

      const topRes = await client.query<{ name: string; score: number }>(
        `SELECT player_name AS name, high_score AS score
         FROM technora_scores
         ORDER BY high_score DESC, updated_at ASC
         LIMIT 15;`
      );
      topEntries = topRes.rows.map((r) => ({
        name: String(r.name),
        score: Number(r.score),
      }));

      const userRes = await client.query<{ score: number; updated_at: unknown }>(
        `SELECT high_score AS score, updated_at
         FROM technora_scores
         WHERE player_name = $1
         LIMIT 1;`,
        [finalName]
      );
      userScore = Number(userRes.rows[0]?.score ?? cleanScore);
      const userUpdatedAt = userRes.rows[0]?.updated_at;

      const rankRes = userUpdatedAt
        ? await client.query<{ rank: number }>(
            `SELECT COUNT(*)::int + 1 AS rank
             FROM technora_scores
             WHERE high_score > $1
                OR (high_score = $1 AND updated_at < $2);`,
            [userScore, userUpdatedAt]
          )
        : await client.query<{ rank: number }>(
            `SELECT COUNT(*)::int + 1 AS rank
             FROM technora_scores
             WHERE high_score > $1;`,
            [userScore]
          );
      rank = Number(rankRes.rows[0]?.rank ?? 1);

      await client.query("COMMIT");
    } catch (txErr) {
      await client.query("ROLLBACK").catch(() => {});
      if (txErr instanceof HttpRouteError) {
        return NextResponse.json(
          { error: txErr.message },
          { status: txErr.status }
        );
      }
      throw txErr;
    } finally {
      client.release();
    }

    const res = NextResponse.json(
      {
        ok: true,
        name: finalName,
        ...(issuedOwnerToken
          ? { ownerToken: issuedOwnerToken, playerKey: issuedOwnerToken }
          : {}),
        entries: topEntries,
        rank,
        me: { name: finalName, score: userScore, rank },
      },
      { headers: { "Cache-Control": "no-store" } }
    );
    if (device.isNew) {
      attachDeviceCookie(res, device.deviceId);
    }
    return res;
  } catch (err) {
    console.error("POST /api/leaderboard error:", err);
    return NextResponse.json(
      { error: "Failed to save score" },
      { status: 500 }
    );
  }
}
