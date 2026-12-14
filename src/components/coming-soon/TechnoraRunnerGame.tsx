"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";

type GameStatus = "idle" | "playing" | "gameover";

interface Obstacle {
  x: number;
  y: number;
  width: number;
  height: number;
  kind: "spike-single" | "spike-double" | "server" | "drone" | "pothole" | "ufo";
  animPhase?: number;
}

interface Coin {
  x: number;
  y: number;
  radius: number;
  phase: number;
  collected: boolean;
}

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

const DESKTOP_DIMS = { w: 860, h: 195, groundY: 160 };
const MOBILE_DIMS = { w: 440, h: 220, groundY: 185 };

const MASCOT_PX = 4; // 11x8 grid -> 44x32 px
const MASCOT_W = 11 * MASCOT_PX; // 44
const MASCOT_H = 8 * MASCOT_PX; // 32
const PLAYER_X = 68;

const GRAVITY = 2150;
const JUMP_VELOCITY = -710;
const FAST_FALL_GRAVITY = 4200;
const BASE_SPEED = 350;
const MAX_SPEED = 780;

const PERSONAL_NAME_KEY = "technora_player_name";
const PERSONAL_HI_KEY = "technora_personal_hi_score";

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
  startedAt: number;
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
  const [status, setStatus] = useState<GameStatus>("idle");
  const [score, setScore] = useState(0);
  const [hiScore, setHiScore] = useState(0);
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
  const dimsRef = useRef(DESKTOP_DIMS);
  const leaderboardRef = useRef<HighScoreEntry[]>([]);
  const reservedNameRef = useRef("");
  const sessionRef = useRef<GameSessionData | null>(null);
  const sessionPromiseRef = useRef<Promise<GameSessionData | null> | null>(
    null
  );

  const gameRef = useRef({
    playerY: DESKTOP_DIMS.groundY - MASCOT_H,
    playerVy: 0,
    isGrounded: true,
    isDucking: false,
    speed: BASE_SPEED,
    distance: 0,
    bonusScore: 0,
    coinsCollected: 0,
    jumps: 0,
    startedAtMs: 0,
    runDurationMs: 0,
    lastMilestone: 0,
    runTimer: 0,
    runFrame: 0,
    groundOffset: 0,
    spawnTimer: 0.9,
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
    window.dispatchEvent(
      new CustomEvent("technora-game-playing", { detail: status === "playing" })
    );
  }, [status]);

  // Sync responsive canvas dimensions for mobile vs desktop
  useEffect(() => {
    const syncDims = () => {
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
      const res = await fetch(`/api/leaderboard${q}`, { cache: "no-store" });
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
          setHiScore(top);
        }
      }
      if (data.me) {
        setMyBoardEntry(data.me);
        setPlayerRank(data.me.rank);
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
    for (let i = 0; i < count; i++) {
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
    g.playerY = dimsRef.current.groundY - MASCOT_H;
    g.playerVy = 0;
    g.isGrounded = true;
    g.isDucking = false;
    g.speed = BASE_SPEED;
    g.distance = 0;
    g.bonusScore = 0;
    g.coinsCollected = 0;
    g.jumps = 0;
    g.startedAtMs = Date.now();
    g.runDurationMs = 0;
    g.lastMilestone = 0;
    g.runTimer = 0;
    g.runFrame = 0;
    g.obstacles = [];
    g.coins = [];
    g.particles = [];
    g.popups = [];
    g.spawnTimer = 0.75;
    statusRef.current = "playing";
    setStatus("playing");
    setScore(0);
    setShowBoard(false);
    setNeedsNameSave(false);
    setSaveError("");
    setPlayerRank(null);
    playTone(520, 0.07, "square");

    // Request a fresh single-use signed game session from the server
    sessionRef.current = null;
    sessionPromiseRef.current = fetch("/api/game/start", {
      method: "POST",
      cache: "no-store",
    })
      .then(async (res) => {
        if (!res.ok) return null;
        const data = (await res.json()) as GameSessionData;
        if (data?.token && data?.sessionId && data?.nonce) {
          sessionRef.current = data;
          return data;
        }
        return null;
      })
      .catch(() => null);
  }, [playTone]);

  const submitScoreToNeon = useCallback(
    async (
      rawName: string,
      scoreToSave: number,
      openBoardOnSuccess: boolean,
      isNewReservation = false
    ) => {
      const cleanName =
        rawName
          .trim()
          .toUpperCase()
          .replace(/[^A-Z0-9 _-]/g, "")
          .slice(0, 12) || "PLAYER 01";

      setSavingScore(true);
      setSaveError("");

      try {
        let activeSession = sessionRef.current;
        if (!activeSession && sessionPromiseRef.current) {
          activeSession = await sessionPromiseRef.current;
        }

        if (!activeSession) {
          setSaveError("NO ACTIVE GAME SESSION");
          return;
        }

        // Consume client reference immediately to prevent replay
        sessionRef.current = null;
        sessionPromiseRef.current = null;

        const g = gameRef.current;
        const durationMs = Math.max(0, Math.round(g.runDurationMs));
        const coinsCollected = Math.max(0, Math.floor(g.coinsCollected));
        const jumps = Math.max(0, Math.floor(g.jumps));

        const proof = await computeSha256Hex(
          `${activeSession.sessionId}:${activeSession.nonce}:${scoreToSave}:${coinsCollected}:${jumps}:${durationMs}`
        );

        const res = await fetch("/api/leaderboard", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            name: cleanName,
            score: scoreToSave,
            isNewReservation,
            token: activeSession.token,
            coinsCollected,
            jumps,
            durationMs,
            proof,
          }),
        });

        if (!res.ok) {
          const errBody = (await res.json().catch(() => ({}))) as {
            error?: string;
          };
          setSaveError(
            errBody.error?.toUpperCase() || "COULD NOT SAVE TO NEON DB"
          );
          return;
        }

        const data = (await res.json()) as {
          name?: string;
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
          const prevPersonal = parseInt(
            localStorage.getItem(PERSONAL_HI_KEY) ?? "0",
            10
          );
          const nextPersonal = Math.max(
            Number.isNaN(prevPersonal) ? 0 : prevPersonal,
            scoreToSave
          );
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
          setHiScore(best);
        }
        if (typeof data.rank === "number") {
          setPlayerRank(data.rank);
        }
        if (data.me) {
          setMyBoardEntry(data.me);
        }
        setNeedsNameSave(false);
        if (openBoardOnSuccess) {
          setShowBoard(true);
        }
      } catch {
        setSaveError("NETWORK ERROR SAVING SCORE");
      } finally {
        setSavingScore(false);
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

  const triggerJump = useCallback(() => {
    const current = statusRef.current;
    if (current === "idle" || current === "gameover") {
      resetAndStart();
      return;
    }
    const g = gameRef.current;
    if (g.isGrounded) {
      g.playerVy = JUMP_VELOCITY;
      g.isGrounded = false;
      g.isDucking = false;
      g.jumps += 1;
      spawnParticles(
        PLAYER_X + MASCOT_W * 0.4,
        dimsRef.current.groundY - 2,
        "#5c388f",
        5,
        35
      );
      playTone(580, 0.08, "square");
    }
  }, [playTone, resetAndStart]);

  const setDucking = useCallback((duck: boolean) => {
    if (statusRef.current !== "playing") return;
    gameRef.current.isDucking = duck;
  }, []);

  // Keyboard & global one-touch controls
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const activeTag = document.activeElement?.tagName;
      if (activeTag === "INPUT" || activeTag === "TEXTAREA") return;
      if (e.code === "Space" || e.code === "ArrowUp" || e.code === "KeyW") {
        e.preventDefault();
        triggerJump();
      } else if (e.code === "ArrowDown" || e.code === "KeyS") {
        e.preventDefault();
        setDucking(true);
      } else if (e.code === "KeyR" && statusRef.current === "gameover") {
        e.preventDefault();
        resetAndStart();
      }
    };

    const onKeyUp = (e: KeyboardEvent) => {
      if (e.code === "ArrowDown" || e.code === "KeyS") {
        setDucking(false);
      }
    };

    const onPointerDown = (e: PointerEvent) => {
      if (statusRef.current !== "playing") return;
      if ((e.target as HTMLElement | null)?.closest("button, a, input")) return;
      triggerJump();
    };

    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("keyup", onKeyUp);
    window.addEventListener("pointerdown", onPointerDown);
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

    const spawnObstacleAndCoins = () => {
      const g = gameRef.current;
      const { w: cw, groundY } = dimsRef.current;
      const currentScore = Math.floor(g.distance / 14) + g.bonusScore;
      const roll = Math.random();
      const spawnX = cw + 24;

      if (roll < 0.22) {
        // Pothole in the ground
        const pitW = 46 + Math.floor(Math.random() * 14);
        g.obstacles.push({
          x: spawnX,
          y: groundY,
          width: pitW,
          height: 22,
          kind: "pothole",
        });
        // Arc of 2 coins along the natural jump parabola above the pothole
        if (Math.random() < 0.8) {
          g.coins.push(
            {
              x: spawnX + pitW * 0.25,
              y: groundY - 92,
              radius: 7,
              phase: 0,
              collected: false,
            },
            {
              x: spawnX + pitW * 0.75,
              y: groundY - 92,
              radius: 7,
              phase: 0.6,
              collected: false,
            }
          );
        }
      } else if (roll < 0.42 && currentScore >= 60) {
        // UFO hovering at mid or high altitude
        const high = Math.random() < 0.45;
        g.obstacles.push({
          x: spawnX,
          y: high ? groundY - 64 : groundY - 40,
          width: 44,
          height: 20,
          kind: "ufo",
          animPhase: 0,
        });
        if (!high && Math.random() < 0.7) {
          g.coins.push({
            x: spawnX + 22,
            y: groundY - 98,
            radius: 7,
            phase: 0.3,
            collected: false,
          });
        }
      } else if (roll < 0.58 && currentScore >= 120) {
        // Flying drone
        const high = Math.random() < 0.5;
        g.obstacles.push({
          x: spawnX,
          y: high ? groundY - 56 : groundY - 34,
          width: 34,
          height: 20,
          kind: "drone",
          animPhase: 0,
        });
      } else if (roll < 0.76) {
        g.obstacles.push({
          x: spawnX,
          y: groundY - 34,
          width: 22,
          height: 34,
          kind: "spike-single",
        });
        if (Math.random() < 0.7) {
          g.coins.push({
            x: spawnX + 11,
            y: groundY - 94,
            radius: 7,
            phase: 0,
            collected: false,
          });
        }
      } else if (roll < 0.9) {
        g.obstacles.push({
          x: spawnX,
          y: groundY - 36,
          width: 42,
          height: 36,
          kind: "spike-double",
        });
        if (Math.random() < 0.7) {
          g.coins.push({
            x: spawnX + 21,
            y: groundY - 98,
            radius: 7,
            phase: 0.2,
            collected: false,
          });
        }
      } else {
        g.obstacles.push({
          x: spawnX,
          y: groundY - 46,
          width: 28,
          height: 46,
          kind: "server",
        });
        if (Math.random() < 0.7) {
          g.coins.push({
            x: spawnX + 14,
            y: groundY - 102,
            radius: 7,
            phase: 0.4,
            collected: false,
          });
        }
      }

      // Ground coin trail between obstacles
      if (Math.random() < 0.55) {
        const coinBaseX = spawnX + 105;
        const count = Math.random() < 0.5 ? 2 : 3;
        for (let c = 0; c < count; c++) {
          g.coins.push({
            x: coinBaseX + c * 24,
            y: groundY - 18,
            radius: 7,
            phase: c * 0.5,
            collected: false,
          });
        }
      }
    };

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

    const drawObstacle = (ctx: CanvasRenderingContext2D, obs: Obstacle) => {
      if (obs.kind === "pothole") {
        // Dark abyss pit breaking the ground line
        ctx.fillStyle = "#0a001c";
        ctx.fillRect(obs.x, obs.y, obs.width, obs.height);
        // Hazard rims on left & right lip
        ctx.fillStyle = "#ff3864";
        ctx.fillRect(obs.x, obs.y, 4, 4);
        ctx.fillRect(obs.x + obs.width - 4, obs.y, 4, 4);
        ctx.fillStyle = "#5c388f";
        ctx.fillRect(obs.x, obs.y + 4, 2, obs.height - 4);
        ctx.fillRect(obs.x + obs.width - 2, obs.y + 4, 2, obs.height - 4);
      } else if (obs.kind === "ufo") {
        const hover = Math.sin((obs.animPhase ?? 0) * 1.4) * 2.5;
        const uy = Math.round(obs.y + hover);
        // Tractor beam shimmer
        ctx.fillStyle = "rgba(203, 248, 56, 0.14)";
        ctx.fillRect(obs.x + 12, uy + 16, 20, 14);
        // Glass dome
        ctx.fillStyle = "#ffffff";
        ctx.fillRect(obs.x + 14, uy, 16, 6);
        ctx.fillStyle = "#5c388f";
        ctx.fillRect(obs.x + 16, uy + 2, 12, 4);
        // Saucer hull
        ctx.fillStyle = "#cbf838";
        ctx.fillRect(obs.x + 4, uy + 6, 36, 6);
        ctx.fillRect(obs.x, uy + 8, 44, 4);
        // Blinking hull lights
        const blink = Math.floor(obs.animPhase ?? 0) % 2 === 0;
        ctx.fillStyle = blink ? "#ff3864" : "#17003a";
        ctx.fillRect(obs.x + 8, uy + 9, 4, 3);
        ctx.fillRect(obs.x + 20, uy + 9, 4, 3);
        ctx.fillRect(obs.x + 32, uy + 9, 4, 3);
        // Under-pod
        ctx.fillStyle = "#5c388f";
        ctx.fillRect(obs.x + 14, uy + 12, 16, 4);
      } else if (obs.kind === "spike-single") {
        ctx.fillStyle = "#cbf838";
        ctx.fillRect(obs.x + 8, obs.y, 6, obs.height);
        ctx.fillRect(obs.x + 2, obs.y + 10, 6, 14);
        ctx.fillRect(obs.x + 14, obs.y + 14, 6, 12);
        ctx.fillRect(obs.x + 4, obs.y + 22, 14, 4);
      } else if (obs.kind === "spike-double") {
        ctx.fillStyle = "#cbf838";
        ctx.fillRect(obs.x + 6, obs.y + 4, 6, obs.height - 4);
        ctx.fillRect(obs.x, obs.y + 14, 6, 12);
        ctx.fillRect(obs.x + 12, obs.y + 16, 6, 10);

        ctx.fillRect(obs.x + 26, obs.y, 6, obs.height);
        ctx.fillRect(obs.x + 20, obs.y + 10, 6, 14);
        ctx.fillRect(obs.x + 32, obs.y + 12, 6, 12);
      } else if (obs.kind === "server") {
        ctx.fillStyle = "#3c206a";
        ctx.fillRect(obs.x, obs.y, obs.width, obs.height);
        ctx.strokeStyle = "#cbf838";
        ctx.lineWidth = 2;
        ctx.strokeRect(obs.x + 1, obs.y + 1, obs.width - 2, obs.height - 2);
        ctx.fillStyle = "#cbf838";
        ctx.fillRect(obs.x + 6, obs.y + 8, 16, 4);
        ctx.fillRect(obs.x + 6, obs.y + 18, 16, 4);
        ctx.fillStyle = "#ffffff";
        ctx.fillRect(obs.x + 6, obs.y + 28, 6, 4);
      } else if (obs.kind === "drone") {
        ctx.fillStyle = "#ffffff";
        ctx.fillRect(obs.x + 6, obs.y + 6, 22, 8);
        ctx.fillStyle = "#cbf838";
        ctx.fillRect(obs.x + 2, obs.y + 8, 4, 4);
        ctx.fillRect(obs.x + 28, obs.y + 8, 4, 4);
        const wingUp = Math.floor(obs.animPhase ?? 0) % 2 === 0;
        ctx.fillStyle = "#5c388f";
        if (wingUp) {
          ctx.fillRect(obs.x + 10, obs.y, 14, 6);
        } else {
          ctx.fillRect(obs.x + 10, obs.y + 14, 14, 6);
        }
      }
    };

    const drawCoin = (ctx: CanvasRenderingContext2D, coin: Coin) => {
      const spin = Math.abs(Math.cos(coin.phase));
      const bob = Math.sin(coin.phase * 1.3) * 2.5;
      const w = Math.max(4, Math.round(12 * spin));
      const h = 14;
      const cx = Math.round(coin.x - w / 2);
      const cy = Math.round(coin.y - h / 2 + bob);

      // Outer glow
      ctx.fillStyle = "rgba(203, 248, 56, 0.25)";
      ctx.fillRect(cx - 2, cy - 2, w + 4, h + 4);

      // Coin body
      ctx.fillStyle = "#cbf838";
      ctx.fillRect(cx, cy, w, h);

      // Shine center
      if (w >= 6) {
        ctx.fillStyle = "#ffffff";
        ctx.fillRect(Math.round(coin.x - 1), cy + 3, 2, h - 6);
      }
    };

    const tick = (now: number) => {
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;

      const canvas = canvasRef.current;
      if (!canvas) {
        animId = requestAnimationFrame(tick);
        return;
      }
      const ctx = canvas.getContext("2d");
      if (!ctx) {
        animId = requestAnimationFrame(tick);
        return;
      }

      const g = gameRef.current;
      const { w: cw, h: ch, groundY } = dimsRef.current;
      const isPlaying = statusRef.current === "playing";

      // Update particles & floating popups
      for (let i = g.particles.length - 1; i >= 0; i--) {
        const p = g.particles[i];
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.life -= dt;
        if (p.life <= 0) g.particles.splice(i, 1);
      }
      for (let i = g.popups.length - 1; i >= 0; i--) {
        const pop = g.popups[i];
        pop.y -= 28 * dt;
        pop.life -= dt;
        if (pop.life <= 0) g.popups.splice(i, 1);
      }

      if (isPlaying) {
        const baseDistScore = Math.floor(g.distance / 14);
        g.speed = Math.min(MAX_SPEED, BASE_SPEED + baseDistScore * 0.45);
        g.distance += g.speed * dt;
        g.groundOffset = (g.groundOffset + g.speed * dt) % 32;

        const currentScore = Math.floor(g.distance / 14) + g.bonusScore;
        setScore(currentScore);

        if (
          currentScore > 0 &&
          Math.floor(currentScore / 100) > g.lastMilestone
        ) {
          g.lastMilestone = Math.floor(currentScore / 100);
          playTone(784, 0.07, "square", 0);
          playTone(1046, 0.12, "square", 0.08);
        }

        if (!g.isGrounded) {
          const grav = g.isDucking ? FAST_FALL_GRAVITY : GRAVITY;
          g.playerVy += grav * dt;
          g.playerY += g.playerVy * dt;
          if (g.playerY >= groundY - MASCOT_H) {
            g.playerY = groundY - MASCOT_H;
            g.playerVy = 0;
            g.isGrounded = true;
          }
        }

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

        g.spawnTimer -= dt;
        if (g.spawnTimer <= 0) {
          spawnObstacleAndCoins();
          const minGap = Math.max(0.68, 1.35 - (g.speed - BASE_SPEED) / 620);
          g.spawnTimer = minGap + Math.random() * 0.65;
        }

        const playerBox = {
          x: PLAYER_X + 6,
          y:
            (g.isDucking && g.isGrounded ? g.playerY + 10 : g.playerY) + 4,
          w: MASCOT_W - 12,
          h:
            (g.isDucking && g.isGrounded ? MASCOT_H - 10 : MASCOT_H) - 8,
        };

        // Move & collect coins
        for (let i = g.coins.length - 1; i >= 0; i--) {
          const coin = g.coins[i];
          coin.x -= g.speed * dt;
          coin.phase += dt * 5.5;

          if (coin.x < -20) {
            g.coins.splice(i, 1);
            continue;
          }

          if (!coin.collected) {
            const pad = coin.radius + 8;
            const hitCoin =
              PLAYER_X < coin.x + pad &&
              PLAYER_X + MASCOT_W > coin.x - pad &&
              g.playerY < coin.y + pad &&
              g.playerY + MASCOT_H > coin.y - pad;

            if (hitCoin) {
              coin.collected = true;
              g.bonusScore += 25;
              g.coinsCollected += 1;
              setScore(Math.floor(g.distance / 14) + g.bonusScore);
              spawnParticles(coin.x, coin.y, "#cbf838", 8, 25);
              g.popups.push({
                x: coin.x,
                y: coin.y - 8,
                text: "+25",
                life: 0.65,
              });
              playTone(987, 0.06, "square", 0);
              playTone(1318, 0.09, "square", 0.05);
              g.coins.splice(i, 1);
            }
          }
        }

        // Move obstacles & check collisions
        for (let i = g.obstacles.length - 1; i >= 0; i--) {
          const obs = g.obstacles[i];
          obs.x -= g.speed * dt;
          if (obs.kind === "drone" || obs.kind === "ufo") {
            obs.animPhase = (obs.animPhase ?? 0) + dt * 6;
          }

          if (obs.x + obs.width < -24) {
            g.obstacles.splice(i, 1);
            continue;
          }

          let hit = false;
          if (obs.kind === "pothole") {
            const centerX = PLAYER_X + MASCOT_W * 0.5;
            const onGround = g.playerY + MASCOT_H >= groundY - 3;
            if (
              onGround &&
              centerX > obs.x + 8 &&
              centerX < obs.x + obs.width - 8
            ) {
              hit = true;
              g.playerY += 10;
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

            const finalScore = Math.floor(g.distance / 14) + g.bonusScore;
            g.runDurationMs = Math.max(0, Date.now() - g.startedAtMs);
            setFinalRunScore(finalScore);

            if (finalScore > g.hiScore) {
              g.hiScore = finalScore;
              setHiScore(finalScore);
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
              if (reservedNameRef.current) {
                setNeedsNameSave(false);
                void submitScoreToNeon(
                  reservedNameRef.current,
                  finalScore,
                  false
                );
              } else {
                setNeedsNameSave(true);
              }
            } else {
              setNeedsNameSave(false);
            }
            break;
          }
        }
      }

      // --- RENDER ---
      ctx.fillStyle = "#17003a";
      ctx.fillRect(0, 0, cw, ch);

      ctx.strokeStyle = "rgba(92, 56, 143, 0.24)";
      ctx.lineWidth = 1;
      for (let gx = 0; gx < cw; gx += 32) {
        ctx.beginPath();
        ctx.moveTo(gx, 0);
        ctx.lineTo(gx, groundY);
        ctx.stroke();
      }
      for (let gy = 0; gy < groundY; gy += 32) {
        ctx.beginPath();
        ctx.moveTo(0, gy);
        ctx.lineTo(cw, gy);
        ctx.stroke();
      }

      for (const s of g.stars) {
        ctx.fillStyle = s.color;
        ctx.fillRect(Math.floor(s.x), Math.floor(s.y), s.size, s.size);
      }

      // Ground line (broken cleanly across potholes)
      ctx.fillStyle = "#cbf838";
      ctx.fillRect(0, groundY, cw, 2);

      // Ground pebbles
      ctx.fillStyle = "#5c388f";
      for (let dx = -Math.floor(g.groundOffset); dx < cw; dx += 32) {
        ctx.fillRect(dx, groundY + 8, 10, 2);
        ctx.fillRect(dx + 18, groundY + 14, 6, 2);
      }

      // Draw potholes over the ground line, then other obstacles
      for (const obs of g.obstacles) {
        drawObstacle(ctx, obs);
      }

      for (const coin of g.coins) {
        drawCoin(ctx, coin);
      }

      drawMascot(
        ctx,
        PLAYER_X,
        g.playerY,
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
      ctx.globalAlpha = 1;

      if (g.popups.length > 0) {
        ctx.font = "bold 11px monospace";
        ctx.fillStyle = "#cbf838";
        for (const pop of g.popups) {
          ctx.globalAlpha = Math.max(0, pop.life * 1.5);
          ctx.fillText(pop.text, Math.round(pop.x - 10), Math.round(pop.y));
        }
        ctx.globalAlpha = 1;
      }

      animId = requestAnimationFrame(tick);
    };

    animId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(animId);
  }, [playTone, submitScoreToNeon]);

  const paddedScore = String(score).padStart(5, "0");
  const paddedPersonalHi = String(personalHi).padStart(5, "0");
  const paddedGlobalHi = String(hiScore).padStart(5, "0");

  return (
    <div className="w-full max-w-4xl mx-auto">
      <div className="relative bg-[#17003a] border-2 border-[#cbf838] shadow-lime p-2.5 sm:p-3.5">
        {/* Top Arcade HUD: Left = Current Score, Right = User's Personal High Score */}
        <div className="flex items-center justify-between gap-2 pb-2 mb-2 border-b border-[#5c388f]/60 text-[10px] sm:text-xs">
          <div className="flex items-center gap-1.5 sm:gap-2 min-w-0">
            <span className="inline-block w-2 h-2 bg-[#cbf838] animate-pulse shrink-0" />
            <span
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
          className="relative w-full overflow-hidden border border-[#5c388f]/50 bg-[#17003a] select-none touch-manipulation cursor-pointer"
          onPointerDown={(e) => {
            if (statusRef.current === "playing") return;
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
            style={{ imageRendering: "pixelated" }}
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
                onClick={triggerJump}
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

          {/* Game Over Overlay */}
          {status === "gameover" && !showBoard && (
            <div className="absolute inset-0 flex flex-col items-center justify-center bg-[#17003a]/85 px-3 text-center">
              <p
                className="text-[#ffffff] text-sm sm:text-xl tracking-widest uppercase mb-0.5"
                style={{ fontFamily: "var(--font-pixel)" }}
              >
                GAME OVER
              </p>
              <p className="text-[10px] sm:text-xs text-[#cbf838] mb-2 font-mono">
                SCORE {String(finalRunScore).padStart(5, "0")} &nbsp;•&nbsp; YOU{" "}
                {String(Math.max(personalHi, finalRunScore)).padStart(5, "0")}{" "}
                &nbsp;•&nbsp; GLOBAL {paddedGlobalHi}
              </p>

              {needsNameSave ? (
                <form
                  onSubmit={saveScoreToBoard}
                  className="flex flex-wrap items-center justify-center gap-1.5 mb-1.5"
                >
                  <input
                    type="text"
                    value={playerName}
                    onChange={(e) => setPlayerName(e.target.value.toUpperCase())}
                    maxLength={12}
                    placeholder="ENTER YOUR NAME"
                    aria-label="Enter your name for the high score board"
                    className="w-32 sm:w-36 px-2 py-1 bg-[#3c206a] border border-[#cbf838] text-[#ffffff] text-[10px] sm:text-xs font-mono uppercase tracking-wider focus:outline-none"
                  />
                  <button
                    type="submit"
                    disabled={savingScore}
                    className="px-2.5 py-1 bg-[#cbf838] text-[#17003a] text-[10px] sm:text-xs font-bold uppercase tracking-wider hover:bg-[#ffffff] transition-colors cursor-pointer disabled:opacity-60"
                    style={{ fontFamily: "var(--font-pixel)" }}
                  >
                    {savingScore ? "SAVING..." : "SAVE"}
                  </button>
                  <button
                    type="button"
                    onClick={resetAndStart}
                    className="px-2.5 py-1 border border-[#5c388f] text-[#ffffff]/85 text-[10px] sm:text-xs uppercase hover:border-[#cbf838] hover:text-[#cbf838] transition-colors cursor-pointer"
                    style={{ fontFamily: "var(--font-pixel)" }}
                  >
                    ↻ RETRY
                  </button>
                </form>
              ) : (
                <div className="flex flex-col items-center gap-1.5">
                  {hasSavedName && (
                    <p className="text-[9px] sm:text-[10px] text-[#ffffff]/80 font-mono">
                      {savingScore
                        ? `SAVING AS ${playerName}...`
                        : `SAVED AS ${playerName}${playerRank ? ` • RANK #${playerRank}` : ""}`}
                    </p>
                  )}
                  <button
                    type="button"
                    onClick={resetAndStart}
                    className="px-3.5 py-1.5 sm:px-5 sm:py-2 bg-[#cbf838] text-[#17003a] text-[11px] sm:text-sm font-bold uppercase tracking-wider hover:bg-[#ffffff] transition-colors cursor-pointer"
                    style={{ fontFamily: "var(--font-pixel)" }}
                  >
                    ↻ PLAY AGAIN
                  </button>
                </div>
              )}
              {saveError && (
                <p className="text-[9px] sm:text-[10px] text-[#ff3864] font-mono mt-1">
                  {saveError}
                </p>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
