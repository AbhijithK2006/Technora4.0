import crypto from "crypto";
import type { NextResponse } from "next/server";
import type { NeonQueryFunction } from "@neondatabase/serverless";
import { FIXED_DT, type SimInputEvent, type ViewportMode } from "./gameSimulation";

export const DEVICE_COOKIE_NAME = "technora_device_id";

export interface GameSessionPayload {
  sessionId: string;
  nonce: string;
  seed: number;
  viewportMode: ViewportMode;
  startedAt: number;
}

function getSigningSecret(): string {
  if (process.env.GAME_SESSION_SECRET) {
    return process.env.GAME_SESSION_SECRET;
  }
  const dbUrl = process.env.DATABASE_URL || "technora-dev-fallback-secret";
  return crypto.createHash("sha256").update(`technora:${dbUrl}`).digest("hex");
}

/**
 * Extracts client IP preferring trusted proxy headers over spoofable
 * leftmost entries in X-Forwarded-For.
 */
export function getClientIpHash(request: Request): string {
  const vercelIp = request.headers.get("x-vercel-forwarded-for")?.split(",")[0]?.trim();
  const cfIp = request.headers.get("cf-connecting-ip")?.trim();
  const realIp = request.headers.get("x-real-ip")?.trim();
  const forwarded = request.headers.get("x-forwarded-for");
  const forwardedParts = forwarded
    ? forwarded
        .split(",")
        .map((p) => p.trim())
        .filter(Boolean)
    : [];
  const lastForwardedIp =
    forwardedParts.length > 0 ? forwardedParts[forwardedParts.length - 1] : undefined;

  const rawIp = vercelIp || cfIp || realIp || lastForwardedIp || "unknown";
  return crypto.createHash("sha256").update(rawIp).digest("hex").slice(0, 32);
}

export function getOrCreateDeviceContext(request: Request): {
  deviceId: string;
  deviceHash: string;
  isNew: boolean;
} {
  const cookieHeader = request.headers.get("cookie") ?? "";
  const match = cookieHeader.match(
    new RegExp(`(?:^|;\\s*)${DEVICE_COOKIE_NAME}=([a-f0-9]{32})(?:;|$)`)
  );
  if (match?.[1]) {
    const deviceId = match[1];
    const deviceHash = crypto
      .createHash("sha256")
      .update(`device:${deviceId}`)
      .digest("hex")
      .slice(0, 32);
    return { deviceId, deviceHash, isNew: false };
  }
  const deviceId = crypto.randomBytes(16).toString("hex");
  const deviceHash = crypto
    .createHash("sha256")
    .update(`device:${deviceId}`)
    .digest("hex")
    .slice(0, 32);
  return { deviceId, deviceHash, isNew: true };
}

export function attachDeviceCookie(
  response: NextResponse,
  deviceId: string
): NextResponse {
  response.cookies.set(DEVICE_COOKIE_NAME, deviceId, {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 365,
    secure: process.env.NODE_ENV === "production",
  });
  return response;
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
      typeof parsed.seed !== "number" ||
      !Number.isInteger(parsed.seed) ||
      (parsed.viewportMode !== "desktop" && parsed.viewportMode !== "mobile") ||
      typeof parsed.startedAt !== "number" ||
      !Number.isFinite(parsed.startedAt)
    ) {
      return null;
    }
    return {
      sessionId: parsed.sessionId,
      nonce: parsed.nonce,
      seed: parsed.seed,
      viewportMode: parsed.viewportMode,
      startedAt: parsed.startedAt,
    };
  } catch {
    return null;
  }
}

export function computeInputDigest(inputLog: SimInputEvent[]): string {
  return crypto
    .createHash("sha256")
    .update(JSON.stringify(inputLog))
    .digest("hex");
}

export function computeRunProof(params: {
  sessionId: string;
  nonce: string;
  seed: number;
  viewportMode: ViewportMode;
  totalTicks: number;
  inputDigest: string;
  score: number;
  durationMs: number;
}): string {
  const raw = `${params.sessionId}:${params.nonce}:${params.seed}:${params.viewportMode}:${params.totalTicks}:${params.inputDigest}:${params.score}:${params.durationMs}`;
  return crypto.createHash("sha256").update(raw).digest("hex");
}

export function hashOwnerKey(key: string): string {
  return crypto
    .createHash("sha256")
    .update(`technora-owner:${key}`)
    .digest("hex");
}

export function escapeLikePattern(value: string): string {
  return value.replace(/[\\%_]/g, "\\$&");
}

/**
 * Atomic single-statement fixed-window rate limiter using PostgreSQL upsert.
 * Eliminates TOCTOU race conditions under concurrent burst requests.
 */
