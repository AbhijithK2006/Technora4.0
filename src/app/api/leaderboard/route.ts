import { NextResponse } from "next/server";
import { ensureLeaderboardTable } from "@/lib/neon";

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
      { headers: { "Cache-Control": "no-store" } }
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

    const body = (await request.json()) as {
      name?: unknown;
      score?: unknown;
      isNewReservation?: unknown;
    };

    const rawName = typeof body.name === "string" ? body.name : "";
    const baseName = rawName
      .trim()
      .toUpperCase()
      .replace(/[^A-Z0-9 _-]/g, "")
      .slice(0, 12);

    const isNewReservation = body.isNewReservation === true;

    const rawScore = Number(body.score);
    const cleanScore =
      Number.isFinite(rawScore) && rawScore >= 0
        ? Math.min(999999, Math.floor(rawScore))
        : 0;

    if (!baseName) {
      return NextResponse.json(
        { error: "Player name is required" },
        { status: 400 }
      );
    }

    let finalName = baseName;

    if (isNewReservation) {
      // Check if baseName already exists; if so, append a unique 2-digit number
      const existing = await sql`
        SELECT 1 FROM technora_scores WHERE player_name = ${finalName} LIMIT 1;
      `;

      if (existing.length > 0) {
        for (let attempt = 0; attempt < 25; attempt++) {
          const suffix = String(Math.floor(10 + Math.random() * 90)); // 10..99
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

    return NextResponse.json({
      ok: true,
      name: finalName,
      entries: rows,
      rank,
      me: { name: finalName, score: userScore, rank },
    });
  } catch (err) {
    console.error("POST /api/leaderboard error:", err);
    return NextResponse.json(
      { error: "Failed to save score" },
      { status: 500 }
    );
  }
}
