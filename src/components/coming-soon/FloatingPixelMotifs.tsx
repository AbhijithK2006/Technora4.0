"use client";

import React, { useEffect, useRef, useState } from "react";

type MotifKind =
  | "starburst"
  | "glitch"
  | "crosshair-lime"
  | "crosshair-white"
  | "reticle"
  | "ring"
  | "planet"
  | "dot";

interface MotifConfig {
  kind: MotifKind;
  x: number; // percentage 0-100
  y: number; // percentage 0-100
  vx: number; // % per second
  vy: number; // % per second
  sizeClass: string;
  hideOnMobile?: boolean;
}

const INITIAL_MOTIFS: MotifConfig[] = [
  // Top-left quadrant
  { kind: "starburst", x: 7, y: 14, vx: 1.8, vy: 1.2, sizeClass: "w-6 h-6 sm:w-8 sm:h-8" },
  { kind: "planet", x: 16, y: 26, vx: 1.2, vy: -1.1, sizeClass: "w-7 h-5 sm:w-9 sm:h-6", hideOnMobile: true },
  { kind: "crosshair-lime", x: 24, y: 14, vx: -1.5, vy: 1.3, sizeClass: "w-3 h-3 text-[#cbf838]/75", hideOnMobile: true },
  { kind: "dot", x: 11, y: 36, vx: 1.1, vy: 1.4, sizeClass: "w-1.5 h-1.5 bg-[#ffffff]/65" },

  // Mid & Bottom-left quadrant
  { kind: "glitch", x: 5, y: 52, vx: 1.7, vy: -1.2, sizeClass: "w-16 sm:w-24 h-auto" },
  { kind: "reticle", x: 12, y: 72, vx: 1.5, vy: -1.3, sizeClass: "w-4 h-4 text-[#cbf838]/70", hideOnMobile: true },
  { kind: "ring", x: 6, y: 80, vx: 1.3, vy: -1.5, sizeClass: "w-3.5 h-3.5 text-[#ffffff]/60", hideOnMobile: true },
  { kind: "glitch", x: 18, y: 84, vx: 1.9, vy: -1.0, sizeClass: "w-16 sm:w-20 h-auto", hideOnMobile: true },

  // Top-right quadrant
  { kind: "glitch", x: 80, y: 15, vx: -2.0, vy: 1.1, sizeClass: "w-16 sm:w-24 h-auto" },
  { kind: "crosshair-white", x: 72, y: 24, vx: -1.7, vy: 1.4, sizeClass: "w-3 h-3 text-[#ffffff]/70", hideOnMobile: true },
  { kind: "ring", x: 90, y: 28, vx: -1.4, vy: 1.2, sizeClass: "w-3.5 h-3.5 sm:w-4 sm:h-4 text-[#cbf838]/65" },
  { kind: "dot", x: 84, y: 38, vx: -1.3, vy: -1.1, sizeClass: "w-2 h-2 bg-[#cbf838]/65" },

  // Mid & Bottom-right quadrant
  { kind: "starburst", x: 88, y: 52, vx: -1.6, vy: -1.3, sizeClass: "w-5 h-5 sm:w-7 sm:h-7" },
  { kind: "planet", x: 82, y: 68, vx: -1.2, vy: 1.1, sizeClass: "w-7 h-5 sm:w-8 sm:h-6", hideOnMobile: true },
  { kind: "reticle", x: 91, y: 76, vx: -1.5, vy: -1.2, sizeClass: "w-4 h-4 sm:w-5 sm:h-5 text-[#7c56b8]", hideOnMobile: true },
  { kind: "crosshair-lime", x: 76, y: 84, vx: -1.6, vy: -1.3, sizeClass: "w-3.5 h-3.5 text-[#cbf838]/80", hideOnMobile: true },
  { kind: "dot", x: 66, y: 82, vx: 1.2, vy: -1.3, sizeClass: "w-2 h-2 bg-[#7c56b8]/85", hideOnMobile: true },
];