export async function checkRateLimit(
  sql: NeonQueryFunction<false, false>,
  rateKey: string,
  maxRequests: number,
  windowMs: number
): Promise<boolean> {
  const now = Date.now();
  const rows = await sql`
    INSERT INTO technora_rate_limits (rate_key, window_start, count)
    VALUES (${rateKey}, ${now}, 1)
    ON CONFLICT (rate_key) DO UPDATE
    SET
      count = CASE
        WHEN (${now} - technora_rate_limits.window_start) >= ${windowMs} THEN 1
        ELSE technora_rate_limits.count + 1
      END,
      window_start = CASE
        WHEN (${now} - technora_rate_limits.window_start) >= ${windowMs} THEN ${now}
        ELSE technora_rate_limits.window_start
      END
    RETURNING count;
  `;
  const count = Number(rows[0]?.count ?? maxRequests + 1);
  return count <= maxRequests;
}

/**
 * Composite rate limiter that isolates individual devices behind shared
 * campus Wi-Fi NATs while still protecting against distributed IP floods.
 */
export async function checkCompositeRateLimit(
  sql: NeonQueryFunction<false, false>,
  params: {
    action: string;
    ipHash: string;
    deviceHash: string;
    perDeviceMax: number;
    perIpMax: number;
    windowMs: number;
  }
): Promise<boolean> {
  const { action, ipHash, deviceHash, perDeviceMax, perIpMax, windowMs } =
    params;
  const deviceOk = await checkRateLimit(
    sql,
    `${action}:dev:${ipHash}:${deviceHash}`,
    perDeviceMax,
    windowMs
  );
  if (!deviceOk) return false;

  const ipOk = await checkRateLimit(
    sql,
    `${action}:ip:${ipHash}`,
    perIpMax,
    windowMs
  );
  return ipOk;
}

/**
 * Exact upper bound on distance score at elapsedSec:
 * speed(s) = min(780, 350 + 0.45 * s) px/s, ds/dt = speed(s) / 14
 */
export function maxDistanceScoreAtElapsed(elapsedSec: number): number {
  if (elapsedSec <= 0) return 0;
  const b = 0.45 / 14;
  const sCap = (780 - 350) / 0.45;
  const tCap = Math.log(780 / 350) / b;

  // Allow 1.5s network/frame-jitter tolerance
  const t = elapsedSec + 1.5;
  if (t <= tCap) {
    return Math.ceil((350 / 0.45) * (Math.exp(b * t) - 1)) + 4;
  }
  return Math.ceil(sCap + (780 / 14) * (t - tCap)) + 6;
}

/**
 * Validates timing & checkpoint integrity against the server-replayed run.
 */
export function validateReplayTiming(params: {
  replayedScore: number;
  totalTicks: number;
  elapsedMs: number;
  clientDurationMs: number;
  checkpoints: number;
  lastCheckpointScore: number;
  isNewReservation: boolean;
}): { valid: boolean; reason?: string } {
  const {
    replayedScore,
    totalTicks,
    elapsedMs,
    clientDurationMs,
    checkpoints,
    lastCheckpointScore,
    isNewReservation,
  } = params;

  const simElapsedMs = totalTicks * FIXED_DT * 1000;

  if (elapsedMs < 500 && replayedScore > 0) {
    return { valid: false, reason: "Round duration too short" };
  }
  if (elapsedMs > 3_600_000) {
    return { valid: false, reason: "Game session expired" };
  }
  if (clientDurationMs < 0 || clientDurationMs > elapsedMs + 5000) {
    return { valid: false, reason: "Invalid round duration" };
  }
  // Cannot simulate faster than server wall-clock time (blocks speed hacks)
  if (simElapsedMs > elapsedMs + 1500) {
    return { valid: false, reason: "Simulation ran faster than real time" };
  }
  // Simulated active time must match the run's own wall-clock duration
  if (Math.abs(clientDurationMs - simElapsedMs) > 3000) {
    return {
      valid: false,
      reason: "Gameplay paused or backgrounded too long",
    };
  }
  // Allow extra time after Game Over when typing a new player name
  const maxPostGameGapMs = isNewReservation ? 120_000 : 12_000;
  if (elapsedMs - simElapsedMs > maxPostGameGapMs) {
    return {
      valid: false,
      reason: "Session submission window expired",
    };
  }

  // Runs over 1500 pts (~28s+) must have at least 1 valid in-run server checkpoint
  if (replayedScore > 1500 && checkpoints < 1) {
    return { valid: false, reason: "Missing in-run verification checkpoint" };
  }

  if (replayedScore < lastCheckpointScore) {
    return { valid: false, reason: "Score regressed below checkpoint" };
  }

  return { valid: true };
}
