"use client";

import { useEffect, useRef, useState } from "react";
import { TechnoraPixelMascot } from "./TechnoraIcons";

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

const easeOutCubic = (t: number) => 1 - Math.pow(1 - t, 3);
const easeInOutCubic = (t: number) =>
  t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
const clamp01 = (v: number) => Math.max(0, Math.min(1, v));

export function SpaceLoader() {
  const [done, setDone] = useState(false);
  const [exiting, setExiting] = useState(false);

  const ufoRef = useRef<HTMLDivElement>(null);
  const beamRef = useRef<HTMLDivElement>(null);
  const litTextRef = useRef<HTMLDivElement>(null);
  const highlightedTextRef = useRef<HTMLDivElement>(null);
  const percentRef = useRef<HTMLSpanElement>(null);
  const progressBarRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const isReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (isReduced) {
      if (highlightedTextRef.current) highlightedTextRef.current.style.opacity = "1";
      if (percentRef.current) percentRef.current.textContent = "100%";
      if (progressBarRef.current) progressBarRef.current.style.transform = "scaleX(1)";
      const exitTimer = window.setTimeout(() => setExiting(true), 200);
      const doneTimer = window.setTimeout(() => setDone(true), 600);
      return () => {
        window.clearTimeout(exitTimer);
        window.clearTimeout(doneTimer);
      };
    }

    const totalMs = 2300;
    const start = performance.now();
    let raf = 0;
    let lastPct = -1;

    const tick = (now: number) => {
      const p = clamp01((now - start) / totalMs);
      const pct = Math.round(p * 100);

      if (pct !== lastPct) {
        lastPct = pct;
        if (percentRef.current) {
          percentRef.current.textContent = `${String(pct).padStart(2, "0")}%`;
        }
      }
      if (progressBarRef.current) {
        progressBarRef.current.style.transform = `scaleX(${p.toFixed(4)})`;
      }

      // Continuous C1 UFO path:
      // 0.00 -> 0.22: Rise smoothly from bottom (110vh) to hover (32vh)
      // 0.22 -> 0.78: Sweep left -> right -> center illuminating TECHNORA 4.0
      // 0.78 -> 1.00: UFO glides up & away while TECHNORA 4.0 stays highlighted
      let ufoX = 50;
      let ufoY = 32;
      let ufoRotate = 0;

      if (p < 0.22) {
        const t = p / 0.22;
        const e = easeOutCubic(t);
        ufoY = 110 - e * 78;
        ufoRotate = Math.sin(t * Math.PI) * -10;
      } else if (p < 0.78) {
        const t = (p - 0.22) / 0.56;
        const sweep = Math.sin(t * Math.PI * 2);
        const envelope = Math.sin(t * Math.PI);
        ufoX = 50 + sweep * 18;
        ufoY = 32 - Math.sin(t * Math.PI * 2) * 2.2;
        ufoRotate = Math.cos(t * Math.PI * 2) * -14 * envelope;
      } else {
        const t = (p - 0.78) / 0.22;
        const e = easeInOutCubic(t);
        ufoX = 50 + e * 44;
        ufoY = 32 - e * 46;
        ufoRotate = Math.sin(t * Math.PI) * 16;
      }

      if (ufoRef.current) {
        ufoRef.current.style.transform = `translate3d(${ufoX.toFixed(2)}vw, ${ufoY.toFixed(2)}vh, 0) translate(-50%, -50%) rotate(${ufoRotate.toFixed(2)}deg)`;
      }

      // Smooth beam fade-in (0.22 -> 0.28) and fade-out (0.70 -> 0.80)
      const beamIn = clamp01((p - 0.22) / 0.06);
      const beamOut = 1 - clamp01((p - 0.7) / 0.1);
      const beamOpacity =
        p >= 0.22 && p <= 0.8 ? easeOutCubic(beamIn) * easeInOutCubic(beamOut) : 0;

      const sweepT = clamp01((p - 0.22) / 0.56);
      const beamCenterX = 50 + Math.sin(sweepT * Math.PI * 2) * 28;
      const beamHalfSpread = 24 * easeOutCubic(beamIn);
      const coneLeft = Math.max(-25, beamCenterX - beamHalfSpread);
      const coneRight = Math.min(125, beamCenterX + beamHalfSpread);
      const conePolygon = `polygon(${ufoX.toFixed(2)}% ${(ufoY + 2).toFixed(2)}%, ${coneRight.toFixed(2)}% 94%, ${coneLeft.toFixed(2)}% 94%)`;

      if (beamRef.current) {
        beamRef.current.style.opacity = beamOpacity.toFixed(3);
        beamRef.current.style.clipPath = conePolygon;
      }
      if (litTextRef.current) {
        litTextRef.current.style.opacity = beamOpacity.toFixed(3);
        litTextRef.current.style.clipPath = conePolygon;
      }

      // Full highlighted TECHNORA 4.0 reveal locked on from 0.68 -> 1.00
      const highlightAlpha = easeOutCubic(clamp01((p - 0.66) / 0.16));
      if (highlightedTextRef.current) {
        highlightedTextRef.current.style.opacity = highlightAlpha.toFixed(3);
      }

      if (p < 1) {
        raf = requestAnimationFrame(tick);
      } else {
        setExiting(true);
      }
    };

    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, []);

  useEffect(() => {
    if (!exiting) return;
    const timer = window.setTimeout(() => setDone(true), 550);
    return () => window.clearTimeout(timer);
  }, [exiting]);

  if (done) return null;

  return (
    <div
      aria-live="polite"
      aria-label="Loading TECHNORA 4.0"
      className={`fixed inset-0 z-[300] flex items-center justify-center overflow-hidden bg-[#03000a] transition-opacity duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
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

      {/* Sweeping Space-Light Beam Cone */}
      <div
        ref={beamRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-20 will-change-[clip-path,opacity]"
        style={{
          opacity: 0,
          background:
            "linear-gradient(180deg, rgba(203,248,56,0.42) 0%, rgba(158,123,255,0.28) 52%, rgba(23,0,58,0.12) 100%)",
        }}
      />

      {/* Beam-Revealed Bright TECHNORA 4.0 */}
      <div
        ref={litTextRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-30 flex items-center justify-center px-4 text-center will-change-[clip-path,opacity]"
        style={{ opacity: 0 }}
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
        ref={highlightedTextRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-40 flex flex-col items-center justify-center px-4 text-center will-change-[opacity]"
        style={{ opacity: 0 }}
      >
        <h1
          className="text-4xl sm:text-6xl md:text-7xl font-bold uppercase tracking-[0.14em] text-white"
          style={{ fontFamily: "var(--font-pixel)" }}
        >
          TECHNORA <span className="text-[#cbf838]">4.0</span>
        </h1>
        <p
          className="mt-2.5 text-xs sm:text-sm font-bold uppercase tracking-[0.28em] text-[#cbf838]"
          style={{ fontFamily: "var(--font-secondary)" }}
        >
          WHERE THE PIXEL MEETS THE FUTURE
        </p>
      </div>

      {/* Moving Space-Light Pod / Pixel UFO Emitter */}
      <div
        ref={ufoRef}
        aria-hidden="true"
        className="pointer-events-none absolute left-0 top-0 z-50 will-change-transform"
        style={{
          transform: "translate3d(50vw, 110vh, 0) translate(-50%, -50%)",
        }}
      >
        <div className="flex flex-col items-center">
          <div className="flex h-11 w-14 items-center justify-center rounded-t-full border-2 border-[#cbf838] bg-[#17003a] shadow-[0_0_22px_rgba(203,248,56,0.7)]">
            <TechnoraPixelMascot className="h-6 w-7 text-[#cbf838]" />
          </div>
          <div className="h-1.5 w-16 rounded-full bg-[#cbf838] shadow-[0_0_16px_#cbf838]" />
        </div>
      </div>

      {/* Minimal 00% -> 100% Progress Readout */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute bottom-7 left-1/2 z-50 flex -translate-x-1/2 flex-col items-center gap-2"
      >
        <div className="h-[2px] w-28 overflow-hidden rounded-full bg-[#5c388f]/45">
          <div
            ref={progressBarRef}
            className="h-full w-full origin-left bg-[#cbf838] shadow-[0_0_10px_rgba(203,248,56,0.8)] will-change-transform"
            style={{ transform: "scaleX(0)" }}
          />
        </div>
        <span
          ref={percentRef}
          className="font-mono-tabular text-[11px] font-bold tracking-[0.26em] text-[#cbf838]/90"
          style={{ fontFamily: "var(--font-secondary)" }}
        >
          00%
        </span>
      </div>
    </div>
  );
}
