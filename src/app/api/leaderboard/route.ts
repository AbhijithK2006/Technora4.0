import crypto from "crypto";
import { NextResponse } from "next/server";
import { ensureLeaderboardTable } from "@/lib/neon";
import {
  attachDeviceCookie,
  checkCompositeRateLimit,
  computeInputDigest,
  computeRunProof,
  escapeLikePattern,
  getClientIpHash,
  getOrCreateDeviceContext,
  hashOwnerKey,
  validateReplayTiming,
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

    const rows = await sql`
      SELECT player_name AS name, high_score AS score
      FROM technora_scores
      ORDER BY high_score DESC, updated_at ASC
      LIMIT 15;
    `;

    let me: { name: string; score: number; rank: number } | null = null;
    const lookupRows = cleanName
      ? await sql`
          SELECT player_name AS name, high_score AS score, updated_at
          FROM technora_scores
          WHERE player_name = ${cleanName}
          LIMIT 1;
        `
      : !device.isNew
        ? await sql`
            SELECT player_name AS name, high_score AS score, updated_at
            FROM technora_scores
            WHERE device_hash = ${device.deviceHash}
            ORDER BY high_score DESC, updated_at ASC
            LIMIT 1;
          `
        : [];

    if (lookupRows.length > 0) {
      const userScore = Number(lookupRows[0].score);
      const userUpdatedAt = lookupRows[0].updated_at;
      const rankRows = await sql`
        SELECT COUNT(*)::int + 1 AS rank
        FROM technora_scores
        WHERE high_score > ${userScore}
           OR (high_score = ${userScore} AND updated_at < ${userUpdatedAt});
      `;
      me = {
        name: String(lookupRows[0].name),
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
    if (!sql) {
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
      playerKey?: unknown;
      token?: unknown;
      totalTicks?: unknown;
      inputLog?: unknown;
      durationMs?: unknown;
      proof?: unknown;
    };

    // 1. Strict input validation (before consuming session)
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

    if (!baseName) {
      return NextResponse.json(
        { error: "Player name is required" },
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

    // 3. Look up active session (non-consuming read so recoverable name errors don't burn it)
    const sessionRows = await sql`
      SELECT started_at, seed, viewport_mode, checkpoints, last_checkpoint_score, used
      FROM technora_game_sessions
      WHERE session_id = ${session.sessionId}
        AND nonce = ${session.nonce}
        AND seed = ${session.seed}
        AND ip_hash = ${ipHash}
        AND device_hash = ${device.deviceHash}
      LIMIT 1;
    `;

    if (sessionRows.length === 0) {
      return NextResponse.json(
        { error: "Game session not found or device mismatch" },
        { status: 409 }
      );
    }
    if (sessionRows[0].used === true) {
      return NextResponse.json(
        { error: "Game session already consumed" },
        { status: 409 }
      );
    }

    const serverViewportMode =
      sessionRows[0].viewport_mode === "mobile" ? "mobile" : "desktop";
    if (serverViewportMode !== session.viewportMode) {
      return NextResponse.json(
        { error: "Session viewport mismatch" },
        { status: 403 }
      );
    }

    // 4. Authoritative server-side deterministic replay (blocks god-mode & fake telemetry)
    const replayed = replayRun({
      seed: session.seed,
      viewportMode: serverViewportMode,
      inputLog,
      totalTicks: body.totalTicks,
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
    const serverStartedAt = Number(sessionRows[0].started_at);
    const checkpoints = Number(sessionRows[0].checkpoints ?? 0);
    const lastCheckpointScore = Number(sessionRows[0].last_checkpoint_score ?? 0);
    const elapsedMs = Date.now() - serverStartedAt;

    const timingCheck = validateReplayTiming({
      replayedScore: replayed.score,
      totalTicks: body.totalTicks,
      elapsedMs,
      clientDurationMs: body.durationMs,
      checkpoints,
      lastCheckpointScore,
      isNewReservation,
    });

    if (!timingCheck.valid) {
      return NextResponse.json(
        { error: timingCheck.reason ?? "Run timing verification failed" },
        { status: 400 }
      );
    }

    // 6. Sybil guard + collision-free unique name reservation & ownership verification
    let finalName = baseName;
    let issuedPlayerKey: string | null = null;
    let ownerKeyHash: string;

    const checkDeviceSlotCap = async (): Promise<boolean> => {
      const deviceSlots = await sql`
        SELECT COUNT(*)::int AS cnt
        FROM technora_scores
        WHERE device_hash = ${device.deviceHash};
      `;
      return Number(deviceSlots[0]?.cnt ?? 0) < 2;
    };

    if (isNewReservation) {
      if (!(await checkDeviceSlotCap())) {
        return NextResponse.json(
          {
            error:
              "Device limit reached: maximum 2 reserved leaderboard names per browser",
          },
          { status: 403 }
        );
      }

      const existing = await sql`
        SELECT 1 FROM technora_scores WHERE player_name = ${finalName} LIMIT 1;
      `;

      if (existing.length > 0) {
        const prefix12 = baseName.slice(0, 12);
        const prefix11 = baseName.slice(0, 11);
        const escaped12 = `${escapeLikePattern(prefix12)}%`;
        const escaped11 = `${escapeLikePattern(prefix11)}%`;
        const takenRows = await sql`
          SELECT player_name
          FROM technora_scores
          WHERE player_name LIKE ${escaped12} ESCAPE '\'
             OR player_name LIKE ${escaped11} ESCAPE '\';
        `;
        const takenSet = new Set(takenRows.map((r) => String(r.player_name)));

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
          return NextResponse.json(
            {
              error:
                "All suffix slots for this name are taken. Please choose another name.",
            },
            { status: 409 }
          );
        }

        finalName = allocated;
      }

      issuedPlayerKey = crypto.randomBytes(24).toString("hex");
      ownerKeyHash = hashOwnerKey(issuedPlayerKey);
    } else {
      const existingOwner = await sql`
        SELECT owner_key_hash, device_hash
        FROM technora_scores
        WHERE player_name = ${finalName}
        LIMIT 1;
      `;

      if (existingOwner.length === 0) {
        // Prevent bypassing the per-device slot cap by sending isNewReservation: false
        if (!(await checkDeviceSlotCap())) {
          return NextResponse.json(
            {
              error:
                "Device limit reached: maximum 2 reserved leaderboard names per browser",
            },
            { status: 403 }
          );
        }
        issuedPlayerKey = crypto.randomBytes(24).toString("hex");
        ownerKeyHash = hashOwnerKey(issuedPlayerKey);
      } else if (existingOwner[0].owner_key_hash) {
        const storedHash = String(existingOwner[0].owner_key_hash);
        const storedDevice = String(existingOwner[0].device_hash ?? "");
        const providedKey =
          typeof body.playerKey === "string" ? body.playerKey : "";
        const keyMatches = (() => {
          if (!providedKey) return false;
          const providedHash = hashOwnerKey(providedKey);
          const hashA = Buffer.from(providedHash, "utf8");
          const hashB = Buffer.from(storedHash, "utf8");
          return (
            hashA.length === hashB.length &&
            crypto.timingSafeEqual(hashA, hashB)
          );
        })();

        // Allow reclaim if same HTTP-only device cookie even after localStorage clear
        const deviceMatches =
          !device.isNew && storedDevice && storedDevice === device.deviceHash;

        if (!keyMatches && !deviceMatches) {
          return NextResponse.json(
            { error: "Player ownership verification failed" },
            { status: 403 }
          );
        }
        if (!keyMatches && deviceMatches) {
          issuedPlayerKey = crypto.randomBytes(24).toString("hex");
          ownerKeyHash = hashOwnerKey(issuedPlayerKey);
        } else {
          ownerKeyHash = storedHash;
        }
      } else {
        const storedDevice = String(existingOwner[0].device_hash ?? "");
        if (storedDevice && storedDevice !== device.deviceHash) {
          return NextResponse.json(
            { error: "Player ownership verification failed" },
            { status: 403 }
          );
        }
        issuedPlayerKey = crypto.randomBytes(24).toString("hex");
        ownerKeyHash = hashOwnerKey(issuedPlayerKey);
      }
    }

    // 7. Atomically consume single-use session token right before writing score
    const consumed = await sql`
      UPDATE technora_game_sessions
      SET used = TRUE
      WHERE session_id = ${session.sessionId}
        AND nonce = ${session.nonce}
        AND seed = ${session.seed}
        AND ip_hash = ${ipHash}
        AND device_hash = ${device.deviceHash}
        AND used = FALSE
      RETURNING session_id;
    `;

    if (consumed.length === 0) {
      return NextResponse.json(
        { error: "Game session already consumed" },
        { status: 409 }
      );
    }

    // Always persist the authoritative server-replayed score
    const cleanScore = replayed.score;
    const shouldRotateKey = Boolean(issuedPlayerKey);

    await sql`
      INSERT INTO technora_scores (
        player_name, high_score, owner_key_hash, device_hash, updated_at
      )
      VALUES (
        ${finalName}, ${cleanScore}, ${ownerKeyHash}, ${device.deviceHash}, NOW()
      )
      ON CONFLICT (player_name)
      DO UPDATE SET
        high_score = GREATEST(technora_scores.high_score, EXCLUDED.high_score),
        owner_key_hash = CASE
          WHEN ${shouldRotateKey} THEN EXCLUDED.owner_key_hash
          ELSE technora_scores.owner_key_hash
        END,
        device_hash = COALESCE(NULLIF(technora_scores.device_hash, ''), EXCLUDED.device_hash),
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
      SELECT high_score AS score, updated_at
      FROM technora_scores
      WHERE player_name = ${finalName}
      LIMIT 1;
    `;
    const userScore = Number(userRows[0]?.score ?? cleanScore);
    const userUpdatedAt = userRows[0]?.updated_at;

    const rankRows = userUpdatedAt
      ? await sql`
          SELECT COUNT(*)::int + 1 AS rank
          FROM technora_scores
          WHERE high_score > ${userScore}
             OR (high_score = ${userScore} AND updated_at < ${userUpdatedAt});
        `
      : await sql`
          SELECT COUNT(*)::int + 1 AS rank
          FROM technora_scores
          WHERE high_score > ${userScore};
        `;

    const rank = Number(rankRows[0]?.rank ?? 1);

    const res = NextResponse.json(
      {
        ok: true,
        name: finalName,
        ...(issuedPlayerKey ? { playerKey: issuedPlayerKey } : {}),
        entries: rows,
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
