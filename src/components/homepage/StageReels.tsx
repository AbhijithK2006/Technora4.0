'use client';

import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';

const reels = ['C_5hSLFSy3e', 'DhVMctLSLaM', 'DCRcCMGvLd7'];

// Keep the embed at its native width and crop the profile and social bars.
const embedWidth = 326;
const embedHeight = 620;
const headerHeight = 56;
const footerHeight = 156;
// The portrait video sits between black gutters inside Instagram's wider frame.
const videoHeight = embedHeight - headerHeight - footerHeight;
const videoWidth = videoHeight * 9 / 16;

function ReelPlayer({ id }: { id: string }) {
  const card = useRef<HTMLDivElement>(null);
  const [attempt, setAttempt] = useState(0);
  const [status, setStatus] = useState<'loading' | 'loaded' | 'failed'>('loading');

  useEffect(() => {
    const node = card.current;
    if (!node) return;
    const observer = new ResizeObserver(([entry]) => {
      const { width, height } = entry.contentRect;
      // Trim one pixel per edge to prevent seams from fractional scaling.
      const scale = Math.max(width / (videoWidth - 2), height / (videoHeight - 2));
      node.style.setProperty('--reel-scale', String(scale));
    });
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (status !== 'loading') return;
    const timer = window.setTimeout(() => setStatus('failed'), 15000);
    return () => window.clearTimeout(timer);
  }, [status, attempt]);

  return (
    <div ref={card} className="absolute inset-0 grid place-items-center overflow-hidden">
      {status === 'failed' ? (
        <button type="button" className="cursor-pointer rounded-full border border-[#cbf838] px-4 py-2 text-sm text-[#cbf838]"
          onClick={() => {
            setAttempt(current => current + 1);
            setStatus('loading');
          }}>
          Retry reel
        </button>
      ) : (
        <>
          {status === 'loading' && <span role="status" className="text-sm text-white/80">Loading reel…</span>}
          <iframe
            key={attempt}
            title={`Nawaf NSR performance ${reels.indexOf(id) + 1}`}
            src={`https://www.instagram.com/reel/${id}/embed/`}
            className="absolute left-1/2 top-1/2 max-w-none border-0"
            style={{
              width: embedWidth,
              height: embedHeight,
              transform: `translate(-50%, -50%) scale(var(--reel-scale, 1)) translateY(${(footerHeight - headerHeight) / 2}px)`,
            }}
            onLoad={() => setStatus('loaded')}
            onError={() => setStatus('failed')}
            scrolling="no"
            allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
            allowFullScreen
          />
        </>
      )}
    </div>
  );
}

export function StageReels() {
  const [{ active, versions }, setSelection] = useState({ active: 0, versions: reels.map(() => 0) });
  const start = useRef<{ x: number; y: number } | null>(null);
  const lastTap = useRef(0);
  const openActiveReel = () => window.open(`https://www.instagram.com/reel/${reels[active]}/`, '_blank', 'noopener,noreferrer');
  // Reset only the outgoing player to stop playback while keeping the next preview loaded.
  const move = (step: number) => setSelection(current => ({
    active: (current.active + step + reels.length) % reels.length,
    versions: current.versions.map((version, index) => index === current.active ? version + 1 : version),
  }));

  return (
    <section id="nawaf-stage" aria-labelledby="nawaf-stage-title" aria-roledescription="carousel"
      className="mx-auto w-full scroll-mt-24 text-center"
      onKeyDown={event => {
        if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
        event.preventDefault();
        move(event.key === 'ArrowLeft' ? -1 : 1);
      }}
      onTouchStart={event => {
        const touch = event.touches[0];
        start.current = event.touches.length === 1 ? { x: touch.clientX, y: touch.clientY } : null;
      }}
      onTouchEnd={event => {
        const origin = start.current;
        start.current = null;
        if (!origin) return;
        const dx = event.changedTouches[0].clientX - origin.x;
        const dy = event.changedTouches[0].clientY - origin.y;
        if (Math.abs(dx) > 36 && Math.abs(dx) > Math.abs(dy)) move(dx < 0 ? 1 : -1);
      }}
    >
      <p className="text-xs font-bold tracking-[0.24em] text-[#cbf838]">LIVE PERFORMANCE</p>
      <h2 id="nawaf-stage-title" className="mt-2 mb-6 font-pixel text-2xl font-bold sm:text-3xl">
        NAWAF NSR ON STAGE
      </h2>
      <p className="-mt-3 mb-6 text-sm font-semibold tracking-wide text-white/80" style={{ fontFamily: 'var(--font-secondary)' }}>
        Experience the Sound. Feel the Energy
      </p>
      <div className="relative isolate mx-auto aspect-[9/16] w-[min(58%,36svh,340px)] touch-pan-y">
        {reels.map((id, index) => {
          const side = (index - active + 4) % 3 - 1;
          return (
            <article key={id} aria-label={`Performance ${index + 1} of 3`}
              className="absolute inset-0 overflow-hidden rounded-xl border border-[#8051cb] bg-[#100523] shadow-2xl motion-safe:transition-transform motion-safe:duration-300"
              onDoubleClick={() => side === 0 && openActiveReel()}
              onTouchEnd={event => {
                if (side !== 0) return;
                const touch = event.changedTouches[0];
                if (!touch || event.target instanceof Element && event.target.closest('iframe')) return;
                const now = Date.now();
                if (now - lastTap.current < 350) {
                  openActiveReel();
                  lastTap.current = 0;
                } else lastTap.current = now;
              }}
              style={{ transform: `translateX(${side * 72}%) scale(${side ? 0.79 : 1})`, zIndex: side ? 0 : 1 }}>
              <div inert={!!side} className="absolute inset-0 grid place-items-center">
                <ReelPlayer key={versions[index]} id={id} />
              </div>
              {side !== 0 && (
                <button type="button" aria-label={`Select performance ${index + 1}`}
                  onClick={() => move(side)}
                  className="absolute inset-0 cursor-pointer bg-black/20 hover:bg-transparent" />
              )}
            </article>
          );
        })}
      </div>
      <div className="mt-4 flex items-center justify-center gap-5 text-[#cbf838]">
        <button type="button" aria-label="Previous reel" onClick={() => move(-1)} className="grid size-11 cursor-pointer place-items-center rounded-full border border-[#8051cb]"><ChevronLeft /></button>
        <span aria-live="polite" className="text-sm font-bold tabular-nums">{active + 1} / {reels.length}</span>
        <button type="button" aria-label="Next reel" onClick={() => move(1)} className="grid size-11 cursor-pointer place-items-center rounded-full border border-[#8051cb]"><ChevronRight /></button>
      </div>
    </section>
  );
}
