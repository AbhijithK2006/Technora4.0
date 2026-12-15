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
        owner_key_hash VARCHAR(64),
        device_hash VARCHAR(64),
        updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      );
    `;
    await sql`
      ALTER TABLE technora_scores
      ADD COLUMN IF NOT EXISTS owner_key_hash VARCHAR(64);
    `;
    await sql`
      ALTER TABLE technora_scores
      ADD COLUMN IF NOT EXISTS device_hash VARCHAR(64);
    `;
    await sql`
      CREATE TABLE IF NOT EXISTS technora_game_sessions (
        session_id VARCHAR(64) PRIMARY KEY,
        nonce VARCHAR(64) NOT NULL,
        seed INTEGER NOT NULL DEFAULT 0,
        viewport_mode VARCHAR(12) NOT NULL DEFAULT 'desktop',
        started_at BIGINT NOT NULL,
        ip_hash VARCHAR(64) NOT NULL,
        device_hash VARCHAR(64) NOT NULL DEFAULT '',
        used BOOLEAN NOT NULL DEFAULT FALSE,
        checkpoints INTEGER NOT NULL DEFAULT 0,
        last_checkpoint_score INTEGER NOT NULL DEFAULT 0,
        last_checkpoint_at BIGINT NOT NULL DEFAULT 0,
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      );
    `;
    await sql`
      ALTER TABLE technora_game_sessions
      ADD COLUMN IF NOT EXISTS seed INTEGER NOT NULL DEFAULT 0;
    `;
    await sql`
      ALTER TABLE technora_game_sessions
      ADD COLUMN IF NOT EXISTS viewport_mode VARCHAR(12) NOT NULL DEFAULT 'desktop';
    `;
    await sql`
      ALTER TABLE technora_game_sessions
      ADD COLUMN IF NOT EXISTS device_hash VARCHAR(64) NOT NULL DEFAULT '';
    `;
    await sql`
      ALTER TABLE technora_game_sessions
      ADD COLUMN IF NOT EXISTS checkpoints INTEGER NOT NULL DEFAULT 0;
    `;
    await sql`
      ALTER TABLE technora_game_sessions
      ADD COLUMN IF NOT EXISTS last_checkpoint_score INTEGER NOT NULL DEFAULT 0;
    `;
    await sql`
      ALTER TABLE technora_game_sessions
      ADD COLUMN IF NOT EXISTS last_checkpoint_at BIGINT NOT NULL DEFAULT 0;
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
