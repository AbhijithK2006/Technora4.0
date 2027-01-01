'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { ArrowLeft, ChevronDown, Search } from 'lucide-react';
import {
  EVENT_DIRECTORY,
  EventGuidelinesModal,
  EventTradingCard,
  type EventDirectoryItem,
} from '@/components/homepage/EventDirectoryCarousel';
import { TechnoraPixelMascot } from '@/components/homepage/TechnoraIcons';

const CATEGORIES = [
  { value: 'ALL', label: 'All categories' },
  { value: '01 · TECHNICAL COMPETITIONS', label: 'Technical Competitions' },
  { value: '02 · EXPERIENCE & GAMING', label: 'Gaming Arena' },
  { value: '03 · CREATE, LEARN & EXPLORE', label: 'Create, Learn & Explore' },
] as const;

export function RegisterDirectoryView() {
  const [selectedCategory, setSelectedCategory] = useState<string>('ALL');
  const [categoryOpen, setCategoryOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [detailsEvent, setDetailsEvent] = useState<EventDirectoryItem | null>(null);
  const [modalInitialTab, setModalInitialTab] = useState<'guidelines' | 'register'>('guidelines');
  const spaceCanvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = spaceCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rafId = 0;
    let width = 0;
    let height = 0;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener('resize', resize);

    const stars = Array.from({ length: 130 }, (_, i) => {
      const seed = (i * 9301 + 49297) % 233280;
      const r1 = seed / 233280;
      const r2 = ((seed * 7 + 13) % 233280) / 233280;
      const r3 = ((seed * 19 + 31) % 233280) / 233280;
      return {
        x: r1,
        y: r2,
        r: i % 14 === 0 ? 1.5 : 0.6 + r3 * 0.9,
        phase: r1 * Math.PI * 2,
        speed: 0.7 + r2 * 1.4,
        color: i % 5 === 0 ? '#cbf838' : i % 3 === 0 ? '#c4b5fd' : '#ffffff',
      };
    });

    const meteors = [
      { startX: 0.85, startY: 0.08, vx: -0.34, vy: 0.22, len: 110, period: 5.5, offset: 0.8 },
      { startX: 0.38, startY: 0.06, vx: 0.28, vy: 0.2, len: 95, period: 7.2, offset: 3.1 },
    ];

    const start = performance.now();
    const render = () => {
      rafId = requestAnimationFrame(render);
      const t = (performance.now() - start) / 1000;
      ctx.clearRect(0, 0, width, height);

      for (const s of stars) {
        const twinkle = 0.45 + 0.55 * Math.sin(t * s.speed + s.phase);
        ctx.globalAlpha = twinkle * 0.9;
        ctx.fillStyle = s.color;
        ctx.beginPath();
        ctx.arc(s.x * width, s.y * height, s.r, 0, Math.PI * 2);
        ctx.fill();
      }

      for (const m of meteors) {
        const cycle = (t + m.offset) % m.period;
        if (cycle < 0.9) {
          const p = cycle / 0.9;
          const easeP = 1 - Math.pow(1 - p, 2);
          const hx = width * (m.startX + m.vx * easeP);
          const hy = height * (m.startY + m.vy * easeP);
          const dirLen = Math.hypot(m.vx * width, m.vy * height) || 1;
          const tx = hx - ((m.vx * width) / dirLen) * m.len * Math.sin(p * Math.PI);
          const ty = hy - ((m.vy * height) / dirLen) * m.len * Math.sin(p * Math.PI);
          const grad = ctx.createLinearGradient(hx, hy, tx, ty);
          grad.addColorStop(0, '#ffffff');
          grad.addColorStop(1, 'rgba(203, 248, 56, 0)');
          ctx.globalAlpha = Math.sin(p * Math.PI) * 0.9;
          ctx.strokeStyle = grad;
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.moveTo(hx, hy);
          ctx.lineTo(tx, ty);
          ctx.stroke();
        }
      }
      ctx.globalAlpha = 1;
    };
    render();

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
    };
  }, []);

  const filteredEvents = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return EVENT_DIRECTORY.filter((ev) => {
      const catMatch = selectedCategory === 'ALL' || ev.category === selectedCategory;
      if (!catMatch) return false;
      if (!q) return true;
      return (
        ev.title.toLowerCase().includes(q) ||
        ev.description.toLowerCase().includes(q) ||
        ev.badge.toLowerCase().includes(q) ||
        ev.format.toLowerCase().includes(q)
      );
    });
  }, [selectedCategory, searchQuery]);

  return (
    <div
      className="relative min-h-screen overflow-x-clip bg-[#03000a] text-white"
      style={{
        backgroundImage: [
          'radial-gradient(ellipse 65% 45% at 20% 22%, rgba(92, 56, 143, 0.28) 0%, transparent 70%)',
          'radial-gradient(ellipse 55% 45% at 82% 28%, rgba(45, 212, 191, 0.14) 0%, transparent 70%)',
          'radial-gradient(circle at 50% 60%, #0b0020 0%, #03000a 75%)',
        ].join(', '),
      }}
    >
      {/* Fixed Deep-Space Starfield & Shooting Stars */}
      <canvas
        ref={spaceCanvasRef}
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-0 h-full w-full"
      />

      {/* Pixelated Planets & Space Accents */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden z-0">
        {/* Top-right Pixelated Ringed Planet */}
        <svg
          viewBox="0 0 48 32"
          className="absolute right-[5%] top-16 hidden sm:block h-36 w-52 drop-shadow-[0_0_24px_rgba(45,212,191,0.28)]"
          style={{ shapeRendering: 'crispEdges' }}
          fill="none"
        >
          {/* Back ring */}
          <rect x="6" y="13" width="6" height="2" fill="#99cc1f" />
          <rect x="10" y="11" width="8" height="2" fill="#cbf838" />
          <rect x="34" y="13" width="8" height="2" fill="#99cc1f" />
          {/* Pixel Planet Sphere */}
          <rect x="19" y="6" width="10" height="2" fill="#5eead4" />
          <rect x="16" y="8" width="16" height="2" fill="#2dd4bf" />
          <rect x="14" y="10" width="20" height="4" fill="#14b8a6" />
          <rect x="14" y="14" width="20" height="4" fill="#0d9488" />
          <rect x="16" y="18" width="16" height="3" fill="#0f766e" />
          <rect x="19" y="21" width="10" height="2" fill="#115e59" />
          {/* Pixel highlight */}
          <rect x="18" y="9" width="4" height="2" fill="#99f6e4" />
          <rect x="17" y="11" width="2" height="2" fill="#99f6e4" />
          {/* Front ring */}
          <rect x="8" y="15" width="8" height="2" fill="#cbf838" />
          <rect x="14" y="16" width="18" height="2" fill="#cbf838" />
          <rect x="30" y="15" width="10" height="2" fill="#cbf838" />
        </svg>

        {/* Bottom-left Pixelated Amber Planet */}
        <svg
          viewBox="0 0 24 24"
          className="absolute -left-6 top-72 h-28 w-28 opacity-75"
          style={{ shapeRendering: 'crispEdges' }}
          fill="none"
        >
          <rect x="8" y="4" width="8" height="2" fill="#fbbf24" />
          <rect x="6" y="6" width="12" height="2" fill="#f59e0b" />
          <rect x="4" y="8" width="16" height="6" fill="#d97706" />
          <rect x="6" y="14" width="12" height="2" fill="#b45309" />
          <rect x="8" y="16" width="8" height="2" fill="#92400e" />
          <rect x="7" y="7" width="3" height="2" fill="#fde68a" />
        </svg>
      </div>

      {/* Top Bar */}
      <header className="sticky top-0 z-30 border-b border-[#5c388f]/55 bg-[#090218]/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-6">
          <Link
            href="/"
            className="inline-flex items-center gap-2 border border-[#cbf838]/75 bg-[#17003a] px-3 py-1.5 text-[11px] font-bold uppercase tracking-wider text-[#cbf838] hover:bg-[#cbf838] hover:text-[#17003a] transition-colors"
            style={{ fontFamily: 'var(--font-secondary)' }}
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>BACK</span>
          </Link>

          <div className="flex items-center gap-2">
            <TechnoraPixelMascot className="h-4 w-5 text-[#cbf838]" />
            <span
              className="text-xs sm:text-sm font-bold uppercase tracking-[0.16em] text-white"
              style={{ fontFamily: 'var(--font-pixel)' }}
            >
              TECHNORA <span className="text-[#cbf838]">4.0</span>
            </span>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="relative z-10 mx-auto max-w-7xl px-4 pt-8 pb-16 sm:px-6 sm:pt-12">
        {/* Cyber Hero Header */}
        <div className="max-w-2xl">
          <p
            className="font-mono-tabular text-[11px] sm:text-xs font-bold uppercase tracking-[0.22em] text-[#cbf838]"
            style={{ fontFamily: 'var(--font-secondary)' }}
          >
            &#47;&#47; SYS.EVENTS :: SELECT_MODULE()
          </p>

          <div
            className="mt-3 inline-block border border-[#cbf838]/60 bg-[#17003a]/75 px-3 py-1 text-[10px] sm:text-[11px] font-bold uppercase tracking-[0.2em] text-[#cbf838]"
            style={{ fontFamily: 'var(--font-secondary)' }}
          >
            11-12 JANUARY 2027 &middot; SIAS-ORBIT
          </div>

          <h1
            className="mt-4 text-4xl sm:text-5xl md:text-6xl font-black uppercase leading-[0.98] tracking-wide italic"
            style={{ fontFamily: 'var(--font-pixel)' }}
          >
            <span className="block text-white">EXECUTE YOUR</span>
            <span
              className="mt-1 block"
              style={{
                color: 'transparent',
                WebkitTextStroke: '2px #cbf838',
                textShadow: '0 0 24px rgba(203, 248, 56, 0.18)',
              }}
            >
              PROTOCOL.
            </span>
          </h1>

          <p
            className="mt-4 max-w-xl text-xs sm:text-sm leading-relaxed text-white/75"
            style={{ fontFamily: 'var(--font-secondary)' }}
          >
            Query all 16 technical competitions, applied workshops, and gaming modules. Filter by track or search by keyword to inspect prize pools, team specs, and rules.
          </p>
        </div>

        {/* Search + Category Dropdown + Event Count Bar */}
        <div
          className="mt-7 flex flex-col gap-3 sm:flex-row sm:items-center"
          style={{ fontFamily: 'var(--font-secondary)' }}
        >
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-white/45" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search events..."
              aria-label="Search events"
              className="h-11 w-full border border-[#5c388f] bg-[#0c0420]/90 pl-10 pr-4 text-xs sm:text-sm text-white placeholder:text-white/40 focus:border-[#cbf838] focus:outline-none transition-colors"
            />
          </div>

          <div className="flex items-center gap-3">
            <div
              className="relative flex-1 sm:w-52 sm:flex-none"
              onBlur={(event) => {
                if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setCategoryOpen(false);
              }}
            >
              <button
                type="button"
                aria-label="Filter by category"
                aria-haspopup="listbox"
                aria-expanded={categoryOpen}
                onClick={() => setCategoryOpen((open) => !open)}
                onKeyDown={(event) => {
                  if (event.key === 'Escape') setCategoryOpen(false);
                }}
                className="flex h-11 w-full items-center justify-between border border-[#8051cb] bg-[#100523] px-3.5 text-xs font-semibold text-white shadow-[inset_0_0_16px_rgba(92,56,143,0.18)] transition-colors hover:border-[#cbf838] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#cbf838] sm:text-sm"
              >
                <span>{CATEGORIES.find((cat) => cat.value === selectedCategory)?.label}</span>
                <ChevronDown className={`h-4 w-4 text-[#cbf838] transition-transform ${categoryOpen ? 'rotate-180' : ''}`} />
              </button>
              {categoryOpen && (
                <div role="listbox" aria-label="Event category" className="absolute left-0 right-0 top-[calc(100%+6px)] z-50 overflow-hidden border border-[#8051cb] bg-[#100523] shadow-[0_12px_35px_rgba(0,0,0,0.65)]">
                  {CATEGORIES.map((cat) => {
                    const selected = cat.value === selectedCategory;
                    return (
                      <button
                        key={cat.value}
                        type="button"
                        role="option"
                        aria-selected={selected}
                        onClick={() => {
                          setSelectedCategory(cat.value);
                          setCategoryOpen(false);
                        }}
                        className={`flex min-h-11 w-full items-center justify-between border-b border-[#5c388f]/65 px-3.5 text-left text-xs transition-colors last:border-b-0 sm:text-sm ${selected ? 'bg-[#32165a] text-[#cbf838]' : 'text-white/85 hover:bg-[#21103d] hover:text-white'}`}
                      >
                        <span>{cat.label}</span>
                        <span aria-hidden="true" className={`ml-3 h-3.5 w-3.5 shrink-0 rounded-full border ${selected ? 'border-[#cbf838] bg-[#cbf838] shadow-[inset_0_0_0_3px_#32165a]' : 'border-white/55'}`} />
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            <span className="shrink-0 font-mono-tabular text-[11px] font-bold uppercase tracking-[0.2em] text-white/65">
              {filteredEvents.length} {filteredEvents.length === 1 ? 'EVENT' : 'EVENTS'}
            </span>
          </div>
        </div>

        {/* Present Trading Cards Grid */}
        {filteredEvents.length > 0 ? (
          <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {filteredEvents.map((ev) => (
              <div key={ev.title} className="mx-auto w-full max-w-[300px] sm:max-w-none">
                <EventTradingCard
                  ev={ev}
                  onOpenDetails={(item) => {
                    setModalInitialTab('guidelines');
                    setDetailsEvent(item);
                  }}
                  onOpenRegister={(item) => {
                    setModalInitialTab('register');
                    setDetailsEvent(item);
                  }}
                  onCardClick={() => {
                    setModalInitialTab('guidelines');
                    setDetailsEvent(ev);
                  }}
                />
              </div>
            ))}
          </div>
        ) : (
          <div className="mt-12 border border-[#5c388f]/60 bg-[#17003a]/50 p-8 text-center">
            <p
              className="text-sm font-bold text-white/80"
              style={{ fontFamily: 'var(--font-secondary)' }}
            >
              No events match &ldquo;{searchQuery}&rdquo;.
            </p>
            <button
              type="button"
              onClick={() => {
                setSearchQuery('');
                setSelectedCategory('ALL');
              }}
              className="mt-3 border border-[#cbf838] bg-[#cbf838] px-4 py-1.5 text-xs font-bold uppercase tracking-wider text-[#17003a] cursor-pointer"
              style={{ fontFamily: 'var(--font-secondary)' }}
            >
              RESET FILTERS
            </button>
          </div>
        )}
      </main>

      <EventGuidelinesModal
        event={detailsEvent}
        initialTab={modalInitialTab}
        onClose={() => setDetailsEvent(null)}
      />
    </div>
  );
}
