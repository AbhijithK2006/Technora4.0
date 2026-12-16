export const DESKTOP_DIMS = { w: 860, h: 195, groundY: 160 } as const;
export const MOBILE_DIMS = { w: 440, h: 220, groundY: 185 } as const;

export type ViewportMode = "desktop" | "mobile";

export const FIXED_DT = 1 / 60;
export const MAX_RUN_TICKS = 7200 * 60; // 2 hours @ 60Hz
export const MAX_INPUT_EVENTS = 30_000;

export const MASCOT_PX = 4; // 11x8 grid -> 44x32 px
export const MASCOT_W = 11 * MASCOT_PX; // 44
export const MASCOT_H = 8 * MASCOT_PX; // 32
export const PLAYER_X = 68;

export const GRAVITY = 2150;
export const JUMP_VELOCITY = -710;
export const FAST_FALL_GRAVITY = 4200;
export const BASE_SPEED = 350;
export const MAX_SPEED = 780;

export type ObstacleKind =
  | "spike-single"
  | "spike-double"
  | "server"
  | "drone"
  | "pothole"
  | "ufo"
  | "building";

export interface SeededObstacle {
  x: number;
  y: number;
  width: number;
  height: number;
  kind: ObstacleKind;
  animPhase?: number;
  targetHeight?: number;
  shiftTriggerX?: number;
  shiftTargetY?: number;
  shifted?: boolean;
}

export interface SeededCoin {
  x: number;
  y: number;
  radius: number;
  phase: number;
  collected: boolean;
  waveIdx: number;
  coinIdx: number;
}

export interface SeededWaveResult {
  obstacle: SeededObstacle;
  coins: SeededCoin[];
  minClearancePx: number;
  gapJitter: number;
}

/**
 * Optional physical/timing metadata recorded per input event.
 */
export interface SimInputMeta {
  isTrusted?: boolean;
  durationTicks?: number;
}

/**
 * Compact input event: [tickIdx, code] or [tickIdx, code, meta]
 * 1 = jump (if grounded), 2 = duck start, 3 = duck end
 */
export type SimInputCode = 1 | 2 | 3;
export type SimInputEvent =
  | [number, SimInputCode]
  | [number, SimInputCode, SimInputMeta];

export interface SimState {
  cw: number;
  groundY: number;
  playerY: number;
  playerVy: number;
  isGrounded: boolean;
  isDucking: boolean;
  speed: number;
  distance: number;
  bonusScore: number;
  coinsCollected: number;
  jumps: number;
  obstaclesPassed: number;
  spawnTimer: number;
  minDistBeforeNextSpawn: number;
  distSinceLastSpawn: number;
  waveIdx: number;
  groundOffset: number;
  runTimer: number;
  runFrame: number;
  worldPhase: number;
  worldBannerTimer: number;
  lastMilestone: number;
  tickIdx: number;
  gameOver: boolean;
  endTick: number | null;
  obstacles: SeededObstacle[];
  coins: SeededCoin[];
}

export interface SimStepResult {
  jumped: boolean;
  collectedCoins: Array<{ x: number; y: number }>;
  shiftedObstacles: Array<{ x: number; y: number; isDarkWorld: boolean }>;
  milestone: boolean;
  worldChanged: number | null;
  hit: boolean;
}

export function getDimsForMode(mode: ViewportMode): {
  w: number;
  h: number;
  groundY: number;
} {
  return mode === "mobile" ? MOBILE_DIMS : DESKTOP_DIMS;
}

export function createInitialSimState(mode: ViewportMode): SimState {
  const { w, groundY } = getDimsForMode(mode);
  return {
    cw: w,
    groundY,
    playerY: groundY - MASCOT_H,
    playerVy: 0,
    isGrounded: true,
    isDucking: false,
    speed: BASE_SPEED,
    distance: 0,
    bonusScore: 0,
    coinsCollected: 0,
    jumps: 0,
    obstaclesPassed: 0,
    spawnTimer: 0.15,
    minDistBeforeNextSpawn: 0,
    distSinceLastSpawn: 0,
    waveIdx: 0,
    groundOffset: 0,
    runTimer: 0,
    runFrame: 0,
    worldPhase: 0,
    worldBannerTimer: 0,
    lastMilestone: 0,
    tickIdx: 0,
    gameOver: false,
    endTick: null,
    obstacles: [],
    coins: [],
  };
}

