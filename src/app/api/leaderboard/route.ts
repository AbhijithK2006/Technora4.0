import { NextResponse } from "next/server";
import { ensureLeaderboardTable } from "@/lib/neon";

export async function GET() {
  try {
    const sql = await ensureLeaderboardTable();
    if (!sql) {
      return NextResponse.json(
        { configured: false, entries: [] },
        { headers: { "Cache-Control": "no-store" } }
      );
    }

    const rows = await sql`
      SELECT player_name AS name, high_score AS score
      FROM technora_scores
      ORDER BY high_score DESC, updated_at ASC;
    `;

    return NextResponse.json(
      { configured: true, entries: rows },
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
    };

    const rawName = typeof body.name === "string" ? body.name : "";
    const cleanName = rawName
      .trim()
      .toUpperCase()
      .replace(/[^A-Z0-9 _-]/g, "")
      .slice(0, 12);

    const rawScore = Number(body.score);
    const cleanScore =
      Number.isFinite(rawScore) && rawScore >= 0
        ? Math.min(999999, Math.floor(rawScore))
        : 0;

    if (!cleanName) {
      return NextResponse.json(
        { error: "Player name is required" },
        { status: 400 }
      );
    }

    await sql`
      INSERT INTO technora_scores (player_name, high_score, updated_at)
      VALUES (${cleanName}, ${cleanScore}, NOW())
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
      ORDER BY high_score DESC, updated_at ASC;
    `;

    const rankRows = await sql`
      SELECT COUNT(*)::int + 1 AS rank
      FROM technora_scores
      WHERE high_score > (
        SELECT high_score FROM technora_scores WHERE player_name = ${cleanName}
      );
    `;

    const rank = Number(rankRows[0]?.rank ?? 1);

    return NextResponse.json({
      ok: true,
      name: cleanName,
      entries: rows,
      rank,
    });
  } catch (err) {
    console.error("POST /api/leaderboard error:", err);
    return NextResponse.json(
      { error: "Failed to save score" },
      { status: 500 }
    );
  }
}
