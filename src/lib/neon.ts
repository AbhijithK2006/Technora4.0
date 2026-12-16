import { Pool, neon } from "@neondatabase/serverless";

export interface LeaderboardEntry {
  name: string;
  score: number;
}

let tablesEnsured = false;
let poolInstance: Pool | null = null;

export function getSql() {
  const url = process.env.DATABASE_URL;
  if (!url) return null;
  return neon(url);
}

export function getPool() {
  const url = process.env.DATABASE_URL;
  if (!url) return null;
  if (!poolInstance) {
    poolInstance = new Pool({ connectionString: url });
  }
  return poolInstance;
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
        owner_token_hash VARCHAR(64),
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
      ADD COLUMN IF NOT EXISTS owner_token_hash VARCHAR(64);
    `;
    await sql`
      ALTER TABLE technora_scores
      ADD COLUMN IF NOT EXISTS device_hash VARCHAR(64);
    `;
    await sql`
      UPDATE technora_scores
      SET owner_token_hash = owner_key_hash
      WHERE owner_token_hash IS NULL AND owner_key_hash IS NOT NULL;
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
        consumed_at TIMESTAMPTZ NULL,
        expires_at TIMESTAMPTZ NOT NULL DEFAULT (NOW() + INTERVAL '1 hour'),
        checkpoints INTEGER NOT NULL DEFAULT 0,
        checkpoint_count INTEGER NOT NULL DEFAULT 0,
        last_checkpoint_tick INTEGER NOT NULL DEFAULT 0,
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
      ADD COLUMN IF NOT EXISTS consumed_at TIMESTAMPTZ NULL;
    `;
    await sql`
      ALTER TABLE technora_game_sessions
      ADD COLUMN IF NOT EXISTS expires_at TIMESTAMPTZ NOT NULL DEFAULT (NOW() + INTERVAL '1 hour');
    `;
    await sql`
      ALTER TABLE technora_game_sessions
      ADD COLUMN IF NOT EXISTS checkpoints INTEGER NOT NULL DEFAULT 0;
    `;
    await sql`
      ALTER TABLE technora_game_sessions
      ADD COLUMN IF NOT EXISTS checkpoint_count INTEGER NOT NULL DEFAULT 0;
    `;
    await sql`
      ALTER TABLE technora_game_sessions
      ADD COLUMN IF NOT EXISTS last_checkpoint_tick INTEGER NOT NULL DEFAULT 0;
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
      CREATE INDEX IF NOT EXISTS idx_technora_sessions_device_active
      ON technora_game_sessions (device_hash)
      WHERE consumed_at IS NULL AND used = FALSE;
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