/**
 * Deterministic 32-bit PRNG (Mulberry32) shared between client and server.
 */
export function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * Consumes exactly 8 PRNG draws per wave so the wave sequence stays
 * synchronized between client and server.
 */
export function generateSeededWave(
  rng: () => number,
  currentScore: number,
  cw: number,
  groundY: number,
  waveIdx: number
): SeededWaveResult {
  const roll = rng();
  const arg1 = rng();
  const arg2 = rng();
  const arg3 = rng();
  const coinRoll = rng();
  const trailRoll = rng();
  const trailCountRoll = rng();
  const gapJitter = rng();

  const spawnX = cw + 24;
  const coins: SeededCoin[] = [];
  let obstacle: SeededObstacle;
  let coinIdx = 0;

  if (roll < 0.22) {
    // Pothole in the ground with random widening size (44px - 115px)
    const pitW = 44 + Math.floor(arg1 * 72);
    const isWide = pitW >= 80;
    obstacle = {
      x: spawnX,
      y: groundY,
      width: pitW,
      height: 22,
      kind: "pothole",
    };
    if (coinRoll < 0.8) {
      if (isWide) {
        coins.push(
          {
            x: spawnX + pitW * 0.2,
            y: groundY - 84,
            radius: 7,
            phase: 0,
            collected: false,
            waveIdx,
            coinIdx: coinIdx++,
          },
          {
            x: spawnX + pitW * 0.5,
            y: groundY - 102,
            radius: 7,
            phase: 0.4,
            collected: false,
            waveIdx,
            coinIdx: coinIdx++,
          },
          {
            x: spawnX + pitW * 0.8,
            y: groundY - 84,
            radius: 7,
            phase: 0.8,
            collected: false,
            waveIdx,
            coinIdx: coinIdx++,
          }
        );
      } else {
        coins.push(
          {
            x: spawnX + pitW * 0.25,
            y: groundY - 92,
            radius: 7,
            phase: 0,
            collected: false,
            waveIdx,
            coinIdx: coinIdx++,
          },
          {
            x: spawnX + pitW * 0.75,
            y: groundY - 92,
            radius: 7,
            phase: 0.6,
            collected: false,
            waveIdx,
            coinIdx: coinIdx++,
          }
        );
      }
    }
  } else if (roll < 0.37 && currentScore >= 60) {
    const high = arg1 < 0.45;
    const startY = high ? groundY - 64 : groundY - 40;
    const willShift = arg2 < 0.55;
    const shiftTargetY = willShift
      ? high
        ? groundY - 36
        : groundY - 66
      : undefined;
    const shiftTriggerX = willShift
      ? PLAYER_X + (cw - PLAYER_X) * (0.42 + arg3 * 0.22)
      : undefined;
    obstacle = {
      x: spawnX,
      y: startY,
      width: 44,
      height: 20,
      kind: "ufo",
      animPhase: 0,
      shiftTriggerX,
      shiftTargetY,
      shifted: false,
    };
    if (!high && coinRoll < 0.7) {
      coins.push({
        x: spawnX + 22,
        y: groundY - 98,
        radius: 7,
        phase: 0.3,
        collected: false,
        waveIdx,
        coinIdx: coinIdx++,
      });
    }
  } else if (roll < 0.51 && currentScore >= 120) {
    const high = arg1 < 0.5;
    const startY = high ? groundY - 56 : groundY - 34;
    const willShift = arg2 < 0.55;
    const shiftTargetY = willShift
      ? high
        ? groundY - 32
        : groundY - 62
      : undefined;
    const shiftTriggerX = willShift
      ? PLAYER_X + (cw - PLAYER_X) * (0.42 + arg3 * 0.22)
      : undefined;
    obstacle = {
      x: spawnX,
      y: startY,
      width: 34,
      height: 20,
      kind: "drone",
      animPhase: 0,
      shiftTriggerX,
      shiftTargetY,
      shifted: false,
    };
  } else if (roll < 0.67) {
    const targetH = 48 + Math.floor(arg1 * 14);
    const bWidth = 30 + Math.floor(arg2 * 10);
    const startH = 6;
    obstacle = {
      x: spawnX,
      y: groundY - startH,
      width: bWidth,
      height: startH,
      targetHeight: targetH,
      kind: "building",
    };
    if (coinRoll < 0.7) {
      coins.push({
        x: spawnX + bWidth / 2,
        y: Math.max(groundY - 104, groundY - targetH - 46),
        radius: 7,
        phase: 0.3,
        collected: false,
        waveIdx,
        coinIdx: coinIdx++,
      });
    }
  } else if (roll < 0.8) {
    obstacle = {
      x: spawnX,
      y: groundY - 34,
      width: 22,
      height: 34,
      kind: "spike-single",
    };
    if (coinRoll < 0.7) {
      coins.push({
        x: spawnX + 11,
        y: groundY - 94,
        radius: 7,
        phase: 0,
        collected: false,
        waveIdx,
        coinIdx: coinIdx++,
      });
    }
  } else if (roll < 0.91) {
    obstacle = {
      x: spawnX,
      y: groundY - 36,
      width: 42,
      height: 36,
      kind: "spike-double",
    };
    if (coinRoll < 0.7) {
      coins.push({
        x: spawnX + 21,
        y: groundY - 98,
        radius: 7,
        phase: 0.2,
        collected: false,
        waveIdx,
        coinIdx: coinIdx++,
      });
    }
  } else {
    obstacle = {
      x: spawnX,
      y: groundY - 46,
      width: 28,
      height: 46,
      kind: "server",
    };
    if (coinRoll < 0.7) {
      coins.push({
        x: spawnX + 14,
        y: groundY - 102,
        radius: 7,
        phase: 0.4,
        collected: false,
        waveIdx,
        coinIdx: coinIdx++,
      });
    }
  }

  // Ground coin trail between obstacles with guaranteed safe clearance
  let rightmostOffsetFromSpawn = obstacle.width;
  if (trailRoll < 0.55) {
    const coinSpacing = 24;
    const coinBaseOffset = Math.max(105, obstacle.width + 58);
    const count = trailCountRoll < 0.5 ? 2 : 3;
    for (let c = 0; c < count; c++) {
      coins.push({
        x: spawnX + coinBaseOffset + c * coinSpacing,
        y: groundY - 18,
        radius: 7,
        phase: c * 0.5,
        collected: false,
        waveIdx,
        coinIdx: coinIdx++,
      });
    }
    rightmostOffsetFromSpawn =
      coinBaseOffset + (count - 1) * coinSpacing + 14;
  }

  // Enforce a minimum 46px buffer past the rightmost coin/obstacle before next spawn
  const minClearancePx = Math.max(
    obstacle.width + 52,
    rightmostOffsetFromSpawn + 46
  );

  return { obstacle, coins, minClearancePx, gapJitter };
}

