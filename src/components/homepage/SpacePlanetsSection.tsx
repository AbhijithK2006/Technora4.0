"use client";

import { useEffect, useRef, useState } from 'react';
import { AtSign, Clock, FileText, Globe, Mail, MapPin, Phone, Sparkles, Ticket, Trophy } from 'lucide-react';
import { TechnoraPixelMascot } from './TechnoraIcons';

interface SpacePlanetsSectionProps {
  onChapterChange?: (idx: number) => void;
}

const SECTION_IDS = ['events', 'register', 'sponsorship', 'contact'] as const;

export function SpacePlanetsSection({ onChapterChange }: SpacePlanetsSectionProps) {
  const sectionRef = useRef<HTMLElement | null>(null);
  const spaceCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const [revealed, setRevealed] = useState<Record<string, boolean>>({ events: true });

  useEffect(() => {
    const elements = SECTION_IDS.map((id) => document.getElementById(id)).filter(
      (el): el is HTMLElement => el !== null
    );
    if (elements.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const id = entry.target.id;
            setRevealed((prev) => (prev[id] ? prev : { ...prev, [id]: true }));
            const idx = SECTION_IDS.indexOf(id as (typeof SECTION_IDS)[number]);
            if (idx !== -1) {
              onChapterChange?.(idx);
            }
          }
        });
      },
      { threshold: 0.25 }
    );

    elements.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [onChapterChange]);

  // Realistic deep-space Milky Way starfield, layered nebula & shooting stars
  useEffect(() => {
    const canvas = spaceCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let width = 0;
    let height = 0;
    let dpr = 1;
    let scrollOffset = 0;

    // Realistic stellar spectral palette (O/B blue-white, A/F white, G/K warm amber)
    const spectralColors = [
      '#ffffff',
      '#f8faff',
      '#cad8ff',
      '#fff5e4',
      '#ffd9b3',
      '#e2d4ff',
    ];

    const stars = Array.from({ length: 420 }, (_, i) => {
      // Deterministic pseudo-random distribution
      const h1 = Math.sin(i * 12.9898 + 78.233) * 43758.5453;
      const h2 = Math.sin(i * 93.989 + 19.13) * 24634.6345;
      const rx = h1 - Math.floor(h1);
      const ry = h2 - Math.floor(h2);
      const layer = i % 18 === 0 ? 2 : i % 4 === 0 ? 1 : 0;
      return {
        x: rx,
        y: ry,
        r: layer === 2 ? 1.7 + (i % 3) * 0.3 : layer === 1 ? 0.95 + (i % 2) * 0.25 : 0.45 + (i % 3) * 0.15,
        speed: layer === 2 ? 0.16 : layer === 1 ? 0.08 : 0.03,
        phase: (i * 1.37) % (Math.PI * 2),
        twinkleSpeed: 0.7 + (i % 7) * 0.32,
        color: spectralColors[i % spectralColors.length],
        bright: i % 34 === 0,
      };
    });

    // Multiple staggered realistic meteors
    const meteors = [
      { period: 6.8, offset: 0.6, startX: 0.86, startY: 0.1, vx: -0.44, vy: 0.24, len: 145, hue: '#bae6fd' },
      { period: 9.4, offset: 4.1, startX: 0.38, startY: 0.06, vx: 0.38, vy: 0.26, len: 120, hue: '#e9d5ff' },
      { period: 11.7, offset: 7.3, startX: 0.92, startY: 0.38, vx: -0.5, vy: 0.18, len: 165, hue: '#fef9c3' },
    ];

    const resize = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = canvas.clientWidth || window.innerWidth;
      height = canvas.clientHeight || window.innerHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener('resize', resize);

    const onScroll = () => {
      const section = sectionRef.current;
      if (!section) return;
      scrollOffset = Math.max(0, -section.getBoundingClientRect().top);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });

    let rafId = 0;
    const start = performance.now();
    const render = () => {
      rafId = requestAnimationFrame(render);
      const t = (performance.now() - start) * 0.001;

      // Deep realistic cosmos base
      const bg = ctx.createLinearGradient(0, 0, 0, height);
      bg.addColorStop(0, '#020007');
      bg.addColorStop(0.5, '#050111');
      bg.addColorStop(1, '#020008');
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, width, height);

      // Diagonal Milky Way galactic band + cosmic nebula wisps
      ctx.save();
      const bandShift = (scrollOffset * 0.03) % (height * 0.4);
      const mw = ctx.createLinearGradient(0, height * 0.85 - bandShift, width, height * 0.12 - bandShift);
      mw.addColorStop(0, 'rgba(30, 27, 75, 0)');
      mw.addColorStop(0.35, 'rgba(49, 16, 86, 0.14)');
      mw.addColorStop(0.52, 'rgba(88, 28, 135, 0.18)');
      mw.addColorStop(0.68, 'rgba(30, 58, 138, 0.11)');
      mw.addColorStop(1, 'rgba(2, 0, 8, 0)');
      ctx.fillStyle = mw;
      ctx.fillRect(0, 0, width, height);

      const neb1Y = ((height * 0.28 - scrollOffset * 0.05) % (height + 400));
      const g1 = ctx.createRadialGradient(width * 0.26, neb1Y, 10, width * 0.26, neb1Y, width * 0.44);
      g1.addColorStop(0, 'rgba(109, 40, 217, 0.16)');
      g1.addColorStop(0.45, 'rgba(46, 16, 101, 0.09)');
      g1.addColorStop(1, 'rgba(2, 0, 8, 0)');
      ctx.fillStyle = g1;
      ctx.fillRect(0, 0, width, height);

      const neb2Y = height * 0.72 - ((scrollOffset * 0.035) % (height * 0.5));
      const g2 = ctx.createRadialGradient(width * 0.74, neb2Y, 10, width * 0.74, neb2Y, width * 0.4);
      g2.addColorStop(0, 'rgba(30, 64, 175, 0.14)');
      g2.addColorStop(0.5, 'rgba(88, 28, 135, 0.07)');
      g2.addColorStop(1, 'rgba(2, 0, 8, 0)');
      ctx.fillStyle = g2;
      ctx.fillRect(0, 0, width, height);
      ctx.restore();

      // Realistic pinpoint starfield + soft diffraction halos on bright stars
      for (let i = 0; i < stars.length; i++) {
        const s = stars[i];
        const sx = s.x * width;
        const rawY = (s.y * height - scrollOffset * s.speed) % height;
        const sy = rawY < 0 ? rawY + height : rawY;
        const twinkle = 0.45 + 0.55 * (0.5 + 0.5 * Math.sin(t * s.twinkleSpeed + s.phase));

        if (s.bright) {
          const halo = ctx.createRadialGradient(sx, sy, 0.2, sx, sy, s.r * 5.5);
          halo.addColorStop(0, 'rgba(255, 255, 255, 0.95)');
          halo.addColorStop(0.25, 'rgba(202, 216, 255, 0.35)');
          halo.addColorStop(1, 'rgba(202, 216, 255, 0)');
          ctx.globalAlpha = twinkle;
          ctx.fillStyle = halo;
          ctx.beginPath();
          ctx.arc(sx, sy, s.r * 5.5, 0, Math.PI * 2);
          ctx.fill();

          // Subtle tapered diffraction spikes
          ctx.strokeStyle = 'rgba(226, 232, 240, 0.45)';
          ctx.lineWidth = 0.7;
          ctx.beginPath();
          ctx.moveTo(sx - s.r * 4.5, sy);
          ctx.lineTo(sx + s.r * 4.5, sy);
          ctx.moveTo(sx, sy - s.r * 4.5);
          ctx.lineTo(sx, sy + s.r * 4.5);
          ctx.stroke();
        } else {
          ctx.globalAlpha = twinkle * (s.r < 0.7 ? 0.72 : 0.92);
          ctx.fillStyle = s.color;
          ctx.beginPath();
          ctx.arc(sx, sy, s.r, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // Realistic shooting stars with glowing white-hot head & tapered plasma tail
      for (const m of meteors) {
        const cycle = (t + m.offset) % m.period;
        const duration = 0.95;
        if (cycle < duration) {
          const p = cycle / duration;
          const easeP = 1 - Math.pow(1 - p, 2);
          const hx = width * (m.startX + m.vx * easeP);
          const hy = height * (m.startY + m.vy * easeP);
          const dirLen = Math.hypot(m.vx * width, m.vy * height) || 1;
          const tx = hx - ((m.vx * width) / dirLen) * m.len * (0.4 + 0.6 * Math.sin(p * Math.PI));
          const ty = hy - ((m.vy * height) / dirLen) * m.len * (0.4 + 0.6 * Math.sin(p * Math.PI));
          const fade = Math.sin(p * Math.PI);

          const tailGrad = ctx.createLinearGradient(hx, hy, tx, ty);
          tailGrad.addColorStop(0, '#ffffff');
          tailGrad.addColorStop(0.25, m.hue);
          tailGrad.addColorStop(1, 'rgba(255, 255, 255, 0)');

          ctx.save();
          ctx.globalAlpha = fade * 0.95;
          ctx.strokeStyle = tailGrad;
          ctx.lineWidth = 2.1;
          ctx.lineCap = 'round';
          ctx.beginPath();
          ctx.moveTo(hx, hy);
          ctx.lineTo(tx, ty);
          ctx.stroke();

          // Glowing meteor head
          ctx.shadowColor = '#ffffff';
          ctx.shadowBlur = 12;
          ctx.fillStyle = '#ffffff';
          ctx.beginPath();
          ctx.arc(hx, hy, 1.9, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }
      }
      ctx.globalAlpha = 1;
    };
    render();

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
      window.removeEventListener('scroll', onScroll);
    };
  }, []);

  return (
    <section
      ref={sectionRef}
      id="space-planets"
      aria-label="Technora 4.0 Festival Sections"
      className="relative w-full bg-[#03000a]"
    >
      {/* Sticky Animated Deep-Space Starfield & Nebula Backdrop */}
      <div className="sticky top-0 h-[100svh] w-full overflow-hidden pointer-events-none">
        <canvas ref={spaceCanvasRef} className="h-full w-full block" aria-hidden="true" />
      </div>

      <div className="relative z-10 -mt-[100svh] mx-auto max-w-[1120px] px-4 sm:px-8 lg:px-12 pt-24 sm:pt-36 pb-16 sm:pb-24 space-y-16 sm:space-y-32">
        {/* 01. EVENTS — COMING SOON */}
        <div
          id="events"
          className={`scroll-mt-28 flex justify-center transition-all duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] ${
            revealed.events
              ? 'opacity-100 translate-y-0 scale-100'
              : 'opacity-0 translate-y-12 scale-[0.98]'
          }`}
        >
          <div className="w-full max-w-[760px] border border-[#5c388f] bg-[#17003a]/85 backdrop-blur-md p-6 sm:p-10 text-center shadow-[0_0_40px_rgba(92,56,143,0.35)]">
            <div className="flex items-center justify-center gap-2 text-[#cbf838]">
              <Trophy className="h-4 w-4" />
              <span
                className="text-xs font-bold uppercase tracking-[0.24em]"
                style={{ fontFamily: 'var(--font-secondary)' }}
              >
                01 · EVENTS
              </span>
            </div>

            <div className="mt-4 flex justify-center">
              <TechnoraPixelMascot className="h-10 w-12 text-[#cbf838]" />
            </div>

            <h2
              className="mt-4 text-2xl sm:text-4xl font-bold uppercase tracking-wider text-white"
              style={{ fontFamily: 'var(--font-pixel)' }}
            >
              COMING SOON
            </h2>
            <p
              className="mx-auto mt-3 max-w-xl text-xs sm:text-sm font-bold leading-relaxed text-white/80"
              style={{ fontFamily: 'var(--font-secondary)' }}
            >
              Technical competitions, esports tournaments, hands-on workshops, and campus experiences are locking in. Full event lineup dropping soon.
            </p>

            <div className="mt-6 inline-flex items-center gap-2 border border-[#cbf838]/60 bg-[#0d0321]/90 px-4 py-2 text-[11px] font-bold uppercase tracking-[0.2em] text-[#cbf838]" style={{ fontFamily: 'var(--font-secondary)' }}>
              <Clock className="h-3.5 w-3.5" />
              <span>STAY TUNED · 11 &amp; 12 JANUARY 2027</span>
            </div>
          </div>
        </div>

        {/* 02. REGISTRATIONS — COMING SOON */}
        <div
          id="register"
          className={`scroll-mt-28 flex justify-center transition-all duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] ${
            revealed.register
              ? 'opacity-100 translate-y-0 scale-100'
              : 'opacity-0 translate-y-12 scale-[0.98]'
          }`}
        >
          <div className="w-full max-w-[760px] border border-[#5c388f] bg-[#17003a]/85 backdrop-blur-md p-6 sm:p-10 text-center shadow-[0_0_40px_rgba(92,56,143,0.35)]">
            <div className="flex items-center justify-center gap-2 text-[#cbf838]">
              <Ticket className="h-4 w-4" />
              <span
                className="text-xs font-bold uppercase tracking-[0.24em]"
                style={{ fontFamily: 'var(--font-secondary)' }}
              >
                02 · REGISTRATIONS
              </span>
            </div>

            <h2
              className="mt-4 text-2xl sm:text-4xl font-bold uppercase tracking-wider text-white"
              style={{ fontFamily: 'var(--font-pixel)' }}
            >
              COMING SOON
            </h2>
            <p
              className="mx-auto mt-3 max-w-xl text-xs sm:text-sm font-bold leading-relaxed text-white/80"
              style={{ fontFamily: 'var(--font-secondary)' }}
            >
              The Technora 4.0 registration portal for solo and squad entries will open shortly. Follow @technora.fest for live slot alerts.
            </p>

            <div className="mt-6 inline-flex items-center gap-2 border border-[#cbf838]/60 bg-[#0d0321]/90 px-4 py-2 text-[11px] font-bold uppercase tracking-[0.2em] text-[#cbf838]" style={{ fontFamily: 'var(--font-secondary)' }}>
              <Clock className="h-3.5 w-3.5" />
              <span>PORTAL OPENING SOON</span>
            </div>
          </div>
        </div>

        {/* 03. SPONSORSHIP — COMING SOON */}
        <div
          id="sponsorship"
          className={`scroll-mt-28 flex justify-center transition-all duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] ${
            revealed.sponsorship
              ? 'opacity-100 translate-y-0 scale-100'
              : 'opacity-0 translate-y-12 scale-[0.98]'
          }`}
        >
          <div className="w-full max-w-[760px] border border-[#5c388f] bg-[#17003a]/85 backdrop-blur-md p-6 sm:p-10 text-center shadow-[0_0_40px_rgba(92,56,143,0.35)]">
            <div className="flex items-center justify-center gap-2 text-[#cbf838]">
              <Sparkles className="h-4 w-4" />
              <span
                className="text-xs font-bold uppercase tracking-[0.24em]"
                style={{ fontFamily: 'var(--font-secondary)' }}
              >
                03 · SPONSORSHIP
              </span>
            </div>

            <h2
              className="mt-4 text-2xl sm:text-4xl font-bold uppercase tracking-wider text-white"
              style={{ fontFamily: 'var(--font-pixel)' }}
            >
              COMING SOON
            </h2>
            <p
              className="mx-auto mt-3 max-w-xl text-xs sm:text-sm font-bold leading-relaxed text-white/80"
              style={{ fontFamily: 'var(--font-secondary)' }}
            >
              Official sponsorship tiers and brand partnership deck for Technora 4.0 are launching soon. Early inquiries are welcome.
            </p>

            <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
              <a
                href="/technora-4-sponsorship-deck.pdf"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 border-2 border-[#cbf838] bg-[#cbf838] px-5 py-2.5 text-xs font-bold uppercase tracking-[0.18em] text-[#17003a] hover:bg-transparent hover:text-[#cbf838] transition-colors"
                style={{ fontFamily: 'var(--font-pixel)' }}
              >
                <FileText className="h-4 w-4" />
                <span>SPONSORSHIP DECK</span>
              </a>
            </div>

            <div className="mt-5 flex flex-wrap items-center justify-center gap-3 text-xs font-bold">
              <a
                href="tel:+917736382182"
                className="inline-flex items-center gap-2 border border-[#5c388f] bg-[#0d0321]/90 px-4 py-2 text-white/90 hover:border-[#cbf838] hover:text-[#cbf838] transition-colors"
                style={{ fontFamily: 'var(--font-secondary)' }}
              >
                <Phone className="h-3.5 w-3.5 text-[#cbf838]" />
                <span>7736382182</span>
              </a>
              <a
                href="mailto:technora@siasindia.org?subject=Technora%204.0%20Sponsorship%20Inquiry"
                className="inline-flex items-center gap-2 border border-[#5c388f] bg-[#0d0321]/90 px-4 py-2 text-white/90 hover:border-[#cbf838] hover:text-[#cbf838] transition-colors"
                style={{ fontFamily: 'var(--font-secondary)' }}
              >
                <Mail className="h-3.5 w-3.5 text-[#cbf838]" />
                <span>technora@siasindia.org</span>
              </a>
            </div>
          </div>
        </div>

        {/* 04. CONTACT */}
        <div
          id="contact"
          className={`scroll-mt-28 flex justify-center transition-all duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] ${
            revealed.contact
              ? 'opacity-100 translate-y-0 scale-100'
              : 'opacity-0 translate-y-12 scale-[0.98]'
          }`}
        >
          <div className="w-full max-w-[920px] border border-[#5c388f] bg-[#17003a]/90 p-6 sm:p-8 shadow-[0_0_40px_rgba(92,56,143,0.35)]">
            <div className="mb-6">
              <div
                className="text-xs font-bold uppercase tracking-[0.24em] text-[#cbf838]"
                style={{ fontFamily: 'var(--font-secondary)' }}
              >
                04 · CONTACT DETAILS
              </div>
              <h2
                className="mt-1.5 text-2xl sm:text-3xl font-bold uppercase tracking-wide text-white"
                style={{ fontFamily: 'var(--font-pixel)' }}
              >
                REACH THE TECHNORA DESK
              </h2>
            </div>

            <div className="grid gap-4 sm:grid-cols-3">
              <div
                style={{ transitionDelay: '0ms' }}
                className={`border border-[#5c388f] bg-[#0d0321]/85 p-4 transition-all duration-700 ease-out hover:-translate-y-1 hover:border-[#cbf838]/75 ${
                  revealed.contact ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'
                }`}
              >
                <MapPin className="h-5 w-5 text-[#cbf838]" />
                <div className="mt-2.5 text-[11px] font-bold uppercase tracking-wider text-[#cbf838]">
                  VENUE
                </div>
                <p className="mt-1 text-xs font-bold leading-relaxed text-white/85">
                  SAFI Institute of Advanced Study (Autonomous), Vazhayur
                </p>
              </div>

              <div
                style={{ transitionDelay: '80ms' }}
                className={`border border-[#5c388f] bg-[#0d0321]/85 p-4 transition-all duration-700 ease-out hover:-translate-y-1 hover:border-[#cbf838]/75 ${
                  revealed.contact ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'
                }`}
              >
                <Mail className="h-5 w-5 text-[#cbf838]" />
                <div className="mt-2.5 text-[11px] font-bold uppercase tracking-wider text-[#cbf838]">
                  EMAIL
                </div>
                <a
                  href="mailto:technora@siasindia.org"
                  className="mt-1 block text-xs sm:text-sm font-bold text-white hover:text-[#cbf838] break-all"
                >
                  technora@siasindia.org
                </a>
              </div>

              <div
                style={{ transitionDelay: '240ms' }}
                className={`border border-[#5c388f] bg-[#0d0321]/85 p-4 transition-all duration-700 ease-out hover:-translate-y-1 hover:border-[#cbf838]/75 ${
                  revealed.contact ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'
                }`}
              >
                <AtSign className="h-5 w-5 text-[#cbf838]" />
                <div className="mt-2.5 text-[11px] font-bold uppercase tracking-wider text-[#cbf838]">
                  SOCIAL &amp; WEB
                </div>
                <a
                  href="https://instagram.com/technora.fest"
                  target="_blank"
                  rel="noreferrer"
                  className="mt-1 block text-xs font-bold text-white hover:text-[#cbf838]"
                >
                  @technora.fest
                </a>
                <a
                  href="https://www.technorafest.com"
                  target="_blank"
                  rel="noreferrer"
                  className="mt-1 inline-flex items-center gap-1 text-xs font-bold text-white/75 hover:text-[#cbf838]"
                >
                  <Globe className="h-3.5 w-3.5" />
                  www.technorafest.com
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