function PixelStarburst({ className = "" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 9 9"
      className={className}
      fill="#cbf838"
      shapeRendering="crispEdges"
      aria-hidden="true"
    >
      <rect x="4" y="1" width="1" height="7" />
      <rect x="1" y="4" width="7" height="1" />
      <rect x="3" y="3" width="3" height="3" />
      <rect x="2" y="2" width="1" height="1" />
      <rect x="6" y="2" width="1" height="1" />
      <rect x="2" y="6" width="1" height="1" />
      <rect x="6" y="6" width="1" height="1" />
      <rect x="0" y="0" width="1" height="1" />
      <rect x="8" y="0" width="1" height="1" />
      <rect x="0" y="8" width="1" height="1" />
      <rect x="8" y="8" width="1" height="1" />
    </svg>
  );
}

function PixelGlitchCluster({ className = "" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 14 7"
      className={className}
      shapeRendering="crispEdges"
      aria-hidden="true"
    >
      <rect x="0" y="3" width="2" height="1" fill="#7c56b8" opacity="0.7" />
      <rect x="2" y="1" width="1" height="1" fill="#7c56b8" opacity="0.65" />
      <rect x="3" y="2" width="1" height="1" fill="#7c56b8" opacity="0.75" />
      <rect x="3" y="6" width="1" height="1" fill="#7c56b8" opacity="0.55" />
      <rect x="6" y="3" width="2" height="1" fill="#7c56b8" opacity="0.75" />
      <rect x="8" y="2" width="1" height="1" fill="#7c56b8" opacity="0.65" />
      <rect x="10" y="1" width="1" height="1" fill="#7c56b8" opacity="0.7" />
      <rect x="11" y="4" width="1" height="1" fill="#7c56b8" opacity="0.6" />
      <rect x="4" y="3" width="1" height="1" fill="#cbf838" />
      <rect x="5" y="2" width="2" height="1" fill="#cbf838" />
      <rect x="8" y="4" width="1" height="1" fill="#cbf838" />
    </svg>
  );
}

function PixelCrosshair({ className = "" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 5 5"
      className={className}
      fill="currentColor"
      shapeRendering="crispEdges"
      aria-hidden="true"
    >
      <rect x="2" y="0" width="1" height="5" />
      <rect x="0" y="2" width="5" height="1" />
    </svg>
  );
}

function PixelReticle({ className = "" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 7 7"
      className={className}
      fill="currentColor"
      shapeRendering="crispEdges"
      aria-hidden="true"
    >
      {/* Circle */}
      <rect x="2" y="1" width="3" height="1" />
      <rect x="2" y="5" width="3" height="1" />
      <rect x="1" y="2" width="1" height="3" />
      <rect x="5" y="2" width="1" height="3" />
      {/* Crosshair spokes */}
      <rect x="3" y="0" width="1" height="7" />
      <rect x="0" y="3" width="7" height="1" />
    </svg>
  );
}

function PixelRing({ className = "" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 6 6"
      className={className}
      fill="currentColor"
      shapeRendering="crispEdges"
      aria-hidden="true"
    >
      <rect x="2" y="0" width="2" height="1" />
      <rect x="2" y="5" width="2" height="1" />
      <rect x="0" y="2" width="1" height="2" />
      <rect x="5" y="2" width="1" height="2" />
      <rect x="1" y="1" width="1" height="1" />
      <rect x="4" y="1" width="1" height="1" />
      <rect x="1" y="4" width="1" height="1" />
      <rect x="4" y="4" width="1" height="1" />
    </svg>
  );
}

function PixelPlanet({ className = "" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 11 7"
      className={className}
      shapeRendering="crispEdges"
      aria-hidden="true"
    >
      {/* Planet body */}
      <rect x="4" y="1" width="3" height="1" fill="#7c56b8" />
      <rect x="3" y="2" width="5" height="3" fill="#7c56b8" />
      <rect x="4" y="5" width="3" height="1" fill="#7c56b8" />
      {/* Highlight */}
      <rect x="4" y="2" width="1" height="1" fill="#ffffff" opacity="0.55" />
      {/* Ring */}
      <rect x="0" y="4" width="2" height="1" fill="#cbf838" opacity="0.85" />
      <rect x="2" y="3" width="7" height="1" fill="#cbf838" opacity="0.85" />
      <rect x="9" y="2" width="2" height="1" fill="#cbf838" opacity="0.85" />
    </svg>
  );
}

