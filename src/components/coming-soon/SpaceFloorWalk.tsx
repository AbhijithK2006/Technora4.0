"use client";

import React, { useEffect, useRef } from "react";

// Exact 11x8 TECHNORA pixel mascot body (excluding feet for 2-frame walk cycle)
const ALIEN_BODY: Array<[number, number, number, number]> = [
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

export function SpaceFloorWalk() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const pausedRef = useRef(false);

  useEffect(() => {
    const onGamePlaying = (e: Event) => {
      pausedRef.current = Boolean((e as CustomEvent<boolean>).detail);
    };
    window.addEventListener("technora-game-playing", onGamePlaying);
    return () =>
      window.removeEventListener("technora-game-playing", onGamePlaying);
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let animId = 0;
    let last = performance.now();
    let scrollZ = 0;

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.max(320, Math.floor(rect.width * dpr));
      canvas.height = Math.max(110, Math.floor(rect.height * dpr));
    };

    resize();
    window.addEventListener("resize", resize);

    const draw = (now: number) => {
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;

      if (!pausedRef.current) {
        scrollZ = (scrollZ + dt * 0.55) % 1;
      }

      const w = canvas.width;
      const h = canvas.height;
      ctx.clearRect(0, 0, w, h);

      // Horizon & 3D floor geometry
      const horizonY = Math.floor(h * 0.22);
      const vanishX = w * 0.5;

      // Subtle deep-purple floor gradient
      const grad = ctx.createLinearGradient(0, horizonY, 0, h);
      grad.addColorStop(0, "rgba(23, 0, 58, 0)");
      grad.addColorStop(0.22, "rgba(23, 0, 58, 0.52)");
      grad.addColorStop(1, "rgba(23, 0, 58, 0.88)");
      ctx.fillStyle = grad;
      ctx.fillRect(0, horizonY, w, h - horizonY);

      // Perspective radiating grid lines spanning full width
      const numCols = 22;
      for (let i = -numCols; i <= numCols; i++) {
        const topX = vanishX + i * (w * 0.018);
        const bottomX = vanishX + i * (w * 0.11);
        ctx.strokeStyle =
          i % 2 === 0
            ? "rgba(203, 248, 56, 0.28)"
            : "rgba(92, 56, 143, 0.48)";
        ctx.lineWidth = Math.max(1, w / 950);
        ctx.beginPath();
        ctx.moveTo(topX, horizonY);
        ctx.lineTo(bottomX, h);
        ctx.stroke();
      }

      // Scrolling horizontal depth lines (perspective foreshortening)
      const numRows = 6;
      for (let r = 0; r < numRows; r++) {
        const t = (r + scrollZ) / numRows; // 0..1 from horizon to bottom
        const y = horizonY + Math.pow(t, 1.85) * (h - horizonY);
        ctx.strokeStyle = `rgba(203, 248, 56, ${(0.09 + t * 0.3).toFixed(2)})`;
        ctx.lineWidth = Math.max(1, (w / 950) * (0.7 + t * 0.8));
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(w, y);
        ctx.stroke();
      }

      animId = requestAnimationFrame(draw);
    };

    animId = requestAnimationFrame(draw);
    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener("resize", resize);
    };
  }, []);

  return (
    <div
      className="pointer-events-none absolute inset-x-0 bottom-0 h-32 sm:h-40 z-0 overflow-hidden"
      aria-hidden="true"
    >
      <canvas ref={canvasRef} className="w-full h-full block" />
    </div>
  );
}

export function WalkingInstaAlien() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const pausedRef = useRef(false);

  useEffect(() => {
    const onGamePlaying = (e: Event) => {
      pausedRef.current = Boolean((e as CustomEvent<boolean>).detail);
    };
    window.addEventListener("technora-game-playing", onGamePlaying);
    return () =>
      window.removeEventListener("technora-game-playing", onGamePlaying);
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const w = canvas.width;
    const h = canvas.height;
    const px = 2.5;
    const alienW = 11 * px;
    const alienH = 8 * px;

    let animId = 0;
    let last = performance.now();
    let walkTime = 0;
    let posX = w * 0.5;
    let dir = 1;

    const draw = (now: number) => {
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;

      if (!pausedRef.current) {
        walkTime += dt;
        posX += dir * dt * 28;
        const minX = alienW * 0.65;
        const maxX = w - alienW * 0.65;
        if (posX > maxX) {
          posX = maxX;
          dir = -1;
        } else if (posX < minX) {
          posX = minX;
          dir = 1;
        }
      }

      ctx.clearRect(0, 0, w, h);

      const strideBob = Math.abs(Math.sin(walkTime * 7)) * 1.5;
      const strideFrame = Math.floor(walkTime * 7) % 2;
      const drawX = Math.round(posX - alienW / 2);
      const groundY = h - 3;
      const drawY = Math.round(groundY - alienH - strideBob);

      // Shadow on top of the Instagram box
      ctx.fillStyle = "rgba(23, 0, 58, 0.75)";
      ctx.beginPath();
      ctx.ellipse(posX, groundY + 1, alienW * 0.42, 2, 0, 0, Math.PI * 2);
      ctx.fill();

      // Alien body
      ctx.fillStyle = "#ffffff";
      for (const [rx, ry, rw, rh] of ALIEN_BODY) {
        ctx.fillRect(
          Math.round(drawX + rx * px),
          Math.round(drawY + ry * px),
          Math.ceil(rw * px),
          Math.ceil(rh * px)
        );
      }

      // Alternating walking legs
      if (strideFrame === 0) {
        ctx.fillRect(
          Math.round(drawX + 3 * px),
          Math.round(drawY + 7 * px),
          Math.ceil(2 * px),
          Math.ceil(1 * px)
        );
        ctx.fillRect(
          Math.round(drawX + 6 * px),
          Math.round(drawY + 6.35 * px),
          Math.ceil(2 * px),
          Math.ceil(1 * px)
        );
      } else {
        ctx.fillRect(
          Math.round(drawX + 3 * px),
          Math.round(drawY + 6.35 * px),
          Math.ceil(2 * px),
          Math.ceil(1 * px)
        );
        ctx.fillRect(
          Math.round(drawX + 6 * px),
          Math.round(drawY + 7 * px),
          Math.ceil(2 * px),
          Math.ceil(1 * px)
        );
      }

      animId = requestAnimationFrame(draw);
    };

    animId = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(animId);
  }, []);

  return (
    <canvas
      ref={canvasRef}
      width={160}
      height={28}
      className="pointer-events-none absolute bottom-full left-1/2 -translate-x-1/2 w-full h-7 block"
      aria-hidden="true"
    />
  );
}