/**
 * Single authoritative fixed-timestep tick shared identically by client and server.
 * Guarantees deterministic physics, spawning, coin collection, and collisions.
 */
export function stepSimTick(
  state: SimState,
  rng: () => number,
  inputCodes: SimInputCode[]
): SimStepResult {
  const result: SimStepResult = {
    jumped: false,
    collectedCoins: [],
    shiftedObstacles: [],
    milestone: false,
    worldChanged: null,
    hit: false,
  };

  if (state.gameOver) {
    return result;
  }

  const dt = FIXED_DT;
  const cw = state.cw;
  const groundY = state.groundY;

  // Apply input events scheduled for this exact tick
  for (const code of inputCodes) {
    if (code === 1) {
      if (state.isGrounded) {
        state.playerVy = JUMP_VELOCITY;
        state.isGrounded = false;
        state.isDucking = false;
        state.jumps += 1;
        result.jumped = true;
      }
    } else if (code === 2) {
      state.isDucking = true;
    } else if (code === 3) {
      state.isDucking = false;
    }
  }

  const baseDistScore = Math.floor(state.distance / 14);
  state.speed = Math.min(MAX_SPEED, BASE_SPEED + baseDistScore * 0.45);
  state.distance += state.speed * dt;
  state.distSinceLastSpawn += state.speed * dt;
  state.groundOffset = (state.groundOffset + state.speed * dt) % 32;

  const currentScore = Math.floor(state.distance / 14) + state.bonusScore;

  if (
    currentScore > 0 &&
    Math.floor(currentScore / 100) > state.lastMilestone
  ) {
    state.lastMilestone = Math.floor(currentScore / 100);
    result.milestone = true;
  }

  // Alternate world every 10000 points (10000, 20000, 30000, ...)
  const targetWorld = Math.floor(currentScore / 10000) % 2;
  if (targetWorld !== state.worldPhase) {
    state.worldPhase = targetWorld;
    state.worldBannerTimer = 2.0;
    result.worldChanged = targetWorld;
  }

  if (state.worldBannerTimer > 0) {
    state.worldBannerTimer = Math.max(0, state.worldBannerTimer - dt);
  }

  if (!state.isGrounded) {
    const grav = state.isDucking ? FAST_FALL_GRAVITY : GRAVITY;
    state.playerVy += grav * dt;
    state.playerY += state.playerVy * dt;
    if (state.playerY >= groundY - MASCOT_H) {
      state.playerY = groundY - MASCOT_H;
      state.playerVy = 0;
      state.isGrounded = true;
    }
  }

  state.runTimer += dt;
  if (state.runTimer >= 0.09) {
    state.runTimer = 0;
    state.runFrame = state.runFrame === 0 ? 1 : 0;
  }

  if (state.waveIdx === 0 && state.tickIdx === 0) {
    // Spawn wave 0 just past the right edge so it glides smoothly into view on frame 1
    const wave = generateSeededWave(rng, currentScore, cw, groundY, 0);
    const entryX = cw + 2;
    const shiftDelta = entryX - (cw + 24);
    wave.obstacle.x += shiftDelta;
    for (const c of wave.coins) {
      c.x += shiftDelta;
    }
    state.waveIdx = 1;
    state.obstacles.push(wave.obstacle);
    for (const c of wave.coins) {
      state.coins.push(c);
    }
    state.minDistBeforeNextSpawn = wave.minClearancePx;
    state.distSinceLastSpawn = 0;
    state.spawnTimer = 0.85 + wave.gapJitter * 0.5;
  } else {
    state.spawnTimer -= dt;
    if (
      state.spawnTimer <= 0 &&
      state.distSinceLastSpawn >= state.minDistBeforeNextSpawn
    ) {
      const wave = generateSeededWave(
        rng,
        currentScore,
        cw,
        groundY,
        state.waveIdx
      );
      state.waveIdx += 1;
      state.obstacles.push(wave.obstacle);
      for (const c of wave.coins) {
        state.coins.push(c);
      }
      state.minDistBeforeNextSpawn = wave.minClearancePx;
      state.distSinceLastSpawn = 0;
      const minGap = Math.max(0.68, 1.35 - (state.speed - BASE_SPEED) / 620);
      state.spawnTimer = minGap + wave.gapJitter * 0.65;
    }
  }

  const playerBox = {
    x: PLAYER_X + 6,
    y:
      (state.isDucking && state.isGrounded ? state.playerY + 10 : state.playerY) +
      4,
    w: MASCOT_W - 12,
    h:
      (state.isDucking && state.isGrounded ? MASCOT_H - 10 : MASCOT_H) - 8,
  };

  // Move & collect coins
  for (let i = state.coins.length - 1; i >= 0; i--) {
    const coin = state.coins[i];
    coin.x -= state.speed * dt;
    coin.phase += dt * 5.5;

    if (coin.x < -20) {
      state.coins.splice(i, 1);
      continue;
    }

    if (!coin.collected) {
      const pad = coin.radius + 8;
      const hitCoin =
        PLAYER_X < coin.x + pad &&
        PLAYER_X + MASCOT_W > coin.x - pad &&
        state.playerY < coin.y + pad &&
        state.playerY + MASCOT_H > coin.y - pad;

      if (hitCoin) {
        coin.collected = true;
        state.bonusScore += 25;
        state.coinsCollected += 1;
        result.collectedCoins.push({ x: coin.x, y: coin.y });
        state.coins.splice(i, 1);
      }
    }
  }

  // Move obstacles & check collisions
  for (let i = state.obstacles.length - 1; i >= 0; i--) {
    const obs = state.obstacles[i];
    obs.x -= state.speed * dt;
    if (obs.kind === "drone" || obs.kind === "ufo") {
      obs.animPhase = (obs.animPhase ?? 0) + dt * 6;
      if (
        obs.shiftTriggerX !== undefined &&
        obs.shiftTargetY !== undefined
      ) {
        if (!obs.shifted && obs.x <= obs.shiftTriggerX) {
          obs.shifted = true;
          result.shiftedObstacles.push({
            x: obs.x + obs.width / 2,
            y: obs.y + obs.height / 2,
            isDarkWorld: state.worldPhase === 1,
          });
        }
        if (obs.shifted) {
          const diff = obs.shiftTargetY - obs.y;
          if (Math.abs(diff) <= 0.5) {
            obs.y = obs.shiftTargetY;
          } else {
            obs.y += diff * Math.min(1, dt * 18);
          }
        }
      }
    }
    if (obs.kind === "building" && obs.targetHeight) {
      const riseSpan = Math.max(140, (cw - PLAYER_X) * 0.45);
      const progress = Math.min(
        1,
        Math.max(0, (cw - 10 - obs.x) / riseSpan)
      );
      const eased = 1 - Math.pow(1 - progress, 2);
      obs.height = Math.max(6, Math.round(6 + (obs.targetHeight - 6) * eased));
      obs.y = groundY - obs.height;
    }

    if (obs.x + obs.width < -24) {
      state.obstacles.splice(i, 1);
      state.obstaclesPassed += 1;
      continue;
    }

    let hit = false;
    if (obs.kind === "pothole") {
      const centerX = PLAYER_X + MASCOT_W * 0.5;
      const onGround = state.playerY + MASCOT_H >= groundY - 3;
      if (
        onGround &&
        centerX > obs.x + 8 &&
        centerX < obs.x + obs.width - 8
      ) {
        hit = true;
        state.playerY += 10;
      }
    } else {
      const obsBox = {
        x: obs.x + 4,
        y: obs.y + 3,
        w: obs.width - 8,
        h: obs.height - 6,
      };

      hit =
        playerBox.x < obsBox.x + obsBox.w &&
        playerBox.x + playerBox.w > obsBox.x &&
        playerBox.y < obsBox.y + obsBox.h &&
        playerBox.y + playerBox.h > obsBox.y;
    }

    if (hit) {
      state.gameOver = true;
      state.endTick = state.tickIdx;
      result.hit = true;
      break;
    }
  }

  state.tickIdx += 1;
  return result;
}

