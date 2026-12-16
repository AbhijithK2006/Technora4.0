"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import {
  BASE_SPEED,
  DESKTOP_DIMS,
  FIXED_DT,
  MASCOT_H,
  MASCOT_PX,
  MASCOT_W,
  MAX_INPUT_EVENTS,
  MOBILE_DIMS,
  PLAYER_X,
  createInitialSimState,
  getDimsForMode,
  mulberry32,
  stepSimTick,
  type SeededCoin,
  type SeededObstacle,
  type SimInputCode,
  type SimInputEvent,
  type ViewportMode,
} from "@/lib/gameSimulation";

type GameStatus = "idle" | "playing" | "gameover";

type Obstacle = SeededObstacle;
type Coin = SeededCoin;

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  size: number;
  color: string;
}

interface FloatingText {
  x: number;
  y: number;
  text: string;
  life: number;
}

interface Star {
  x: number;
  y: number;
  size: number;
  speed: number;
  color: string;
}

const PERSONAL_NAME_KEY = "technora_player_name";
const PERSONAL_HI_KEY = "technora_personal_hi_score";
const PERSONAL_KEY_STORAGE = "technora_player_key";
const PERSONAL_OWNER_TOKEN_KEY = "technora_player_owner_token";

interface HighScoreEntry {
  name: string;
  score: number;
}

// Exact 11x8 TECHNORA pixel mascot rects (x, y, w, h)
const MASCOT_BODY_RECTS: Array<[number, number, number, number]> = [
  [2, 0, 1, 1],
  [8, 0, 1, 1],
  [3, 1, 1, 1],
  [7, 1, 1, 1],
  [2, 2, 7, 1],
  [1, 3, 2, 1],
  [4, 3, 3, 1],
  [8, 3, 2, 1],
  [0, 4, 11, 1],
  [0, 5, 1, 1],
  [2, 5, 7, 1],
  [10, 5, 1, 1],
  [0, 6, 1, 1],
  [2, 6, 1, 1],
  [8, 6, 1, 1],
  [10, 6, 1, 1],
];

interface GameSessionData {
  token: string;
  sessionId: string;
  nonce: string;
  seed: number;
  viewportMode: ViewportMode;
  startedAt: number;
  personalHi?: number;
  reservedName?: string | null;
}

interface FinishedRunSnapshot {
  epoch: number;
  session: GameSessionData | null;
  sessionPromise: Promise<GameSessionData | null> | null;
  durationMs: number;
  totalTicks: number;
  inputLog: SimInputEvent[];
  score: number;
}

