import crypto from "crypto";
import type { NeonQueryFunction } from "@neondatabase/serverless";

export interface GameSessionPayload {
  sessionId: string;
  nonce: string;
  startedAt: number;
}

function getSigningSecret(): string {
  if (process.env.GAME_SESSION_SECRET) {
    return process.env.GAME_SESSION_SECRET;
  }
  const dbUrl = process.env.DATABASE_URL || "technora-dev-fallback-secret";
  return crypto.createHash("sha256").update(`technora:${dbUrl}`).digest("hex");
}

export function getClientIpHash(request: Request): string {
  const forwarded = request.headers.get("x-forwarded-for");
  const realIp = request.headers.get("x-real-ip");
  const rawIp = forwarded?.split(",")[0]?.trim() || realIp?.trim() || "unknown";
  return crypto.createHash("sha256").update(rawIp).digest("hex").slice(0, 32);
}

export function createSessionToken(payload: GameSessionPayload): string {
  const secret = getSigningSecret();
  const encoded = Buffer.from(JSON.stringify(payload), "utf8").toString(
    "base64url"
  );
  const sig = crypto
    .createHmac("sha256", secret)
    .update(encoded)
    .digest("base64url");
  return `${encoded}.${sig}`;
}

export function verifySessionToken(token: string): GameSessionPayload | null {
  const parts = token.split(".");
  if (parts.length !== 2) return null;
  const [encoded, providedSig] = parts;
  if (!encoded || !providedSig) return null;

  const secret = getSigningSecret();
  const expectedSig = crypto
    .createHmac("sha256", secret)
    .update(encoded)
    .digest("base64url");

  const a = Buffer.from(providedSig, "utf8");
  const b = Buffer.from(expectedSig, "utf8");
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) {
    return null;
  }

  try {
    const parsed = JSON.parse(
      Buffer.from(encoded, "base64url").toString("utf8")
    ) as Partial<GameSessionPayload>;
    if (
      typeof parsed.sessionId !== "string" ||
      typeof parsed.nonce !== "string" ||
      typeof parsed.startedAt !== "number" ||
      !Number.isFinite(parsed.startedAt)
    ) {
      return null;
    }
    return {
      sessionId: parsed.sessionId,
      nonce: parsed.nonce,
      startedAt: parsed.startedAt,
    };
  } catch {
    return null;
  }
}

export function computeRunProof(params: {
  sessionId: string;
  nonce: string;
  score: number;
  coinsCollected: number;
  jumps: number;
  durationMs: number;
}): string {
  const raw = `${params.sessionId}:${params.nonce}:${params.score}:${params.coinsCollected}:${params.jumps}:${params.durationMs}`;
  return crypto.createHash("sha256").update(raw).digest("hex");
}

export async function checkRateLimit(
  sql: NeonQueryFunction<false, false>,
  rateKey: string,
  maxRequests: number,
  windowMs: number
): Promise<boolean> {
  const now = Date.now();
  const rows = await sql`
    SELECT window_start, count
    FROM technora_rate_limits
    WHERE rate_key = ${rateKey}
    LIMIT 1;
  `;

  if (rows.length === 0) {
    await sql`
      INSERT INTO technora_rate_limits (rate_key, window_start, count)
      VALUES (${rateKey}, ${now}, 1)
      ON CONFLICT (rate_key) DO UPDATE
      SET window_start = ${now}, count = 1;
    `;
    return true;
  }

  const windowStart = Number(rows[0].window_start);
  const count = Number(rows[0].count);

  if (now - windowStart >= windowMs) {
    await sql`
      UPDATE technora_rate_limits
      SET window_start = ${now}, count = 1
      WHERE rate_key = ${rateKey};
    `;
    return true;
  }

  if (count >= maxRequests) {
    return false;
  }

  await sql`
    UPDATE technora_rate_limits
    SET count = count + 1
    WHERE rate_key = ${rateKey};
  `;
  return true;
}

/**
 * Validates submitted score against the game's physical scoring rate:
 * - MAX_SPEED = 780 px/s, distance score = floor(distance / 14) => max ~55.7 pts/s
 * - Coin bonus = 25 pts/coin, max realistic coin collection rate ~2.5 coins/s
 */
export function validateScorePhysics(params: {
  score: number;
  coinsCollected: number;
  jumps: number;
  elapsedMs: number;
  clientDurationMs: number;
}): { valid: boolean; reason?: string } {
  const { score, coinsCollected, jumps, elapsedMs, clientDurationMs } = params;

  if (elapsedMs < 800 && score > 0) {
    return { valid: false, reason: "Round duration too short" };
  }
  if (elapsedMs > 3_600_000) {
    return { valid: false, reason: "Game session expired" };
  }
  if (clientDurationMs > elapsedMs + 5000 || clientDurationMs < 0) {
    return { valid: false, reason: "Invalid round duration" };
  }

  const elapsedSec = elapsedMs / 1000;
  const maxDistanceScore = Math.ceil(elapsedSec * 58) + 5;
  const maxCoins = Math.ceil(elapsedSec * 2.5) + 3;
  const maxJumps = Math.ceil(elapsedSec * 4.5) + 3;

  if (coinsCollected > maxCoins) {
    return { valid: false, reason: "Impossible coin count for elapsed time" };
  }
  if (jumps > maxJumps) {
    return { valid: false, reason: "Impossible jump count for elapsed time" };
  }

  const maxTotalScore = maxDistanceScore + coinsCollected * 25;
  if (score > maxTotalScore) {
    return { valid: false, reason: "Score exceeds physical maximum" };
  }

  return { valid: true };
}