export interface ReplayVerificationResult {
  valid: boolean;
  reason?: string;
  score: number;
  distanceScore: number;
  coinsCollected: number;
  jumps: number;
  obstaclesPassed: number;
  gameOver: boolean;
  endTick: number | null;
  obstacleSpawnCount?: number;
}

export interface ReplayRunOptions {
  requireTrustedEvents?: boolean;
  expectedViewportMode?: ViewportMode;
}

/**
 * Authoritative server-side full deterministic replay.
 * Independently simulates every tick from the signed seed and input log to
 * compute the exact legitimate score and detect collision bypass, god-mode,
 * and seed-ahead oracle solver scripts.
 */
export function replayRun(params: {
  seed: number;
  viewportMode: ViewportMode;
  inputLog: SimInputEvent[];
  totalTicks: number;
  options?: ReplayRunOptions;
}): ReplayVerificationResult {
  const { seed, viewportMode, inputLog, totalTicks, options } = params;
  const emptyFail = (reason: string): ReplayVerificationResult => ({
    valid: false,
    reason,
    score: 0,
    distanceScore: 0,
    coinsCollected: 0,
    jumps: 0,
    obstaclesPassed: 0,
    gameOver: false,
    endTick: null,
  });

  if (viewportMode !== "desktop" && viewportMode !== "mobile") {
    return emptyFail("Invalid viewport mode");
  }
  if (
    options?.expectedViewportMode &&
    options.expectedViewportMode !== viewportMode
  ) {
    return emptyFail("Viewport mode mismatch");
  }

  if (
    !Number.isInteger(totalTicks) ||
    totalTicks < 0 ||
    totalTicks > MAX_RUN_TICKS
  ) {
    return emptyFail("Invalid run tick count");
  }

  if (!Array.isArray(inputLog) || inputLog.length > MAX_INPUT_EVENTS) {
    return emptyFail("Input log exceeds maximum size");
  }

  // Validate inputLog strictly & check human plausibility before replaying
  let prevTick = 0;
  let zeroDurationBursts = 0;
  let lastDuckStartTick = -1;
  let untrustedCount = 0;
  const jumpTicks: number[] = [];

  for (let i = 0; i < inputLog.length; i++) {
    const entry = inputLog[i];
    if (!Array.isArray(entry) || (entry.length !== 2 && entry.length !== 3)) {
      return emptyFail("Malformed input event");
    }
    const [tick, code, meta] = entry;
    if (
      !Number.isInteger(tick) ||
      tick < 0 ||
      tick > totalTicks ||
      tick < prevTick
    ) {
      return emptyFail("Invalid input event tick order");
    }
    if (code !== 1 && code !== 2 && code !== 3) {
      return emptyFail("Invalid input event code");
    }
    if (entry.length === 3) {
      if (!meta || typeof meta !== "object" || Array.isArray(meta)) {
        return emptyFail("Malformed input event metadata");
      }
      if (meta.isTrusted !== undefined && typeof meta.isTrusted !== "boolean") {
        return emptyFail("Invalid input trust flag");
      }
      if (meta.isTrusted === false) {
        untrustedCount += 1;
      }
      if (meta.durationTicks !== undefined) {
        if (
          !Number.isInteger(meta.durationTicks) ||
          meta.durationTicks < 0 ||
          meta.durationTicks > MAX_RUN_TICKS
        ) {
          return emptyFail("Invalid input duration ticks");
        }
        if (meta.durationTicks === 0 && code === 3) {
          zeroDurationBursts += 1;
        }
      }
    } else if (options?.requireTrustedEvents) {
      return emptyFail("Missing physical input metadata");
    }

    if (code === 2) {
      lastDuckStartTick = tick;
    } else if (code === 3 && lastDuckStartTick === tick) {
      zeroDurationBursts += 1;
    }

    if (code === 1) {
      jumpTicks.push(tick);
    }

    // Sliding 1-second (60-tick) window density cap: >= 15 events/sec is non-human
    if (i >= 14 && tick - inputLog[i - 14][0] < 60) {
      return emptyFail("Impossible input density detected");
    }

    prevTick = tick;
  }

  if (untrustedCount > 0) {
    return emptyFail("Synthetic untrusted input events detected");
  }
  if (zeroDurationBursts > 3) {
    return emptyFail("Synthetic zero-duration input bursts detected");
  }

  const state = createInitialSimState(viewportMode);
  const rng = mulberry32(seed);
  let inputCursor = 0;
  let lastWaveIdx = state.waveIdx;
  const obstacleSpawnTicks: number[] = [];

  for (let t = 0; t < totalTicks; t++) {
    const tickInputs: SimInputCode[] = [];
    while (
      inputCursor < inputLog.length &&
      inputLog[inputCursor][0] === t
    ) {
      tickInputs.push(inputLog[inputCursor][1]);
      inputCursor += 1;
    }

    stepSimTick(state, rng, tickInputs);

    if (state.waveIdx > lastWaveIdx) {
      obstacleSpawnTicks.push(t);
      lastWaveIdx = state.waveIdx;
    }

    if (state.gameOver) {
      // Allow at most 2 trailing ticks for boundary rounding
      if (state.endTick !== null && state.endTick < totalTicks - 2) {
        return emptyFail("Fatal collision detected earlier in replay");
      }
      break;
    }
  }

  // Flag consistent sub-human reaction latency right at obstacle spawn ticks
  if (jumpTicks.length >= 15 && obstacleSpawnTicks.length >= 12) {
    let subHumanSpawnJumps = 0;
    let spawnPtr = 0;
    for (const jt of jumpTicks) {
      while (
        spawnPtr + 1 < obstacleSpawnTicks.length &&
        obstacleSpawnTicks[spawnPtr + 1] <= jt
      ) {
        spawnPtr += 1;
      }
      const delta = jt - obstacleSpawnTicks[spawnPtr];
      if (delta >= 0 && delta <= 2) {
        subHumanSpawnJumps += 1;
      }
    }
    if (subHumanSpawnJumps >= 6) {
      return emptyFail("Sub-human reaction timing detected");
    }
  }

  const distanceScore = Math.floor(state.distance / 14);
  const score = distanceScore + state.bonusScore;

  return {
    valid: true,
    score,
    distanceScore,
    coinsCollected: state.coinsCollected,
    jumps: state.jumps,
    obstaclesPassed: state.obstaclesPassed,
    gameOver: state.gameOver,
    endTick: state.endTick,
    obstacleSpawnCount: obstacleSpawnTicks.length,
  };
}