async function computeSha256Hex(input: string): Promise<string> {
  const bytes = new TextEncoder().encode(input);
  const digest = await window.crypto.subtle.digest("SHA-256", bytes);
  return Array.from(new Uint8Array(digest))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

export function TechnoraRunnerGame() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const ctxRef = useRef<CanvasRenderingContext2D | null>(null);
  const bgCacheRef = useRef<{
    canvas: HTMLCanvasElement;
    w: number;
    h: number;
    groundY: number;
    isDarkWorld: boolean;
  } | null>(null);
  const scoreTextRef = useRef<HTMLSpanElement | null>(null);
  const [status, setStatus] = useState<GameStatus>("idle");
  const [score, setScore] = useState(0);
  const [personalHi, setPersonalHi] = useState(0);
  const [muted, setMuted] = useState(false);
  const [leaderboard, setLeaderboard] = useState<HighScoreEntry[]>([]);
  const [playerName, setPlayerName] = useState("");
  const [hasSavedName, setHasSavedName] = useState(false);
  const [showBoard, setShowBoard] = useState(false);
  const [needsNameSave, setNeedsNameSave] = useState(false);
  const [finalRunScore, setFinalRunScore] = useState(0);
  const [savingScore, setSavingScore] = useState(false);
  const [saveError, setSaveError] = useState("");
  const [canRetrySave, setCanRetrySave] = useState(false);
  const [playerRank, setPlayerRank] = useState<number | null>(null);
  const [myBoardEntry, setMyBoardEntry] = useState<{
    name: string;
    score: number;
    rank: number;
  } | null>(null);
  const [dbConfigured, setDbConfigured] = useState(true);

  const statusRef = useRef<GameStatus>("idle");
  const mutedRef = useRef(false);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const dimsRef = useRef<{ w: number; h: number; groundY: number }>({
    ...DESKTOP_DIMS,
  });
  const leaderboardRef = useRef<HighScoreEntry[]>([]);
  const reservedNameRef = useRef("");
  const needsNameSaveRef = useRef(false);
  const runEpochRef = useRef(0);
  const sessionErrorRef = useRef("");
  const sessionRef = useRef<GameSessionData | null>(null);
  const sessionPromiseRef = useRef<Promise<GameSessionData | null> | null>(
    null
  );
  const lastFinishedRunRef = useRef<FinishedRunSnapshot | null>(null);
  const hasInteractedRef = useRef(false);
  const lastInputTrustedRef = useRef(true);

  const gameRef = useRef({
    sim: createInitialSimState("desktop"),
    viewportMode: "desktop" as ViewportMode,
    pendingJump: false,
    jumpBufferUntilMs: 0,
    prevPlayerY: DESKTOP_DIMS.groundY - MASCOT_H,
    desiredDuck: false,
    appliedDuck: false,
    lastJumpTrusted: true,
    lastDuckTrusted: true,
    duckStartTick: -1,
    accumulator: 0,
    inputLog: [] as SimInputEvent[],
    lastDisplayedScore: 0,
    playerY: DESKTOP_DIMS.groundY - MASCOT_H,
    playerVy: 0,
    isGrounded: true,
    isDucking: false,
    speed: BASE_SPEED,
    distance: 0,
    bonusScore: 0,
    coinsCollected: 0,
    jumps: 0,
    obstaclesPassed: 0,
    simulatedTimeMs: 0,
    activeElapsedMs: 0,
    hiddenAtMs: 0,
    lastCheckpointMs: 0,
    startedAtMs: 0,
    runDurationMs: 0,
    lastMilestone: 0,
    worldPhase: 0,
    worldBannerTimer: 0,
    runTimer: 0,
    runFrame: 0,
    groundOffset: 0,
    spawnTimer: 0.75,
    minDistBeforeNextSpawn: 0,
    distSinceLastSpawn: 0,
    waveIdx: 0,
    rng: null as (() => number) | null,
    obstacles: [] as Obstacle[],
    coins: [] as Coin[],
    particles: [] as Particle[],
    popups: [] as FloatingText[],
    stars: [] as Star[],
    hiScore: 0,
  });

  useEffect(() => {
    mutedRef.current = muted;
  }, [muted]);

  useEffect(() => {
    needsNameSaveRef.current = needsNameSave;
  }, [needsNameSave]);

  // Lock screen zoom & scroll on the game screen (blocks pinch-zoom, Ctrl+zoom, and active-play scroll)
  useEffect(() => {
    const preventPinch = (e: TouchEvent) => {
      if (e.touches.length > 1) {
        e.preventDefault();
      }
    };
    const preventGesture = (e: Event) => {
      e.preventDefault();
    };
    const preventWheelZoom = (e: WheelEvent) => {
      if (e.ctrlKey || e.metaKey) {
        e.preventDefault();
      }
    };
    const preventKeyZoom = (e: KeyboardEvent) => {
      if (
        (e.ctrlKey || e.metaKey) &&
        (e.key === "+" || e.key === "-" || e.key === "=" || e.key === "0")
      ) {
        e.preventDefault();
      }
    };

    document.addEventListener("touchmove", preventPinch, { passive: false });
    document.addEventListener("gesturestart", preventGesture, { passive: false });
    document.addEventListener("gesturechange", preventGesture, { passive: false });
    document.addEventListener("gestureend", preventGesture, { passive: false });
    window.addEventListener("wheel", preventWheelZoom, { passive: false });
    window.addEventListener("keydown", preventKeyZoom);

    return () => {
      document.removeEventListener("touchmove", preventPinch);
      document.removeEventListener("gesturestart", preventGesture);
      document.removeEventListener("gesturechange", preventGesture);
      document.removeEventListener("gestureend", preventGesture);
      window.removeEventListener("wheel", preventWheelZoom);
      window.removeEventListener("keydown", preventKeyZoom);
    };
  }, []);

  useEffect(() => {
    if (status !== "playing") return;
    const htmlEl = document.documentElement;
    const bodyEl = document.body;
    const prevHtmlOverflow = htmlEl.style.overflow;
    const prevBodyOverflow = bodyEl.style.overflow;
    const prevBodyTouchAction = bodyEl.style.touchAction;
    const prevOverscroll = bodyEl.style.overscrollBehavior;

    htmlEl.style.overflow = "hidden";
    bodyEl.style.overflow = "hidden";
    bodyEl.style.touchAction = "none";
    bodyEl.style.overscrollBehavior = "none";

    return () => {
      htmlEl.style.overflow = prevHtmlOverflow;
      bodyEl.style.overflow = prevBodyOverflow;
      bodyEl.style.touchAction = prevBodyTouchAction;
      bodyEl.style.overscrollBehavior = prevOverscroll;
    };
  }, [status]);

  useEffect(() => {
    window.dispatchEvent(
      new CustomEvent("technora-game-playing", { detail: status === "playing" })
    );
  }, [status]);

  // Sync responsive canvas dimensions for mobile vs desktop
  useEffect(() => {
    const syncDims = () => {
      // Lock simulation dimensions while a run is actively playing to prevent replay desync
      if (statusRef.current === "playing") return;
      const next = window.innerWidth < 640 ? MOBILE_DIMS : DESKTOP_DIMS;
      const prev = dimsRef.current;
      dimsRef.current = next;
      const canvas = canvasRef.current;
      if (canvas && (canvas.width !== next.w || canvas.height !== next.h)) {
        canvas.width = next.w;
        canvas.height = next.h;
      }
      if (gameRef.current.isGrounded || prev.groundY !== next.groundY) {
        gameRef.current.playerY = next.groundY - MASCOT_H;
        gameRef.current.sim.playerY = next.groundY - MASCOT_H;
      }
    };
    syncDims();
    window.addEventListener("resize", syncDims);
    return () => window.removeEventListener("resize", syncDims);
  }, []);

  const fetchGlobalBoard = useCallback(async () => {
    try {
      const q = reservedNameRef.current
        ? `?name=${encodeURIComponent(reservedNameRef.current)}`
        : "";
      let ownerToken = "";
      try {
        ownerToken =
          localStorage.getItem(PERSONAL_OWNER_TOKEN_KEY) ??
          localStorage.getItem(PERSONAL_KEY_STORAGE) ??
          "";
      } catch {
        ownerToken = "";
      }
      const res = await fetch(`/api/leaderboard${q}`, {
        cache: "no-store",
        headers: ownerToken
          ? { "X-Technora-Owner-Token": ownerToken }
          : undefined,
      });
      if (!res.ok) return;
      const data = (await res.json()) as {
        configured?: boolean;
        entries?: HighScoreEntry[];
        me?: { name: string; score: number; rank: number } | null;
      };
      if (data.configured === false) {
        setDbConfigured(false);
        return;
      }
      setDbConfigured(true);
      if (Array.isArray(data.entries)) {
        const entries = data.entries;
        leaderboardRef.current = entries;
        setLeaderboard(entries);
        const top = entries[0]?.score ?? 0;
        if (top > 0) {
          gameRef.current.hiScore = top;
        }
      }
      if (data.me) {
        setMyBoardEntry(data.me);
        setPlayerRank(data.me.rank);
        // Hydrate personalHi & reservedName from Neon when localStorage was cleared
        if (!reservedNameRef.current && data.me.name) {
          const clean = data.me.name.trim().toUpperCase();
          reservedNameRef.current = clean;
          setPlayerName(clean);
          setHasSavedName(true);
          try {
            localStorage.setItem(PERSONAL_NAME_KEY, clean);
          } catch {
            // ignore
          }
        }
        if (typeof data.me.score === "number") {
          const dbScore = Math.max(0, data.me.score);
          setPersonalHi(dbScore);
          try {
            localStorage.setItem(PERSONAL_HI_KEY, String(dbScore));
          } catch {
            // ignore
          }
        }
      } else if (
        reservedNameRef.current ||
        (Array.isArray(data.entries) && data.entries.length === 0)
      ) {
        // Database was reset or reservation removed: clear stale local cache
        reservedNameRef.current = "";
        setPlayerName("");
        setHasSavedName(false);
        setPersonalHi(0);
        setPlayerRank(null);
        setMyBoardEntry(null);
        try {
          localStorage.removeItem(PERSONAL_NAME_KEY);
          localStorage.removeItem(PERSONAL_HI_KEY);
          localStorage.removeItem(PERSONAL_KEY_STORAGE);
        } catch {
          // ignore storage errors
        }
      }
    } catch {
      // ignore network errors and keep cached/local board
    }
  }, []);

  // Fetch live Neon leaderboard & restore user's unique localStorage name + personal best
  useEffect(() => {
    const rafId = requestAnimationFrame(() => {
      try {
        const savedName = localStorage.getItem(PERSONAL_NAME_KEY);
        if (savedName && savedName.trim()) {
          const clean = savedName.trim().toUpperCase();
          reservedNameRef.current = clean;
          setPlayerName(clean);
          setHasSavedName(true);
        }
        const savedPersonalHi = localStorage.getItem(PERSONAL_HI_KEY);
        if (savedPersonalHi) {
          const parsed = parseInt(savedPersonalHi, 10);
          if (!Number.isNaN(parsed) && parsed > 0) {
            setPersonalHi(parsed);
          }
        }
      } catch {
        // ignore storage errors
      }
      void fetchGlobalBoard();
    });

    const initialStars: Star[] = [];
    for (let i = 0; i < 24; i++) {
      initialStars.push({
        x: Math.random() * DESKTOP_DIMS.w,
        y: 16 + Math.random() * (DESKTOP_DIMS.groundY - 56),
        size: i % 5 === 0 ? 4 : 2,
        speed: 18 + Math.random() * 32,
        color: i % 4 === 0 ? "#cbf838" : "#5c388f",
      });
    }
    gameRef.current.stars = initialStars;
    return () => cancelAnimationFrame(rafId);
  }, [fetchGlobalBoard]);

  const playTone = useCallback(
    (
      freq: number,
      duration: number,
      type: OscillatorType = "square",
      delay = 0
    ) => {
      if (mutedRef.current) return;
      try {
        const AudioCtx =
          window.AudioContext ||
          (window as unknown as { webkitAudioContext: typeof AudioContext })
            .webkitAudioContext;
        if (!AudioCtx) return;
        if (!audioCtxRef.current) {
          audioCtxRef.current = new AudioCtx();
        }
        const ctx = audioCtxRef.current;
        if (ctx.state === "suspended") {
          void ctx.resume();
        }
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = type;
        osc.frequency.setValueAtTime(freq, ctx.currentTime + delay);
        gain.gain.setValueAtTime(0.055, ctx.currentTime + delay);
        gain.gain.exponentialRampToValueAtTime(
          0.001,
          ctx.currentTime + delay + duration
        );
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(ctx.currentTime + delay);
        osc.stop(ctx.currentTime + delay + duration);
      } catch {
        // ignore audio errors
      }
    },
    []
  );

  const spawnParticles = (
    x: number,
    y: number,
    color: string,
    count: number,
    upwardBias = 0
  ) => {
    const g = gameRef.current;
    const MAX_PARTICLES = 64;
    for (let i = 0; i < count; i++) {
      if (g.particles.length >= MAX_PARTICLES) break;
      const angle = Math.random() * Math.PI * 2;
      const spd = 45 + Math.random() * 140;
      g.particles.push({
        x,
        y,
        vx: Math.cos(angle) * spd,
        vy: Math.sin(angle) * spd - upwardBias,
        life: 0.32 + Math.random() * 0.22,
        size: Math.random() < 0.5 ? 3 : 4,
        color,
      });
    }
  };

  const resetAndStart = useCallback(() => {
    const g = gameRef.current;
    const viewportMode: ViewportMode =
      window.innerWidth < 640 ? "mobile" : "desktop";
    const dims = getDimsForMode(viewportMode);
    dimsRef.current = dims;
    const canvas = canvasRef.current;
    if (canvas && (canvas.width !== dims.w || canvas.height !== dims.h)) {
      canvas.width = dims.w;
      canvas.height = dims.h;
    }

    g.viewportMode = viewportMode;
    g.sim = createInitialSimState(viewportMode);
    g.pendingJump = false;
    g.jumpBufferUntilMs = 0;
    g.prevPlayerY = dims.groundY - MASCOT_H;
    g.desiredDuck = false;
    g.appliedDuck = false;
    g.lastJumpTrusted = true;
    g.lastDuckTrusted = true;
    g.duckStartTick = -1;
    g.accumulator = 0;
    g.inputLog = [];
    g.lastDisplayedScore = 0;
    if (scoreTextRef.current) {
      scoreTextRef.current.textContent = "SCORE 00000";
    }
    g.playerY = dims.groundY - MASCOT_H;
    g.playerVy = 0;
    g.isGrounded = true;
    g.isDucking = false;
    g.speed = BASE_SPEED;
    g.distance = 0;
    g.bonusScore = 0;
    g.coinsCollected = 0;
    g.jumps = 0;
    g.obstaclesPassed = 0;
    g.simulatedTimeMs = 0;
    g.activeElapsedMs = 0;
    g.hiddenAtMs = 0;
    g.lastCheckpointMs = 0;
    g.startedAtMs = 0;
    g.runDurationMs = 0;
    g.lastMilestone = 0;
    g.worldPhase = 0;
    g.worldBannerTimer = 0;
    g.runTimer = 0;
    g.runFrame = 0;
    g.obstacles = [];
    g.coins = [];
    g.particles = [];
    g.popups = [];
    g.spawnTimer = 0.15;
    g.minDistBeforeNextSpawn = 0;
    g.distSinceLastSpawn = 0;
    g.waveIdx = 0;
    g.rng = null;
    statusRef.current = "playing";
    setStatus("playing");
    setScore(0);
    setShowBoard(false);
    setNeedsNameSave(false);
    setSaveError("");
    setCanRetrySave(false);
    setPlayerRank(null);
    playTone(520, 0.07, "square");

    // Request a fresh single-use signed game session + deterministic seed from the server.
    // Guarded by runEpochRef so a slow response from a previous run can never overwrite a new run.
    const myEpoch = (runEpochRef.current += 1);
    sessionErrorRef.current = "";
    sessionRef.current = null;
    lastFinishedRunRef.current = null;

    const startSessionWithRetry = async (): Promise<GameSessionData | null> => {
      for (let attempt = 0; attempt < 2; attempt++) {
        if (runEpochRef.current !== myEpoch) return null;
        try {
          const navWithWd = navigator as Navigator & { webdriver?: boolean };
          const res = await fetch("/api/game/start", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            cache: "no-store",
            body: JSON.stringify({
              viewportMode,
              clientSignals: {
                webdriver: Boolean(navWithWd.webdriver),
                hasInteracted: hasInteractedRef.current,
                isTrustedStart: lastInputTrustedRef.current,
              },
            }),
          });
          if (runEpochRef.current !== myEpoch) return null;
          if (!res.ok) {
            const errBody = (await res.json().catch(() => ({}))) as {
              error?: string;
            };
            if (res.status >= 500 && attempt === 0) {
              await new Promise((r) => setTimeout(r, 350));
              continue;
            }
            sessionErrorRef.current =
              errBody.error?.toUpperCase() || "COULD NOT START GAME SESSION";
            return null;
          }
          const data = (await res.json()) as GameSessionData;
          if (runEpochRef.current !== myEpoch) return null;
          if (
            data?.token &&
            data?.sessionId &&
            data?.nonce &&
            typeof data.seed === "number"
          ) {
            sessionRef.current = data;
            const serverMode: ViewportMode =
              data.viewportMode === "mobile" ? "mobile" : "desktop";
            g.viewportMode = serverMode;
            g.sim = createInitialSimState(serverMode);
            dimsRef.current = getDimsForMode(serverMode);
            g.startedAtMs = Date.now();
            g.rng = mulberry32(data.seed);
            if (data.reservedName && !reservedNameRef.current) {
              const clean = data.reservedName.trim().toUpperCase();
              reservedNameRef.current = clean;
              setPlayerName(clean);
              setHasSavedName(true);
              try {
                localStorage.setItem(PERSONAL_NAME_KEY, clean);
              } catch {
                // ignore
              }
            }
            if (typeof data.personalHi === "number" && data.personalHi > 0) {
              const dbHi = data.personalHi;
              setPersonalHi(dbHi);
              try {
                localStorage.setItem(PERSONAL_HI_KEY, String(dbHi));
              } catch {
                // ignore
              }
            }
            // Re-verify cached name against Neon in case the leaderboard was reset while tab stayed open
            if (reservedNameRef.current && !data.reservedName) {
              void fetchGlobalBoard();
            }
            return data;
          }
          sessionErrorRef.current = "INVALID SESSION RESPONSE";
          return null;
        } catch {
          if (runEpochRef.current !== myEpoch) return null;
          if (attempt === 0) {
            await new Promise((r) => setTimeout(r, 350));
            continue;
          }
          sessionErrorRef.current = "NETWORK ERROR STARTING SESSION";
          return null;
        }
      }
      return null;
    };

    sessionPromiseRef.current = startSessionWithRetry();
  }, [fetchGlobalBoard, playTone]);

  const submitScoreToNeon = useCallback(
    async (
      rawName: string,
      scoreToSave: number,
      openBoardOnSuccess: boolean,
      isNewReservation = false,
      snapshotArg?: FinishedRunSnapshot | null
    ) => {
      const cleanName =
        rawName
          .trim()
          .toUpperCase()
          .replace(/[^A-Z0-9 _-]/g, "")
          .slice(0, isNewReservation ? 12 : 14) || "PLAYER 01";

      const snap = snapshotArg ?? lastFinishedRunRef.current;
      const snapEpoch = snap?.epoch ?? runEpochRef.current;
      const isCurrentRun = () => runEpochRef.current === snapEpoch;

      if (isCurrentRun()) {
        setSavingScore(true);
        setSaveError("");
        setCanRetrySave(false);
      }

      try {
        let activeSession = snap?.session ?? null;
        if (!activeSession && snap?.sessionPromise) {
          activeSession = await snap.sessionPromise;
        }
        if (!activeSession && !snap) {
          activeSession = sessionRef.current;
          if (!activeSession && sessionPromiseRef.current) {
            activeSession = await sessionPromiseRef.current;
          }
        }

        if (!activeSession) {
          if (isCurrentRun()) {
            setSaveError(sessionErrorRef.current || "NO ACTIVE GAME SESSION");
          }
          return;
        }

        const activeSessionId = activeSession.sessionId;
        const durationMs = snap
          ? snap.durationMs
          : Math.max(0, Math.round(gameRef.current.runDurationMs));
        const totalTicks = snap
          ? snap.totalTicks
          : Math.max(0, Math.floor(gameRef.current.sim.tickIdx));
        const inputLog = snap
          ? snap.inputLog
          : gameRef.current.inputLog.slice(0, MAX_INPUT_EVENTS);

        let storedPlayerKey = "";
        try {
          storedPlayerKey =
            localStorage.getItem(PERSONAL_OWNER_TOKEN_KEY) ??
            localStorage.getItem(PERSONAL_KEY_STORAGE) ??
            "";
        } catch {
          storedPlayerKey = "";
        }

        const inputDigest = await computeSha256Hex(JSON.stringify(inputLog));
        const proof = await computeSha256Hex(
          `${activeSession.sessionId}:${activeSession.nonce}:${activeSession.seed}:${activeSession.viewportMode}:${totalTicks}:${inputDigest}:${scoreToSave}:${durationMs}`
        );

        const res = await fetch("/api/leaderboard", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            name: cleanName,
            score: scoreToSave,
            isNewReservation,
            ownerToken: storedPlayerKey,
            playerKey: storedPlayerKey,
            token: activeSession.token,
            totalTicks,
            inputLog,
            durationMs,
            proof,
          }),
        });

        if (!res.ok) {
          const errBody = (await res.json().catch(() => ({}))) as {
            error?: string;
          };
          const errMsg =
            errBody.error?.toUpperCase() || "COULD NOT SAVE TO NEON DB";
          // Only drop client session reference if server permanently consumed or rejected THIS exact session
          if (
            errMsg.includes("ALREADY CONSUMED") ||
            errMsg.includes("EXPIRED") ||
            errMsg.includes("NOT FOUND")
          ) {
            if (sessionRef.current?.sessionId === activeSessionId) {
              sessionRef.current = null;
              sessionPromiseRef.current = null;
            }
            if (lastFinishedRunRef.current?.epoch === snapEpoch) {
              lastFinishedRunRef.current = null;
            }
          }
          if (isCurrentRun()) {
            setSaveError(errMsg);
            setCanRetrySave(
              Boolean(lastFinishedRunRef.current) &&
                !errMsg.includes("ALREADY CONSUMED") &&
                !errMsg.includes("EXPIRED") &&
                !errMsg.includes("NOT FOUND")
            );
          }
          return;
        }

        // Only clear sessionRef if it still belongs to THIS finished session (never wipe a newer run!)
        if (sessionRef.current?.sessionId === activeSessionId) {
          sessionRef.current = null;
          sessionPromiseRef.current = null;
        }
        if (lastFinishedRunRef.current?.epoch === snapEpoch) {
          lastFinishedRunRef.current = null;
        }

        const data = (await res.json()) as {
          name?: string;
          ownerToken?: string;
          playerKey?: string;
          entries?: HighScoreEntry[];
          rank?: number;
          me?: { name: string; score: number; rank: number } | null;
        };

        const assignedName =
          typeof data.name === "string" && data.name.trim()
            ? data.name.trim().toUpperCase()
            : cleanName;

        setPlayerName(assignedName);
        reservedNameRef.current = assignedName;
        setHasSavedName(true);

        try {
          localStorage.setItem(PERSONAL_NAME_KEY, assignedName);
          const nextToken =
            typeof data.ownerToken === "string" && data.ownerToken
              ? data.ownerToken
              : typeof data.playerKey === "string" && data.playerKey
                ? data.playerKey
                : "";
          if (nextToken) {
            localStorage.setItem(PERSONAL_OWNER_TOKEN_KEY, nextToken);
            localStorage.setItem(PERSONAL_KEY_STORAGE, nextToken);
          }
          const nextPersonal =
            typeof data.me?.score === "number" ? data.me.score : scoreToSave;
          localStorage.setItem(PERSONAL_HI_KEY, String(nextPersonal));
          setPersonalHi(nextPersonal);
        } catch {
          // ignore storage errors
        }

        if (Array.isArray(data.entries)) {
          leaderboardRef.current = data.entries;
          setLeaderboard(data.entries);
          const best = data.entries[0]?.score ?? scoreToSave;
          gameRef.current.hiScore = best;
        }
        if (typeof data.rank === "number") {
          setPlayerRank(data.rank);
        }
        if (data.me) {
          setMyBoardEntry(data.me);
        }
        if (isCurrentRun()) {
          setNeedsNameSave(false);
          setCanRetrySave(false);
          if (openBoardOnSuccess) {
            setShowBoard(true);
          }
        }
      } catch {
        if (isCurrentRun()) {
          setSaveError("NETWORK ERROR SAVING SCORE");
          setCanRetrySave(Boolean(lastFinishedRunRef.current));
        }
      } finally {
        if (isCurrentRun()) {
          setSavingScore(false);
        }
      }
    },
    []
  );

  const saveScoreToBoard = useCallback(
    async (e?: React.FormEvent) => {
      if (e) e.preventDefault();
      if (savingScore) return;
      await submitScoreToNeon(playerName, finalRunScore, true, true);
    },
    [finalRunScore, playerName, savingScore, submitScoreToNeon]
  );

  const triggerJump = useCallback(
    (isTrusted = true) => {
      hasInteractedRef.current = true;
      lastInputTrustedRef.current = isTrusted;
      const current = statusRef.current;
      if (current === "idle" || current === "gameover") {
        if (current === "gameover" && needsNameSaveRef.current) {
          return;
        }
        resetAndStart();
        return;
      }
      const g = gameRef.current;
      g.lastJumpTrusted = isTrusted;
      if (g.rng) {
        if (g.sim.isGrounded) {
          g.pendingJump = true;
          g.jumpBufferUntilMs = 0;
        } else {
          // 110ms jump buffer so tapping just before landing triggers immediately
          g.jumpBufferUntilMs = performance.now() + 110;
        }
      }
    },
    [resetAndStart]
  );

  const setDucking = useCallback((duck: boolean, isTrusted = true) => {
    hasInteractedRef.current = true;
    if (statusRef.current !== "playing") return;
    gameRef.current.lastDuckTrusted = isTrusted;
    gameRef.current.desiredDuck = duck;
  }, []);

  // Keyboard & global one-touch controls
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const activeTag = document.activeElement?.tagName;
      if (activeTag === "INPUT" || activeTag === "TEXTAREA") return;
      if (e.code === "Space" || e.code === "ArrowUp" || e.code === "KeyW") {
        e.preventDefault();
        if (!e.repeat) {
          triggerJump(e.isTrusted);
        }
      } else if (e.code === "ArrowDown" || e.code === "KeyS") {
        e.preventDefault();
        setDucking(true, e.isTrusted);
      } else if (
        e.code === "KeyR" &&
        statusRef.current === "gameover" &&
        !needsNameSaveRef.current
      ) {
        e.preventDefault();
        hasInteractedRef.current = true;
        lastInputTrustedRef.current = e.isTrusted;
        resetAndStart();
      }
    };

    const onKeyUp = (e: KeyboardEvent) => {
      if (e.code === "ArrowDown" || e.code === "KeyS") {
        setDucking(false, e.isTrusted);
      }
    };

    const onPointerDown = (e: PointerEvent) => {
      if (statusRef.current !== "playing") return;
      if ((e.target as HTMLElement | null)?.closest("button, a, input")) return;
      triggerJump(e.isTrusted);
    };

    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("keyup", onKeyUp);
    window.addEventListener("pointerdown", onPointerDown, { passive: true });
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("keyup", onKeyUp);
      window.removeEventListener("pointerdown", onPointerDown);
    };
  }, [resetAndStart, setDucking, triggerJump]);

  // Main requestAnimationFrame loop
  useEffect(() => {
    let animId = 0;
    let lastTime = performance.now();

    const drawMascot = (
      ctx: CanvasRenderingContext2D,
      x: number,
      y: number,
      isDucking: boolean,
      runFrame: number,
      isDead: boolean
    ) => {
      ctx.save();
      const px = MASCOT_PX;
      const scaleY = isDucking ? 0.72 : 1;
      const drawY = isDucking ? y + MASCOT_H * (1 - scaleY) : y;

      ctx.translate(x, drawY);
      ctx.scale(1, scaleY);

      ctx.fillStyle = isDead ? "#cbf838" : "#ffffff";
      for (const [rx, ry, rw, rh] of MASCOT_BODY_RECTS) {
        ctx.fillRect(rx * px, ry * px, rw * px, rh * px);
      }

      if (runFrame === 0) {
        ctx.fillRect(3 * px, 7 * px, 2 * px, 1 * px);
        ctx.fillRect(6 * px, 7 * px, 2 * px, 1 * px);
      } else {
        ctx.fillRect(2 * px, 7 * px, 2 * px, 1 * px);
        ctx.fillRect(7 * px, 6.5 * px, 2 * px, 1 * px);
      }

      if (isDead) {
        ctx.fillStyle = "#17003a";
        ctx.fillRect(3 * px, 3 * px, 1 * px, 1 * px);
        ctx.fillRect(7 * px, 3 * px, 1 * px, 1 * px);
      }

      ctx.restore();
    };

    const drawObstacle = (
      ctx: CanvasRenderingContext2D,
      obs: Obstacle,
      isDarkWorld: boolean
    ) => {
      if (obs.kind === "pothole") {
        // Dark abyss pit breaking the ground line with clear high-contrast edges
        ctx.fillStyle = isDarkWorld ? "#000000" : "#080014";
        ctx.fillRect(obs.x, obs.y, obs.width, obs.height);
        // Hazard rims on left & right lip
        ctx.fillStyle = isDarkWorld ? "#ffffff" : "#ff3864";
        ctx.fillRect(obs.x, obs.y, 4, 6);
        ctx.fillRect(obs.x + obs.width - 4, obs.y, 4, 6);
        ctx.fillStyle = isDarkWorld ? "#ffffff" : "#cbf838";
        ctx.fillRect(obs.x, obs.y + 6, 2, obs.height - 6);
        ctx.fillRect(obs.x + obs.width - 2, obs.y + 6, 2, obs.height - 6);
      } else if (obs.kind === "ufo") {
        const hover = Math.sin((obs.animPhase ?? 0) * 1.4) * 2.5;
        const uy = Math.round(obs.y + hover);
        // Tractor beam shimmer
        ctx.fillStyle = isDarkWorld
          ? "rgba(255, 255, 255, 0.14)"
          : "rgba(203, 248, 56, 0.14)";
        ctx.fillRect(obs.x + 12, uy + 16, 20, 14);
        // Glass dome
        ctx.fillStyle = "#ffffff";
        ctx.fillRect(obs.x + 14, uy, 16, 6);
        ctx.fillStyle = isDarkWorld ? "#000000" : "#5c388f";
        ctx.fillRect(obs.x + 16, uy + 2, 12, 4);
        // Saucer hull
        ctx.fillStyle = isDarkWorld ? "#ffffff" : "#cbf838";
        ctx.fillRect(obs.x + 4, uy + 6, 36, 6);
        ctx.fillRect(obs.x, uy + 8, 44, 4);
        // Blinking hull lights
        const blink = Math.floor(obs.animPhase ?? 0) % 2 === 0;
        ctx.fillStyle = isDarkWorld
          ? blink
            ? "#000000"
            : "#ffffff"
          : blink
            ? "#ff3864"
            : "#17003a";
        ctx.fillRect(obs.x + 8, uy + 9, 4, 3);
        ctx.fillRect(obs.x + 20, uy + 9, 4, 3);
        ctx.fillRect(obs.x + 32, uy + 9, 4, 3);
        // Under-pod
        ctx.fillStyle = isDarkWorld ? "#ffffff" : "#5c388f";
        ctx.fillRect(obs.x + 14, uy + 12, 16, 4);
      } else if (obs.kind === "spike-single") {
        ctx.fillStyle = isDarkWorld ? "#ffffff" : "#cbf838";
        ctx.fillRect(obs.x + 8, obs.y, 6, obs.height);
        ctx.fillRect(obs.x + 2, obs.y + 10, 6, 14);
        ctx.fillRect(obs.x + 14, obs.y + 14, 6, 12);
        ctx.fillRect(obs.x + 4, obs.y + 22, 14, 4);
      } else if (obs.kind === "spike-double") {
        ctx.fillStyle = isDarkWorld ? "#ffffff" : "#cbf838";
        ctx.fillRect(obs.x + 6, obs.y + 4, 6, obs.height - 4);
        ctx.fillRect(obs.x, obs.y + 14, 6, 12);
        ctx.fillRect(obs.x + 12, obs.y + 16, 6, 10);

        ctx.fillRect(obs.x + 26, obs.y, 6, obs.height);
        ctx.fillRect(obs.x + 20, obs.y + 10, 6, 14);
        ctx.fillRect(obs.x + 32, obs.y + 12, 6, 12);
      } else if (obs.kind === "server") {
        ctx.fillStyle = isDarkWorld ? "#000000" : "#3c206a";
        ctx.fillRect(obs.x, obs.y, obs.width, obs.height);
        ctx.strokeStyle = isDarkWorld ? "#ffffff" : "#cbf838";
        ctx.lineWidth = 2;
        ctx.strokeRect(obs.x + 1, obs.y + 1, obs.width - 2, obs.height - 2);
        ctx.fillStyle = isDarkWorld ? "#ffffff" : "#cbf838";
        ctx.fillRect(obs.x + 6, obs.y + 8, 16, 4);
        ctx.fillRect(obs.x + 6, obs.y + 18, 16, 4);
        ctx.fillStyle = "#ffffff";
        ctx.fillRect(obs.x + 6, obs.y + 28, 6, 4);
      } else if (obs.kind === "building") {
        const targetH = obs.targetHeight ?? obs.height;
        const isRising = obs.height < targetH - 0.5;
        const baseGroundY = obs.y + obs.height;

        // Building body
        ctx.fillStyle = isDarkWorld ? "#000000" : "#2d1458";
        ctx.fillRect(obs.x, obs.y, obs.width, obs.height);

        // Building outline
        ctx.strokeStyle = isDarkWorld ? "#ffffff" : "#cbf838";
        ctx.lineWidth = 2;
        ctx.strokeRect(obs.x + 1, obs.y + 1, obs.width - 2, obs.height);

        // Rooftop parapet / antenna spire
        ctx.fillStyle = isDarkWorld ? "#ffffff" : "#cbf838";
        ctx.fillRect(obs.x + 4, obs.y - 3, obs.width - 8, 3);
        ctx.fillRect(obs.x + obs.width / 2 - 1, obs.y - 9, 2, 6);

        // Pixel windows emerging from the ground as it rises (no clip mask overhead)
        const cols = obs.width >= 36 ? 3 : 2;
        const gapX = Math.floor((obs.width - 10 - cols * 4) / Math.max(1, cols - 1));
        for (let wy = obs.y + 7; wy + 5 <= baseGroundY - 2; wy += 10) {
          for (let c = 0; c < cols; c++) {
            const wx = obs.x + 5 + c * (4 + gapX);
            const lit = (Math.floor((wy - obs.y) / 10) + c) % 3 !== 0;
            ctx.fillStyle = lit
              ? isDarkWorld
                ? "#ffffff"
                : "#cbf838"
              : isDarkWorld
              ? "rgba(255, 255, 255, 0.25)"
              : "#5c388f";
            ctx.fillRect(wx, wy, 4, 5);
          }
        }

        // Ground-rise highlight while emerging
        if (isRising) {
          ctx.fillStyle = isDarkWorld ? "#ffffff" : "#cbf838";
          ctx.fillRect(obs.x - 3, baseGroundY - 2, obs.width + 6, 2);
        }
      } else if (obs.kind === "drone") {
        ctx.fillStyle = "#ffffff";
        ctx.fillRect(obs.x + 6, obs.y + 6, 22, 8);
        ctx.fillStyle = isDarkWorld ? "#ffffff" : "#cbf838";
        ctx.fillRect(obs.x + 2, obs.y + 8, 4, 4);
        ctx.fillRect(obs.x + 28, obs.y + 8, 4, 4);
        const wingUp = Math.floor(obs.animPhase ?? 0) % 2 === 0;
        ctx.fillStyle = isDarkWorld ? "#ffffff" : "#5c388f";
        if (wingUp) {
          ctx.fillRect(obs.x + 10, obs.y, 14, 6);
        } else {
          ctx.fillRect(obs.x + 10, obs.y + 14, 14, 6);
        }
      }
    };

    const drawCoin = (
      ctx: CanvasRenderingContext2D,
      coin: Coin,
      isDarkWorld: boolean
    ) => {
      const spin = Math.abs(Math.cos(coin.phase));
      const bob = Math.sin(coin.phase * 1.3) * 2.5;
      const w = Math.max(4, Math.round(12 * spin));
      const h = 14;
      const cx = Math.round(coin.x - w / 2);
      const cy = Math.round(coin.y - h / 2 + bob);

      // Outer glow
      ctx.fillStyle = isDarkWorld
        ? "rgba(255, 255, 255, 0.25)"
        : "rgba(203, 248, 56, 0.25)";
      ctx.fillRect(cx - 2, cy - 2, w + 4, h + 4);

      // Coin body
      ctx.fillStyle = isDarkWorld ? "#ffffff" : "#cbf838";
      ctx.fillRect(cx, cy, w, h);

      // Shine center
      if (w >= 6) {
        ctx.fillStyle = isDarkWorld ? "#000000" : "#ffffff";
        ctx.fillRect(Math.round(coin.x - 1), cy + 3, 2, h - 6);
      }
    };

    const triggerPlayerHit = (finalScore: number, forcedDurationMs?: number) => {
      const g = gameRef.current;
      spawnParticles(
        PLAYER_X + MASCOT_W / 2,
        g.playerY + MASCOT_H / 2,
        "#ff3864",
        14,
        40
      );
      statusRef.current = "gameover";
      setStatus("gameover");
      playTone(220, 0.12, "sawtooth", 0);
      playTone(150, 0.22, "sawtooth", 0.1);

      g.runDurationMs =
        forcedDurationMs !== undefined
          ? Math.max(0, forcedDurationMs)
          : g.startedAtMs > 0
            ? Math.max(0, Date.now() - g.startedAtMs)
            : 0;
      setFinalRunScore(finalScore);
      setScore(finalScore);
      if (scoreTextRef.current) {
        scoreTextRef.current.textContent = `SCORE ${String(finalScore).padStart(5, "0")}`;
      }

      if (finalScore > g.hiScore) {
        g.hiScore = finalScore;
      }

      try {
        const prevPersonal = parseInt(
          localStorage.getItem(PERSONAL_HI_KEY) ?? "0",
          10
        );
        const nextPersonal = Math.max(
          Number.isNaN(prevPersonal) ? 0 : prevPersonal,
          finalScore
        );
        localStorage.setItem(PERSONAL_HI_KEY, String(nextPersonal));
        setPersonalHi(nextPersonal);
      } catch {
        // ignore storage errors
      }

      if (finalScore > 0) {
        const snapshot: FinishedRunSnapshot = {
          epoch: runEpochRef.current,
          session: sessionRef.current,
          sessionPromise: sessionPromiseRef.current,
          durationMs: Math.max(0, Math.round(g.runDurationMs)),
          totalTicks: Math.max(0, Math.floor(g.sim.tickIdx)),
          inputLog: g.inputLog.slice(0, MAX_INPUT_EVENTS),
          score: finalScore,
        };
        lastFinishedRunRef.current = snapshot;
        if (reservedNameRef.current) {
          setNeedsNameSave(false);
          void submitScoreToNeon(
            reservedNameRef.current,
            finalScore,
            false,
            false,
            snapshot
          );
        } else {
          setNeedsNameSave(true);
        }
      } else {
        lastFinishedRunRef.current = null;
        setNeedsNameSave(false);
      }
    };

    const getCachedBg = (
      cw: number,
      ch: number,
      groundY: number,
      isDarkWorld: boolean
    ) => {
      const existing = bgCacheRef.current;
      if (
        existing &&
        existing.w === cw &&
        existing.h === ch &&
        existing.groundY === groundY &&
        existing.isDarkWorld === isDarkWorld
      ) {
        return existing.canvas;
      }
      const off = document.createElement("canvas");
      off.width = cw;
      off.height = ch;
      const octx = off.getContext("2d", { alpha: false });
      if (octx) {
        octx.fillStyle = isDarkWorld ? "#000000" : "#17003a";
        octx.fillRect(0, 0, cw, ch);
        octx.strokeStyle = isDarkWorld
          ? "rgba(255, 255, 255, 0.1)"
          : "rgba(92, 56, 143, 0.24)";
        octx.lineWidth = 1;
        octx.beginPath();
        for (let gx = 0; gx < cw; gx += 32) {
          octx.moveTo(gx, 0);
          octx.lineTo(gx, groundY);
        }
        for (let gy = 0; gy < groundY; gy += 32) {
          octx.moveTo(0, gy);
          octx.lineTo(cw, gy);
        }
        octx.stroke();
      }
      bgCacheRef.current = { canvas: off, w: cw, h: ch, groundY, isDarkWorld };
      return off;
    };

    const tick = (now: number) => {
      const dt = Math.min(Math.max((now - lastTime) / 1000, 0), 0.05);
      lastTime = now;

      if (document.hidden) {
        animId = requestAnimationFrame(tick);
        return;
      }

      const canvas = canvasRef.current;
      if (!canvas) {
        animId = requestAnimationFrame(tick);
        return;
      }
      if (!ctxRef.current || ctxRef.current.canvas !== canvas) {
        const created = canvas.getContext("2d", { alpha: false });
        if (!created) {
          animId = requestAnimationFrame(tick);
          return;
        }
        created.imageSmoothingEnabled = false;
        ctxRef.current = created;
      }
      const ctx = ctxRef.current;

      const g = gameRef.current;
      const { w: cw, h: ch, groundY } = dimsRef.current;
      const isPlaying = statusRef.current === "playing";

      // Update particles (O(1) swap-and-pop removal) & floating popups
      for (let i = g.particles.length - 1; i >= 0; i--) {
        const p = g.particles[i];
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.life -= dt;
        if (p.life <= 0) {
          const last = g.particles.length - 1;
          if (i !== last) g.particles[i] = g.particles[last];
          g.particles.pop();
        }
      }
      for (let i = g.popups.length - 1; i >= 0; i--) {
        const pop = g.popups[i];
        pop.y -= 28 * dt;
        pop.life -= dt;
        if (pop.life <= 0) {
          const last = g.popups.length - 1;
          if (i !== last) g.popups[i] = g.popups[last];
          g.popups.pop();
        }
      }

      let didHit = false;
      if (isPlaying) {
        if (g.rng === null) {
          // Keep ground & stars gliding smoothly while server session seed arrives
          g.groundOffset = (g.groundOffset + BASE_SPEED * dt) % 32;
          g.runTimer += dt;
          if (g.runTimer >= 0.09) {
            g.runTimer = 0;
            g.runFrame = g.runFrame === 0 ? 1 : 0;
          }
          for (const s of g.stars) {
            s.x -= s.speed * dt;
            if (s.x < -6) {
              s.x = cw + 6;
              s.y = 16 + Math.random() * (groundY - 56);
            }
          }
        } else {
          // Cross-check simulated time against wall-clock time to block rAF/performance.now speed hacks
          const wallElapsedMs = Math.max(0, Date.now() - g.startedAtMs);
          if (g.simulatedTimeMs <= wallElapsedMs + 1500) {
            g.accumulator = Math.min(g.accumulator + dt, FIXED_DT * 4);

            while (g.accumulator >= FIXED_DT && !g.sim.gameOver) {
              g.prevPlayerY = g.sim.playerY;
              g.accumulator -= FIXED_DT;
              g.simulatedTimeMs += FIXED_DT * 1000;
              g.activeElapsedMs += FIXED_DT * 1000;

              const tickInputs: SimInputCode[] = [];
              const bufferedJumpReady =
                g.sim.isGrounded &&
                g.jumpBufferUntilMs > 0 &&
                now <= g.jumpBufferUntilMs;
              if (g.pendingJump || bufferedJumpReady) {
                g.pendingJump = false;
                if (g.sim.isGrounded && g.inputLog.length < MAX_INPUT_EVENTS) {
                  g.jumpBufferUntilMs = 0;
                  tickInputs.push(1);
                  g.inputLog.push([
                    g.sim.tickIdx,
                    1,
                    { isTrusted: g.lastJumpTrusted },
                  ]);
                }
              }
              if (
                g.desiredDuck !== g.appliedDuck &&
                g.inputLog.length < MAX_INPUT_EVENTS
              ) {
                const code: SimInputCode = g.desiredDuck ? 2 : 3;
                tickInputs.push(code);
                if (code === 2) {
                  g.duckStartTick = g.sim.tickIdx;
                  g.inputLog.push([
                    g.sim.tickIdx,
                    2,
                    { isTrusted: g.lastDuckTrusted },
                  ]);
                } else {
                  const heldTicks =
                    g.duckStartTick >= 0
                      ? Math.max(1, g.sim.tickIdx - g.duckStartTick)
                      : 1;
                  g.inputLog.push([
                    g.sim.tickIdx,
                    3,
                    {
                      isTrusted: g.lastDuckTrusted,
                      durationTicks: heldTicks,
                    },
                  ]);
                  g.duckStartTick = -1;
                }
                g.appliedDuck = g.desiredDuck;
              }

              const stepRes = stepSimTick(g.sim, g.rng, tickInputs);
              if (stepRes.jumped) {
                g.appliedDuck = g.sim.isDucking;
                spawnParticles(
                  PLAYER_X + MASCOT_W * 0.4,
                  groundY - 2,
                  "#5c388f",
                  5,
                  35
                );
                playTone(580, 0.08, "square");
              }
              if (stepRes.milestone) {
                playTone(784, 0.07, "square", 0);
                playTone(1046, 0.12, "square", 0.08);
              }
              if (stepRes.worldChanged !== null) {
                spawnParticles(
                  cw * 0.5,
                  groundY * 0.45,
                  stepRes.worldChanged === 1 ? "#ffffff" : "#cbf838",
                  18,
                  20
                );
                playTone(523, 0.07, "square", 0);
                playTone(659, 0.07, "square", 0.07);
                playTone(1046, 0.14, "square", 0.14);
              }
              for (const c of stepRes.collectedCoins) {
                spawnParticles(c.x, c.y, "#cbf838", 8, 25);
                g.popups.push({
                  x: c.x,
                  y: c.y - 8,
                  text: "+25",
                  life: 0.65,
                });
                playTone(987, 0.06, "square", 0);
                playTone(1318, 0.09, "square", 0.05);
              }
              for (const so of stepRes.shiftedObstacles) {
                spawnParticles(
                  so.x,
                  so.y,
                  so.isDarkWorld ? "#ffffff" : "#cbf838",
                  5,
                  25
                );
              }
              if (stepRes.hit) {
                didHit = true;
                break;
              }
            }

            // Mirror authoritative sim state onto render ref
            g.playerY = g.sim.playerY;
            g.playerVy = g.sim.playerVy;
            g.isGrounded = g.sim.isGrounded;
            g.isDucking = g.sim.isDucking;
            g.speed = g.sim.speed;
            g.distance = g.sim.distance;
            g.bonusScore = g.sim.bonusScore;
            g.coinsCollected = g.sim.coinsCollected;
            g.jumps = g.sim.jumps;
            g.obstaclesPassed = g.sim.obstaclesPassed;
            g.worldPhase = g.sim.worldPhase;
            g.worldBannerTimer = g.sim.worldBannerTimer;
            g.runFrame = g.sim.runFrame;
            g.groundOffset = g.sim.groundOffset;
            g.obstacles = g.sim.obstacles;
            g.coins = g.sim.coins;

            // Update DOM score directly to avoid ~56 React re-renders/sec during play
            const currentScore =
              Math.floor(g.sim.distance / 14) + g.sim.bonusScore;
            if (currentScore !== g.lastDisplayedScore) {
              g.lastDisplayedScore = currentScore;
              if (scoreTextRef.current) {
                scoreTextRef.current.textContent = `SCORE ${String(currentScore).padStart(5, "0")}`;
              }
            }

            const starMult = g.sim.worldPhase === 1 ? 2.4 : 1;
            for (const s of g.stars) {
              s.x -= s.speed * starMult * dt;
              if (s.x < -6) {
                s.x = cw + 6;
                s.y = 16 + Math.random() * (groundY - 56);
              }
            }

            // Periodic in-run checkpoint heartbeat every 8 seconds of simulated time
            const simElapsedMs = g.sim.tickIdx * FIXED_DT * 1000;
            if (
              !didHit &&
              sessionRef.current?.token &&
              simElapsedMs - g.lastCheckpointMs >= 8000
            ) {
              g.lastCheckpointMs = simElapsedMs;
              const ckptToken = sessionRef.current.token;
              const ckptTick = g.sim.tickIdx;
              const ckptDist = Math.floor(g.sim.distance / 14);
              const ckptCoins = g.sim.coinsCollected;
              const ckptJumps = g.sim.jumps;
              void fetch("/api/game/checkpoint", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                  token: ckptToken,
                  tick: ckptTick,
                  distanceScore: ckptDist,
                  coinsCollected: ckptCoins,
                  jumps: ckptJumps,
                }),
              }).catch(() => {
                // Best-effort heartbeat; retries on next 8s window if transient
              });
            }

            if (didHit) {
              triggerPlayerHit(currentScore);
            }
          }
        }
      }

      // --- RENDER (with sub-tick interpolation for silky 90Hz/120Hz/144Hz motion) ---
      const isDarkWorld = g.worldPhase === 1;
      const alpha =
        isPlaying && g.rng !== null && !didHit
          ? Math.min(1, g.accumulator / FIXED_DT)
          : 1;
      const renderShiftX =
        isPlaying && g.rng !== null && !didHit
          ? -g.sim.speed * g.accumulator
          : 0;
      const renderPlayerY =
        isPlaying && g.rng !== null && !didHit
          ? g.prevPlayerY + (g.sim.playerY - g.prevPlayerY) * alpha
          : g.playerY;
      const renderGroundOffset =
        isPlaying && g.rng !== null && !didHit
          ? (g.groundOffset + g.sim.speed * g.accumulator) % 32
          : g.groundOffset;

      ctx.drawImage(getCachedBg(cw, ch, groundY, isDarkWorld), 0, 0);

      for (const s of g.stars) {
        ctx.fillStyle = isDarkWorld ? "rgba(255, 255, 255, 0.7)" : s.color;
        ctx.fillRect(s.x, s.y, s.size, s.size);
      }

      // Ground line
      ctx.fillStyle = isDarkWorld ? "#ffffff" : "#cbf838";
      ctx.fillRect(0, groundY, cw, 2);

      // Ground pebbles (continuous sub-pixel glide locked to obstacles)
      ctx.fillStyle = isDarkWorld ? "rgba(255, 255, 255, 0.55)" : "#5c388f";
      const startDx = -renderGroundOffset;
      for (let dx = startDx; dx < cw; dx += 32) {
        ctx.fillRect(dx, groundY + 8, 10, 2);
        ctx.fillRect(dx + 18, groundY + 14, 6, 2);
      }

      if (g.worldBannerTimer > 0) {
        const worldNum =
          Math.floor((Math.floor(g.distance / 14) + g.bonusScore) / 10000) + 1;
        ctx.globalAlpha = Math.min(1, g.worldBannerTimer);
        ctx.font = "bold 12px monospace";
        ctx.textAlign = "center";
        ctx.fillStyle = isDarkWorld ? "#ffffff" : "#cbf838";
        ctx.fillText(
          `WORLD ${String(worldNum).padStart(2, "0")} // ${isDarkWorld ? "DARK MODE" : "NEON MODE"}`,
          Math.round(cw / 2),
          26
        );
        ctx.textAlign = "start";
        ctx.globalAlpha = 1;
      }

      // Draw potholes, obstacles, and coins with smooth sub-tick horizontal glide
      ctx.save();
      if (renderShiftX !== 0) {
        ctx.translate(renderShiftX, 0);
      }
      for (const obs of g.obstacles) {
        drawObstacle(ctx, obs, isDarkWorld);
      }
      for (const coin of g.coins) {
        drawCoin(ctx, coin, isDarkWorld);
      }
      ctx.restore();

      drawMascot(
        ctx,
        PLAYER_X,
        renderPlayerY,
        g.isDucking && g.isGrounded,
        isPlaying ? g.runFrame : 0,
        statusRef.current === "gameover"
      );

      // Particles & +25 coin popups
      for (const p of g.particles) {
        ctx.fillStyle = p.color;
        ctx.globalAlpha = Math.max(0, p.life * 2);
        ctx.fillRect(Math.round(p.x), Math.round(p.y), p.size, p.size);
      }
      if (g.popups.length > 0) {
        ctx.font = "bold 11px monospace";
        ctx.fillStyle = "#cbf838";
        for (const pop of g.popups) {
          ctx.globalAlpha = Math.max(0, pop.life * 1.5);
          ctx.fillText(pop.text, Math.round(pop.x - 10), Math.round(pop.y));
        }
      }
      ctx.globalAlpha = 1;

      animId = requestAnimationFrame(tick);
    };

    const onVisibilityOrBlur = () => {
      const g = gameRef.current;
      if (statusRef.current !== "playing") return;
      if (document.hidden) {
        g.hiddenAtMs = Date.now();
        g.desiredDuck = false;
      } else {
        lastTime = performance.now();
        if (g.hiddenAtMs > 0 && Date.now() - g.hiddenAtMs > 2000) {
          triggerPlayerHit(
            Math.floor(g.sim.distance / 14) + g.sim.bonusScore,
            Math.round(g.sim.tickIdx * FIXED_DT * 1000)
          );
        }
        g.hiddenAtMs = 0;
      }
    };

    const onWindowBlur = () => {
      const g = gameRef.current;
      if (statusRef.current === "playing" && g.hiddenAtMs === 0) {
        g.hiddenAtMs = Date.now();
        g.desiredDuck = false;
      }
    };

    const onWindowFocus = () => {
      const g = gameRef.current;
      if (statusRef.current !== "playing") return;
      lastTime = performance.now();
      if (g.hiddenAtMs > 0 && Date.now() - g.hiddenAtMs > 2000) {
        triggerPlayerHit(
          Math.floor(g.sim.distance / 14) + g.sim.bonusScore,
          Math.round(g.sim.tickIdx * FIXED_DT * 1000)
        );
      }
      g.hiddenAtMs = 0;
    };

    document.addEventListener("visibilitychange", onVisibilityOrBlur);
    window.addEventListener("blur", onWindowBlur);
    window.addEventListener("focus", onWindowFocus);

    animId = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(animId);
      document.removeEventListener("visibilitychange", onVisibilityOrBlur);
      window.removeEventListener("blur", onWindowBlur);
      window.removeEventListener("focus", onWindowFocus);
    };
  }, [playTone, submitScoreToNeon]);

  const paddedScore = String(score).padStart(5, "0");
  const paddedPersonalHi = String(personalHi).padStart(5, "0");

  return (
    <div className="w-full max-w-4xl mx-auto">
      <div className="relative bg-[#17003a] border-2 border-[#cbf838] shadow-lime p-2.5 sm:p-3.5">
        {/* Top Arcade HUD: Left = Current Score, Right = User's Personal High Score */}
        <div className="flex items-center justify-between gap-2 pb-2 mb-2 border-b border-[#5c388f]/60 text-[10px] sm:text-xs">
          <div className="flex items-center gap-1.5 sm:gap-2 min-w-0">
            <span className="inline-block w-2 h-2 bg-[#cbf838] animate-pulse shrink-0" />
            <span
              ref={scoreTextRef}
              className="text-[#cbf838] text-[11px] sm:text-sm tracking-wider uppercase truncate"
              style={{ fontFamily: "var(--font-pixel)" }}
            >
              SCORE {paddedScore}
            </span>
          </div>

          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            <div
              className="flex items-center gap-1 text-[10px] sm:text-xs tracking-wider truncate max-w-[140px] sm:max-w-none"
              style={{ fontFamily: "var(--font-pixel)" }}
            >
              <span className="text-[#ffffff]/60">HI</span>
              {hasSavedName && playerName && (
                <span className="text-[#cbf838] truncate">{playerName}</span>
              )}
              <span className="text-[#ffffff]">{paddedPersonalHi}</span>
            </div>

            <button
              type="button"
              onClick={() => {
                setShowBoard((prev) => {
                  const next = !prev;
                  if (next) void fetchGlobalBoard();
                  return next;
                });
              }}
              disabled={status === "playing"}
              className={`px-1.5 sm:px-2 py-0.5 sm:py-1 border text-[9px] sm:text-[10px] uppercase tracking-wider transition-colors cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed ${
                showBoard
                  ? "border-[#cbf838] bg-[#cbf838] text-[#17003a] font-bold"
                  : "border-[#5c388f] text-[#ffffff]/80 hover:border-[#cbf838] hover:text-[#cbf838]"
              }`}
              style={{ fontFamily: "var(--font-pixel)" }}
            >
              {showBoard ? "GAME" : "BOARD"}
            </button>

            <button
              type="button"
              onClick={() => setMuted((prev) => !prev)}
              className="px-1.5 sm:px-2 py-0.5 sm:py-1 border border-[#5c388f] text-[9px] sm:text-[10px] uppercase tracking-wider text-[#ffffff]/80 hover:border-[#cbf838] hover:text-[#cbf838] transition-colors cursor-pointer"
              style={{ fontFamily: "var(--font-pixel)" }}
              aria-label={muted ? "Unmute sound effects" : "Mute sound effects"}
            >
              {muted ? "SFX: OFF" : "SFX: ON"}
            </button>
          </div>
        </div>

        {/* Game Canvas */}
        <div
          className={`relative w-full overflow-hidden border border-[#5c388f]/50 bg-[#17003a] select-none cursor-pointer ${
            status === "playing" ? "touch-none" : "touch-manipulation"
          }`}
          onPointerDown={(e) => {
            if (statusRef.current !== "idle") return;
            if (showBoard) return;
            if ((e.target as HTMLElement).closest("button, input, form")) return;
            triggerJump();
          }}
        >
          <canvas
            ref={canvasRef}
            width={DESKTOP_DIMS.w}
            height={DESKTOP_DIMS.h}
            className="w-full h-auto max-h-[35dvh] sm:max-h-[28dvh] object-contain block"
            style={{
              imageRendering: "pixelated",
              transform: "translateZ(0)",
              willChange: "transform",
            }}
          />

          {/* High Score Board Overlay */}
          {showBoard && status !== "playing" && (
            <div className="absolute inset-0 flex flex-col items-center justify-center bg-[#17003a]/95 px-3 py-1.5 sm:px-4 sm:py-2 text-center">
              <div className="w-full max-w-sm h-full flex flex-col justify-between gap-1 min-h-0">
                <div className="shrink-0 flex items-center justify-between border-b border-[#5c388f] pb-1">
                  <span
                    className="text-[#cbf838] text-[10px] sm:text-xs tracking-widest uppercase"
                    style={{ fontFamily: "var(--font-pixel)" }}
                  >
                    GLOBAL HIGH SCORES
                    {playerRank ? ` • YOU #${playerRank}` : ""}
                  </span>
                  <button
                    type="button"
                    onClick={() => setShowBoard(false)}
                    className="text-[9px] sm:text-[10px] text-[#ffffff]/70 hover:text-[#cbf838] uppercase cursor-pointer"
                  >
                    [CLOSE]
                  </button>
                </div>

                {!dbConfigured && (
                  <p className="shrink-0 text-[9px] text-[#ff3864] font-mono">
                    DATABASE_URL NOT CONFIGURED
                  </p>
                )}

                {leaderboard.length === 0 ? (
                  <p className="flex-1 flex items-center justify-center text-[10px] sm:text-xs text-[#ffffff]/70">
                    NO SCORES RESERVED YET. PLAY TO CLAIM #1!
                  </p>
                ) : (
                  <div className="technora-scrollbar flex-1 min-h-0 overflow-y-auto space-y-0.5 text-[10px] sm:text-xs font-mono pr-1.5">
                    {leaderboard.slice(0, 15).map((entry, idx) => {
                      const isSelf = entry.name === playerName;
                      return (
                        <div
                          key={`${entry.name}-${idx}`}
                          className={`flex items-center justify-between px-2 py-0.5 ${
                            idx === 0
                              ? "bg-[#cbf838]/20 text-[#cbf838] font-bold"
                              : isSelf
                                ? "bg-[#5c388f]/50 text-[#ffffff] font-bold border border-[#cbf838]/50"
                                : "text-[#ffffff]/85"
                          }`}
                        >
                          <span className="truncate">
                            #{idx + 1} {entry.name}
                          </span>
                          <span>{String(entry.score).padStart(5, "0")}</span>
                        </div>
                      );
                    })}
                  </div>
                )}

                <div className="shrink-0 flex items-center justify-between gap-2 pt-0.5">
                  {myBoardEntry ? (
                    <div className="flex-1 min-w-0 flex items-center justify-between px-2 py-1 bg-[#3c206a] border border-[#cbf838] text-[#cbf838] text-[9px] sm:text-xs font-mono font-bold">
                      <span className="truncate">
                        YOU #{myBoardEntry.rank} {myBoardEntry.name}
                      </span>
                      <span className="ml-2 shrink-0">
                        {String(myBoardEntry.score).padStart(5, "0")}
                      </span>
                    </div>
                  ) : (
                    <div />
                  )}

                  <button
                    type="button"
                    onClick={resetAndStart}
                    className="shrink-0 px-3 py-1 bg-[#cbf838] text-[#17003a] text-[10px] sm:text-xs font-bold uppercase tracking-wider hover:bg-[#ffffff] transition-colors cursor-pointer"
                    style={{ fontFamily: "var(--font-pixel)" }}
                  >
                    ▶ PLAY NOW
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Idle Overlay */}
          {status === "idle" && !showBoard && (
            <div className="absolute inset-0 flex flex-col items-center justify-center bg-[#17003a]/55 px-3 text-center">
              <p
                className="text-[#cbf838] text-[10px] sm:text-sm tracking-widest uppercase mb-1 sm:mb-2"
                style={{ fontFamily: "var(--font-pixel)" }}
              >
                READY PLAYER 01
              </p>
              <button
                type="button"
                onClick={(e) => triggerJump(e.isTrusted)}
                className="px-3.5 py-1.5 sm:px-5 sm:py-2.5 bg-[#cbf838] text-[#17003a] text-[11px] sm:text-sm font-bold uppercase tracking-wider hover:bg-[#ffffff] transition-colors cursor-pointer"
                style={{ fontFamily: "var(--font-pixel)" }}
              >
                <span className="sm:hidden">▶ TAP TO PLAY</span>
                <span className="hidden sm:inline">
                  ▶ PRESS SPACE OR TAP TO PLAY
                </span>
              </button>
            </div>
          )}

          {/* Game Over Overlay: Two-Table Layout (Left: Game Over & Score, Right: Global Scoreboard) */}
          {status === "gameover" && !showBoard && (
            <div className="absolute inset-0 bg-[#17003a]/90 p-1.5 sm:p-2.5 grid grid-cols-2 gap-1.5 sm:gap-2.5">
              {/* Left Table: Game Over & Score */}
              <div className="flex flex-col items-center justify-center border border-[#5c388f] bg-[#17003a]/80 px-1.5 py-1.5 sm:px-3 sm:py-2 text-center min-h-0">
                <p
                  className="text-[#ffffff] text-[11px] sm:text-base tracking-widest uppercase mb-0.5 sm:mb-1"
                  style={{ fontFamily: "var(--font-pixel)" }}
                >
                  GAME OVER
                </p>
                <div className="w-full max-w-[230px] border border-[#5c388f]/80 bg-[#3c206a]/40 px-1.5 py-1 mb-1.5 text-[8px] sm:text-[11px] font-mono space-y-0.5">
                  <div className="flex items-center justify-between text-[#cbf838]">
                    <span>SCORE</span>
                    <span className="font-bold">
                      {String(finalRunScore).padStart(5, "0")}
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-[#ffffff]/90">
                    <span>YOU</span>
                    <span>
                      {String(Math.max(personalHi, finalRunScore)).padStart(
                        5,
                        "0"
                      )}
                    </span>
                  </div>
                </div>

                {needsNameSave ? (
                  <form
                    onSubmit={saveScoreToBoard}
                    className="flex flex-wrap items-center justify-center gap-1 w-full"
                  >
                    <input
                      type="text"
                      value={playerName}
                      onChange={(e) =>
                        setPlayerName(e.target.value.toUpperCase())
                      }
                      maxLength={12}
                      placeholder="YOUR NAME"
                      aria-label="Enter your name for the high score board"
                      className="w-20 sm:w-28 px-1.5 py-0.5 sm:px-2 sm:py-1 bg-[#3c206a] border border-[#cbf838] text-[#ffffff] text-[8px] sm:text-[11px] font-mono uppercase tracking-wider focus:outline-none"
                    />
                    <button
                      type="submit"
                      disabled={savingScore}
                      className="px-2 py-0.5 sm:px-2.5 sm:py-1 bg-[#cbf838] text-[#17003a] text-[8px] sm:text-[11px] font-bold uppercase tracking-wider hover:bg-[#ffffff] transition-colors cursor-pointer disabled:opacity-60"
                      style={{ fontFamily: "var(--font-pixel)" }}
                    >
                      {savingScore ? "SAVING..." : "SAVE"}
                    </button>
                  </form>
                ) : (
                  <div className="flex flex-col items-center gap-1">
                    {hasSavedName && (
                      <p className="text-[8px] sm:text-[10px] text-[#ffffff]/80 font-mono truncate max-w-full">
                        {savingScore
                          ? `SAVING ${playerName}...`
                          : `${playerName}${playerRank ? ` • #${playerRank}` : ""}`}
                      </p>
                    )}
                    <button
                      type="button"
                      onClick={resetAndStart}
                      className="px-2.5 py-1 sm:px-4 sm:py-1.5 bg-[#cbf838] text-[#17003a] text-[9px] sm:text-xs font-bold uppercase tracking-wider hover:bg-[#ffffff] transition-colors cursor-pointer"
                      style={{ fontFamily: "var(--font-pixel)" }}
                    >
                      ↻ PLAY AGAIN
                    </button>
                  </div>
                )}
                {saveError && (
                  <div className="mt-1 flex flex-col items-center gap-1">
                    <p className="text-[8px] sm:text-[9px] text-[#ff3864] font-mono leading-tight">
                      {saveError}
                    </p>
                    {canRetrySave && !needsNameSave && !savingScore && (
                      <button
                        type="button"
                        onClick={() =>
                          void submitScoreToNeon(
                            reservedNameRef.current || playerName,
                            finalRunScore,
                            false,
                            false,
                            lastFinishedRunRef.current
                          )
                        }
                        className="px-2 py-0.5 border border-[#cbf838] text-[#cbf838] text-[8px] sm:text-[9px] font-mono uppercase hover:bg-[#cbf838] hover:text-[#17003a] transition-colors cursor-pointer"
                      >
                        ↻ RETRY SAVE
                      </button>
                    )}
                  </div>
                )}
              </div>

              {/* Right Table: Global Scoreboard */}
              <div className="flex flex-col border border-[#5c388f] bg-[#17003a]/80 px-1.5 py-1 sm:px-2.5 sm:py-1.5 min-h-0">
                <div className="shrink-0 flex items-center justify-between border-b border-[#5c388f] pb-0.5 mb-1">
                  <span
                    className="text-[#cbf838] text-[8px] sm:text-[11px] tracking-wider uppercase truncate"
                    style={{ fontFamily: "var(--font-pixel)" }}
                  >
                    GLOBAL SCOREBOARD
                  </span>
                </div>

                {leaderboard.length === 0 ? (
                  <p className="flex-1 flex items-center justify-center text-[8px] sm:text-[10px] text-[#ffffff]/70 font-mono text-center">
                    NO SCORES YET
                  </p>
                ) : (
                  <div className="technora-scrollbar flex-1 min-h-0 overflow-y-auto space-y-0.5 text-[8px] sm:text-[10px] font-mono pr-1">
                    {leaderboard.slice(0, 15).map((entry, idx) => {
                      const isSelf = entry.name === playerName;
                      return (
                        <div
                          key={`${entry.name}-${idx}`}
                          className={`flex items-center justify-between px-1.5 py-0.5 ${
                            idx === 0
                              ? "bg-[#cbf838]/20 text-[#cbf838] font-bold"
                              : isSelf
                                ? "bg-[#5c388f]/50 text-[#ffffff] font-bold border border-[#cbf838]/50"
                                : "text-[#ffffff]/85"
                          }`}
                        >
                          <span className="truncate">
                            #{idx + 1} {entry.name}
                          </span>
                          <span className="ml-1 shrink-0">
                            {String(entry.score).padStart(5, "0")}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                )}

                {myBoardEntry && (
                  <div className="shrink-0 mt-1 flex items-center justify-between px-1.5 py-0.5 bg-[#3c206a] border border-[#cbf838] text-[#cbf838] text-[8px] sm:text-[10px] font-mono font-bold">
                    <span className="truncate">
                      YOU #{myBoardEntry.rank} {myBoardEntry.name}
                    </span>
                    <span className="ml-1 shrink-0">
                      {String(myBoardEntry.score).padStart(5, "0")}
                    </span>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
