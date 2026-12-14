import { neon } from "@neondatabase/serverless";

export interface LeaderboardEntry {
  name: string;
  score: number;
}

let tablesEnsured = false;

export function getSql() {
  const url = process.env.DATABASE_URL;
  if (!url) return null;
  return neon(url);
}

export async function ensureLeaderboardTable() {
  const sql = getSql();
  if (!sql) return null;

  if (!tablesEnsured) {
    await sql`
      CREATE TABLE IF NOT EXISTS technora_scores (
        id SERIAL PRIMARY KEY,
        player_name VARCHAR(16) NOT NULL UNIQUE,
        high_score INTEGER NOT NULL DEFAULT 0,
        updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      );
    `;
    await sql`
      CREATE TABLE IF NOT EXISTS technora_game_sessions (
        session_id VARCHAR(64) PRIMARY KEY,
        nonce VARCHAR(64) NOT NULL,
        started_at BIGINT NOT NULL,
        ip_hash VARCHAR(64) NOT NULL,
        used BOOLEAN NOT NULL DEFAULT FALSE,
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      );
    `;
    await sql`
      CREATE TABLE IF NOT EXISTS technora_rate_limits (
        rate_key VARCHAR(128) PRIMARY KEY,
        window_start BIGINT NOT NULL,
        count INTEGER NOT NULL DEFAULT 1
      );
    `;
    tablesEnsured = true;
  }

  return sql;
}
