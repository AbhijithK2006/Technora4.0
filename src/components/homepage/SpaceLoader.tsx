"use client";

import { useEffect, useRef, useState } from "react";
import { TechnoraPixelMascot } from "./TechnoraIcons";

import styles from "./SpaceLoader.module.css";

const SPACE_PARTICLES = [
  { left: "8%", top: "18%", size: 2, opacity: 0.65 },
  { left: "16%", top: "72%", size: 3, opacity: 0.5 },
  { left: "24%", top: "32%", size: 2, opacity: 0.75 },
  { left: "35%", top: "84%", size: 2, opacity: 0.45 },
  { left: "44%", top: "14%", size: 3, opacity: 0.7 },
  { left: "58%", top: "78%", size: 2, opacity: 0.55 },
  { left: "67%", top: "24%", size: 2, opacity: 0.8 },
  { left: "76%", top: "66%", size: 3, opacity: 0.6 },
  { left: "85%", top: "20%", size: 2, opacity: 0.7 },
  { left: "91%", top: "54%", size: 2, opacity: 0.5 },
];

export function SpaceLoader({ sceneReady, onReveal }: {
  sceneReady: { readonly current: boolean };
  onReveal: () => void;
}) {
  const loaderRef = useRef<HTMLDivElement>(null);
  const [done, setDone] = useState(false);
  const [exiting, setExiting] = useState(false);
  const percentRef = useRef<HTMLSpanElement>(null);
  const progressBarRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const bar = progressBarRef.current;
    const label = percentRef.current;
    const loader = loaderRef.current;
    if (!bar || !label || !loader) return;

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const duration = reduced ? 160 : 2100;
    // Scrub the flight, beam and lettering together, even after a slow WebGL frame.
    const animations = loader.getAnimations({ subtree: true });
    const deadline = performance.now() + 6000;
    let progress = 0;
    let previous: number | undefined;
    let frame: number;
    let timer: number;

    const update = (now: number) => {
      // Limit jumps when WebGL startup stalls the main thread.
      const delta = Math.min(now - (previous ?? now), 50);
      previous = now;
      const ready = sceneReady.current || now >= deadline;
      const speed = ready ? 1 : Math.min(1, (0.98 - progress) * 6);
      progress = Math.min(1, progress + delta * speed / duration);
      for (const animation of animations) animation.currentTime = progress * 1000;
      bar.style.transform = `scaleX(${progress})`;
      const text = `${Math.floor(progress * 100)}%`;
      if (label.textContent !== text) label.textContent = text;

      if (progress < 1) {
        frame = requestAnimationFrame(update);
        return;
      }
      timer = window.setTimeout(() => {
        onReveal();
        setExiting(true);
        timer = window.setTimeout(() => setDone(true), reduced ? 0 : 500);
      }, reduced ? 0 : 120);
    };
    frame = requestAnimationFrame(update);
    return () => {
      cancelAnimationFrame(frame);
      window.clearTimeout(timer);
    };
  }, [onReveal, sceneReady]);

  if (done) return null;

  return (
    <div
      ref={loaderRef}
      role="status"
      aria-label="Loading TECHNORA 4.0"
      className={`${styles.loader} fixed inset-0 z-[300] flex items-center justify-center overflow-hidden bg-[#03000a] transition-opacity duration-500 ease-in-out motion-reduce:transition-none ${
        exiting ? "opacity-0 pointer-events-none" : "opacity-100"
      }`}
    >
      {/* Subtle Starfield Fillers */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0">
        {SPACE_PARTICLES.map((p, idx) => (
          <span
            key={idx}
            className="absolute rounded-full bg-white"
            style={{
              left: p.left,
              top: p.top,
              width: `${p.size}px`,
              height: `${p.size}px`,
              opacity: p.opacity,
            }}
          />
        ))}
      </div>

      {/* Faint unlit outline of TECHNORA 4.0 in the dark before the beam hits */}
      <div className="pointer-events-none relative z-10 select-none text-center px-4">
        <h1
          className="text-4xl sm:text-6xl md:text-7xl font-bold uppercase tracking-[0.14em]"
          style={{
            fontFamily: "var(--font-pixel)",
            color: "rgba(255,255,255,0.06)",
            WebkitTextStroke: "1px rgba(203, 248, 56, 0.16)",
          }}
        >
          TECHNORA 4.0
        </h1>
      </div>

      {/* One clip keeps the light and illuminated letters aligned. */}
      <div
        aria-hidden="true"
        className={`${styles.beam} pointer-events-none absolute inset-0 z-20 flex items-center justify-center px-4 text-center`}
      >
        <h1
          className="text-4xl sm:text-6xl md:text-7xl font-bold uppercase tracking-[0.14em] text-white"
          style={{ fontFamily: "var(--font-pixel)" }}
        >
          TECHNORA <span className="text-[#cbf838]">4.0</span>
        </h1>
      </div>

      {/* Highlighted TECHNORA 4.0 Reveal (crisp text, no flare) */}
      <div
        aria-hidden="true"
        className={`${styles.reveal} pointer-events-none absolute inset-0 z-40 flex items-center justify-center px-4 text-center`}
      >
        <div className="relative">
          <h1
            className="text-4xl sm:text-6xl md:text-7xl font-bold uppercase tracking-[0.14em] text-white"
            style={{ fontFamily: "var(--font-pixel)" }}
          >
            TECHNORA <span className="text-[#cbf838]">4.0</span>
          </h1>
          <p
            className="absolute top-full left-0 w-full mt-2.5 text-xs sm:text-sm font-bold uppercase tracking-[0.28em] text-[#cbf838]"
            style={{ fontFamily: "var(--font-secondary)" }}
          >
            WHERE THE PIXEL MEETS THE FUTURE
          </p>
        </div>
      </div>

      {/* Moving Space-Light Pod / Pixel UFO Emitter */}
      <div
        aria-hidden="true"
        className={`${styles.ufo} pointer-events-none absolute left-0 top-0 z-50`}
      >
        <div className="flex flex-col items-center">
          <div className="flex h-11 w-14 items-center justify-center rounded-t-full border-2 border-[#cbf838] bg-[#17003a] shadow-[0_0_22px_rgba(203,248,56,0.7)]">
            <TechnoraPixelMascot className="h-6 w-7 text-[#cbf838]" />
          </div>
          <div className="h-1.5 w-16 rounded-full bg-[#cbf838] shadow-[0_0_16px_#cbf838]" />
        </div>
      </div>

      {/* Progress readout */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute bottom-7 left-1/2 z-50 flex -translate-x-1/2 flex-col items-center gap-2"
      >
        <div className="relative h-1 w-44 rounded-full bg-[#5c388f]/45">
          <div
            ref={progressBarRef}
            className={`${styles.progress} h-full w-full origin-left rounded-full bg-[#cbf838] shadow-[0_0_10px_rgba(203,248,56,0.8)]`}
          />
          <div className={`${styles.marker} absolute inset-0`}>
            <span className="absolute -top-[7px] right-0 h-[18px] w-[18px] translate-x-1/2 rounded-full border border-[#cbf838] bg-[#17003a] shadow-[0_0_9px_rgba(203,248,56,0.7)]">
              <TechnoraPixelMascot className="absolute left-[2px] top-[3px] h-[10px] w-[12px] text-[#cbf838]" />
            </span>
          </div>
        </div>
        <span
          ref={percentRef}
          className="tabular-nums text-[11px] font-bold tracking-[0.26em] text-[#cbf838]/90"
          style={{ fontFamily: "var(--font-secondary)" }}
        >
          0%
        </span>
      </div>
    </div>
  );
}