export function FloatingPixelMotifs() {
  const itemRefs = useRef<Array<HTMLDivElement | null>>([]);
  const pausedRef = useRef(false);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    const onGamePlaying = (e: Event) => {
      const isPlaying = Boolean((e as CustomEvent<boolean>).detail);
      pausedRef.current = isPlaying;
      setPaused(isPlaying);
    };
    window.addEventListener("technora-game-playing", onGamePlaying);
    return () =>
      window.removeEventListener("technora-game-playing", onGamePlaying);
  }, []);

  useEffect(() => {
    const state = INITIAL_MOTIFS.map((m) => ({
      x: m.x,
      y: m.y,
      vx: m.vx * (0.7 + Math.random() * 0.6),
      vy: m.vy * (0.7 + Math.random() * 0.6),
      wanderTimer: Math.random() * 3,
    }));

    let animId = 0;
    let last = performance.now();

    const step = (now: number) => {
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;

      if (pausedRef.current) {
        animId = requestAnimationFrame(step);
        return;
      }

      for (let i = 0; i < state.length; i++) {
        const s = state[i];
        s.wanderTimer -= dt;
        if (s.wanderTimer <= 0) {
          s.wanderTimer = 2 + Math.random() * 3;
          s.vx += (Math.random() - 0.5) * 1.6;
          s.vy += (Math.random() - 0.5) * 1.6;
          s.vx = Math.max(-3.2, Math.min(3.2, s.vx));
          s.vy = Math.max(-2.6, Math.min(2.6, s.vy));
        }

        s.x += s.vx * dt;
        s.y += s.vy * dt;

        if (s.x < 3) {
          s.x = 3;
          s.vx = Math.abs(s.vx);
        } else if (s.x > 92) {
          s.x = 92;
          s.vx = -Math.abs(s.vx);
        }

        if (s.y < 8) {
          s.y = 8;
          s.vy = Math.abs(s.vy);
        } else if (s.y > 88) {
          s.y = 88;
          s.vy = -Math.abs(s.vy);
        }

        const el = itemRefs.current[i];
        if (el) {
          el.style.left = `${s.x.toFixed(2)}%`;
          el.style.top = `${s.y.toFixed(2)}%`;
        }
      }

      animId = requestAnimationFrame(step);
    };

    animId = requestAnimationFrame(step);
    return () => cancelAnimationFrame(animId);
  }, []);

  return (
    <div
      data-paused={paused ? "true" : "false"}
      className="pointer-events-none absolute inset-0 overflow-hidden [&[data-paused=true]_*]:[animation-play-state:paused]"
      aria-hidden="true"
    >
      {INITIAL_MOTIFS.map((m, idx) => (
        <div
          key={idx}
          ref={(el) => {
            itemRefs.current[idx] = el;
          }}
          style={{ left: `${m.x}%`, top: `${m.y}%` }}
          className={`absolute ${m.hideOnMobile ? "hidden sm:block" : ""}`}
        >
          {m.kind === "starburst" && (
            <PixelStarburst className={`${m.sizeClass} animate-pixel-twinkle`} />
          )}
          {m.kind === "glitch" && (
            <PixelGlitchCluster className={`${m.sizeClass} animate-pixel-glitch`} />
          )}
          {(m.kind === "crosshair-lime" || m.kind === "crosshair-white") && (
            <PixelCrosshair className={`${m.sizeClass} animate-pixel-twinkle`} />
          )}
          {m.kind === "reticle" && (
            <PixelReticle className={`${m.sizeClass} animate-pixel-twinkle`} />
          )}
          {m.kind === "ring" && (
            <PixelRing className={`${m.sizeClass} animate-pixel-twinkle`} />
          )}
          {m.kind === "planet" && (
            <PixelPlanet className={`${m.sizeClass} opacity-85`} />
          )}
          {m.kind === "dot" && (
            <div className={`${m.sizeClass} animate-pixel-twinkle`} />
          )}
        </div>
      ))}
    </div>
  );
}
