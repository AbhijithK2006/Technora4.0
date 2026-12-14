import { neon } from "@neondatabase/serverless";

export interface LeaderboardEntry {
  name: string;
  score: number;
}

let tableEnsured = false;

export function getSql() {
  const url = process.env.DATABASE_URL;
  if (!url) return null;
  return neon(url);
}

export async function ensureLeaderboardTable() {
  const sql = getSql();
  if (!sql) return null;

  if (!tableEnsured) {
    await sql`
      CREATE TABLE IF NOT EXISTS technora_scores (
        id SERIAL PRIMARY KEY,
        player_name VARCHAR(16) NOT NULL UNIQUE,
        high_score INTEGER NOT NULL DEFAULT 0,
        updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      );
    `;
    tableEnsured = true;
  }

  return sql;
}
