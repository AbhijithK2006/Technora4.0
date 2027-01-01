"use client";

import { memo, useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { FileText, LayoutGrid, Mail, Phone } from 'lucide-react';
import { animate, motion, useMotionValue, useReducedMotion, useTransform, type MotionValue } from 'motion/react';
import { EventDirectoryCarousel } from './EventDirectoryCarousel';
import { StageReels } from './StageReels';
import {
  getHistoryCardCanvases,
  HISTORY_CARDS_READY_EVENT,
} from './three/historyCardCanvasStore';

function HistoryPoster({ source, centerColumnOnly = false, className }: {
  source: HTMLCanvasElement;
  centerColumnOnly?: boolean;
  className?: string;
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const context = canvas?.getContext('2d');
    if (!canvas || !context) return;
    if (centerColumnOnly) {
      canvas.width = 960;
      canvas.height = 1240;
      context.scale(2, 2);
      const width = 480;
      const height = 620;
      const background = context.createLinearGradient(0, 0, 0, height);
      background.addColorStop(0, '#4a297a');
      background.addColorStop(1, '#3b1e66');
      context.fillStyle = background;
      context.fillRect(0, 0, width, height);
      context.strokeStyle = '#17003a';
      context.lineWidth = 6;
      context.strokeRect(3, 3, 474, 614);

      const corner = (x: number, y: number, dx: number, dy: number) => {
        context.fillStyle = '#cbf838';
        context.fillRect(x, y, dx * 34, dy * 6);
        context.fillRect(x, y, dx * 6, dy * 34);
        context.fillRect(x + dx * 12, y + dy * 12, dx * 6, dy * 6);
        context.fillRect(x + dx * 18, y + dy * 18, dx * 6, dy * 6);
      };
      corner(18, 18, 1, 1);
      corner(462, 18, -1, 1);
      corner(18, 602, 1, -1);
      corner(462, 602, -1, -1);

      const pixelFont = getComputedStyle(document.documentElement).getPropertyValue('--font-pixel').trim() || 'monospace';
      const secondaryFont = 'Menlo, Consolas, monospace';
      context.textAlign = 'center';
      context.textBaseline = 'middle';
      context.fillStyle = '#ffffff';
      context.font = `bold 32px ${pixelFont}`;
      context.fillText('TECHNORA 4.0', 240, 48);

      const mascot = [
        '..X.....X..',
        '...X...X...',
        '..XXXXXXX..',
        '.XX.XXX.XX.',
        'XXXXXXXXXXX',
        'X.XXXXXXX.X',
        'X.X.....X.X',
        '...XX.XX...',
      ];
      const pixelSize = 8.5;
      const mascotLeft = 240 - (11 * pixelSize) / 2;
      mascot.forEach((row, rowIndex) => {
        [...row].forEach((pixel, columnIndex) => {
          if (pixel !== 'X') return;
          context.fillStyle = rowIndex < 2 ? '#cbf838' : '#ffffff';
          context.fillRect(mascotLeft + columnIndex * pixelSize, 83 + rowIndex * pixelSize, pixelSize, pixelSize);
        });
      });

      context.font = `bold 14px ${secondaryFont}`;
      context.fillStyle = '#cbf838';
      context.fillText('THE NATIONAL STAGE', 240, 182);

      const paragraphs = [
        'TECHNORA 4.0 is a national-level technology fest organized by the Departments of BCA, Computer Science, and AI at SAFI Institute of Advanced Study (SIAS), Vazhayur.',
        'Where the pixel meets the future. Two departments, three programmes, one national-level stage to learn, compete, collaborate & connect.',
        'Bringing students across Kerala together to explore tech, showcase talent & learn via hackathons, gaming, creative events & AI workshops.',
      ];
      context.fillStyle = '#ffffff';
      context.textAlign = 'left';
      context.textBaseline = 'top';
      const wrapParagraph = (paragraph: string) => {
        const words = paragraph.split(' ');
        const lines: string[][] = [];
        let line: string[] = [];
        for (const word of words) {
          const candidate = [...line, word];
          if (line.length > 0 && context.measureText(candidate.join(' ')).width > 420) {
            lines.push(line);
            line = [word];
          } else {
            line = candidate;
          }
        }
        if (line.length > 0) lines.push(line);
        return lines;
      };

      // Size the copy against the space above the date panel using the device's font.
      const dateTop = 500;
      const paragraphGap = 10;
      let lineY = 204;
      const available = dateTop - 14 - lineY - paragraphGap * (paragraphs.length - 1);
      let fontSize = 16.5;
      let wrapped: string[][][];
      let lineHeight: number;
      do {
        context.font = `bold ${fontSize}px ${secondaryFont}`;
        wrapped = paragraphs.map(wrapParagraph);
        const count = wrapped.reduce((sum, lines) => sum + lines.length, 0);
        lineHeight = Math.min(22, available / count);
        if (lineHeight >= fontSize * 1.18) break;
        fontSize -= 0.5;
      } while (fontSize > 0);

      for (const lines of wrapped) {
        lines.forEach((row, rowIndex) => {
          const isLastLine = rowIndex === lines.length - 1;
          if (isLastLine || row.length === 1) {
            context.fillText(row.join(' '), 30, lineY);
          } else {
            const wordWidth = row.reduce((sum, word) => sum + context.measureText(word).width, 0);
            // Keep justification readable by limiting stretched spaces, then left-align
            // short rows instead of leaving oversized gaps between words.
            const gap = (420 - wordWidth) / (row.length - 1);
            if (gap > fontSize * 0.9) {
              context.fillText(row.join(' '), 30, lineY);
              lineY += lineHeight;
              return;
            }
            let x = 30;
            row.forEach((word) => {
              context.fillText(word, x, lineY);
              x += context.measureText(word).width + gap;
            });
          }
          lineY += lineHeight;
        });
        lineY += paragraphGap;
      }

      context.fillStyle = '#17003a';
      context.fillRect(36, dateTop, 408, 90);
      context.strokeStyle = '#7c4dff';
      context.lineWidth = 1;
      context.strokeRect(36, dateTop, 408, 90);
      context.strokeStyle = '#cbf838';
      context.lineWidth = 1.6;
      context.beginPath();
      context.moveTo(33, 510);
      context.lineTo(29, 510);
      context.lineTo(29, 580);
      context.lineTo(33, 580);
      context.moveTo(447, 510);
      context.lineTo(451, 510);
      context.lineTo(451, 580);
      context.lineTo(447, 580);
      context.stroke();

      const calendarX = 62;
      const calendarY = 530;
      context.fillStyle = '#cbf838';
      context.strokeStyle = '#cbf838';
      context.lineWidth = 2;
      context.strokeRect(calendarX, calendarY, 30, 29);
      context.fillRect(calendarX, calendarY + 7, 30, 2);
      context.fillRect(calendarX + 7, calendarY - 4, 2, 8);
      context.fillRect(calendarX + 21, calendarY - 4, 2, 8);
      context.fillRect(calendarX + 6, calendarY + 13, 4, 4);
      context.fillRect(calendarX + 14, calendarY + 13, 4, 4);
      context.fillRect(calendarX + 22, calendarY + 13, 4, 4);
      context.fillRect(calendarX + 6, calendarY + 21, 4, 4);
      context.fillRect(calendarX + 14, calendarY + 21, 4, 4);

      context.textAlign = 'center';
      context.fillStyle = '#cbf838';
      context.font = `bold 18px ${pixelFont}`;
      context.fillText('EVENT DATES', 258, 522);
      context.fillStyle = '#ffffff';
      context.font = `bold 15px ${pixelFont}`;
      context.fillText('11 & 12 JANUARY 2027', 258, 556);
      context.fillStyle = '#cbf838';
      context.fillRect(408, 506, 2, 18);
      context.fillRect(400, 514, 18, 2);
      context.fillRect(420, 526, 3, 3);
      return;
    }
    canvas.width = source.width;
    canvas.height = source.height;
    context.drawImage(source, 0, 0);
  }, [source, centerColumnOnly]);

  return <canvas ref={canvasRef} className={className ?? 'block h-auto w-full'} aria-hidden="true" />;
}

function HistorySlide({ poster, index, progress, reduced }: {
  poster: HTMLCanvasElement;
  index: number;
  progress: MotionValue<number>;
  reduced: boolean;
}) {
  // Wrap at the back of the four-card stack, where the poster is invisible.
  const offset = useTransform(progress, value => {
    const distance = index - value;
    return distance - 4 * Math.round(distance / 4);
  });
  const x = useTransform(offset, distance => `${distance * 48}%`);
  const y = useTransform(offset, distance => Math.abs(distance) * 10);
  const rotate = useTransform(offset, distance => distance * 8);
  const scale = useTransform(offset, distance => 1 - Math.abs(distance) * 0.16);
  const opacity = useTransform(offset, [-2, -1.5, 1.5, 2], [0, 1, 1, 0]);
  const zIndex = useTransform(offset, distance => Math.round(100 - Math.abs(distance) * 10));

  return (
    <motion.article
      aria-label={`TECHNORA ${4 - index}.0 history card`}
      className="pointer-events-none absolute inset-0"
      style={{ x, y, rotate: reduced ? 0 : rotate, scale, opacity, zIndex }}
    >
      <HistoryPoster source={poster} centerColumnOnly={index === 0} />
    </motion.article>
  );
}

function HistoryStack({ posters, revision }: { posters: HTMLCanvasElement[]; revision: number }) {
  const progress = useMotionValue(0);
  const start = useRef(0);
  const reduced = useReducedMotion() === true;

  const settle = (target: number) => {
    progress.stop();
    if (reduced) progress.set(target);
    else animate(progress, target, { type: 'spring', stiffness: 200, damping: 30, mass: 1 });
  };

  return (
    <motion.div
      role="group"
      aria-label="TECHNORA editions"
      tabIndex={0}
      className="relative -mx-4 isolate touch-pan-y select-none overflow-clip py-3"
      drag="x"
      dragConstraints={{ left: 0, right: 0 }}
      dragElastic={0}
      dragMomentum={false}
      onDragStart={() => {
        progress.stop();
        start.current = progress.get();
      }}
      onDrag={(_, info) => progress.set(start.current - info.offset.x / 180)}
      onDragEnd={(event, info) => {
        const shift = event.type === 'pointercancel' ? 0 :
          Math.round(-info.offset.x / 120 - info.velocity.x / 500);
        settle(Math.round(start.current) + Math.max(-3, Math.min(3, shift)));
      }}
      onKeyDown={event => {
        if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
        event.preventDefault();
        settle(Math.round(progress.get()) + (event.key === 'ArrowRight' ? 1 : -1));
      }}
    >
      <div className="relative mx-auto aspect-[24/31] w-[70vw] max-w-[340px]">
        {posters.map((poster, index) => (
          <HistorySlide
            key={`${index}-${revision}`}
            poster={poster}
            index={index}
            progress={progress}
            reduced={reduced}
          />
        ))}
      </div>
    </motion.div>
  );
}

interface SpacePlanetsSectionProps {
  active: boolean;
  onChapterChange?: (idx: number) => void;
  eventsUnlocked?: boolean;
  onNavigateSponsorship?: () => void;
}

const SECTION_IDS = ['events', 'sponsorship', 'contact'] as const;

export const SpacePlanetsSection = memo(function SpacePlanetsSection({
  active,
  onChapterChange,
  eventsUnlocked = false,
  onNavigateSponsorship,
}: SpacePlanetsSectionProps) {
  const sectionRef = useRef<HTMLElement | null>(null);
  const spaceCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const [revealed, setRevealed] = useState<Record<string, boolean>>({ events: true });
  const [historyPosters, setHistoryPosters] = useState<HTMLCanvasElement[]>([]);
  const [historyPosterRevision, setHistoryPosterRevision] = useState(0);

  useEffect(() => {
    const syncPosters = () => {
      setHistoryPosters(getHistoryCardCanvases());
      setHistoryPosterRevision((revision) => revision + 1);
    };
    syncPosters();
    window.addEventListener(HISTORY_CARDS_READY_EVENT, syncPosters);
    return () => window.removeEventListener(HISTORY_CARDS_READY_EVENT, syncPosters);
  }, []);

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
      { rootMargin: '-35% 0px -35% 0px', threshold: 0 }
    );

    elements.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [onChapterChange]);

  // Realistic deep-space Milky Way starfield, layered nebula & shooting stars
  useEffect(() => {
    if (!active) return;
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
      const desktop = width >= 640;
      // Wide canvases spread the overlapping clouds across most of the viewport.
      if (desktop) ctx.globalAlpha = 0.65;
      const bandShift = (scrollOffset * 0.03) % (height * 0.4);
      const mw = ctx.createLinearGradient(0, height * 0.85 - bandShift, width, height * 0.12 - bandShift);
      mw.addColorStop(0, 'rgba(30, 27, 75, 0)');
      mw.addColorStop(0.35, 'rgba(72, 20, 128, 0.22)');
      mw.addColorStop(0.52, 'rgba(112, 36, 176, 0.28)');
      mw.addColorStop(0.68, desktop ? 'rgba(68, 28, 102, 0.15)' : 'rgba(35, 75, 168, 0.19)');
      mw.addColorStop(1, 'rgba(2, 0, 8, 0)');
      ctx.fillStyle = mw;
      ctx.fillRect(0, 0, width, height);

      const neb1Y = ((height * 0.28 - scrollOffset * 0.05) % (height + 400));
      const g1 = ctx.createRadialGradient(width * 0.26, neb1Y, 10, width * 0.26, neb1Y, width * 0.44);
      g1.addColorStop(0, 'rgba(132, 54, 255, 0.26)');
      g1.addColorStop(0.45, 'rgba(74, 24, 142, 0.16)');
      g1.addColorStop(1, 'rgba(2, 0, 8, 0)');
      ctx.fillStyle = g1;
      ctx.fillRect(0, 0, width, height);

      const neb2Y = height * 0.72 - ((scrollOffset * 0.035) % (height * 0.5));
      const g2 = ctx.createRadialGradient(width * 0.74, neb2Y, 10, width * 0.74, neb2Y, width * 0.4);
      g2.addColorStop(0, desktop ? 'rgba(77, 29, 112, 0.16)' : 'rgba(38, 92, 210, 0.22)');
      g2.addColorStop(0.5, 'rgba(104, 36, 168, 0.14)');
      g2.addColorStop(1, 'rgba(2, 0, 8, 0)');
      ctx.fillStyle = g2;
      ctx.fillRect(0, 0, width, height);

      // Keep the cool edge faint on larger screens.
      const neb3Y = height * 0.46 + Math.sin(t * 0.12) * height * 0.08;
      const g3 = ctx.createRadialGradient(width * 0.82, neb3Y, 0, width * 0.82, neb3Y, width * 0.32);
      g3.addColorStop(0, desktop ? 'rgba(54, 40, 98, 0.09)' : 'rgba(25, 126, 190, 0.16)');
      g3.addColorStop(0.42, desktop ? 'rgba(58, 30, 92, 0.06)' : 'rgba(55, 48, 156, 0.12)');
      g3.addColorStop(1, 'rgba(2, 0, 8, 0)');
      ctx.fillStyle = g3;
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
      rafId = requestAnimationFrame(render);
    };
    render();

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
      window.removeEventListener('scroll', onScroll);
    };
  }, [active]);

  return (
    <section
      ref={sectionRef}
      id="space-planets"
      aria-label="Technora 4.0 Festival Sections"
      className="relative w-full overflow-x-clip bg-[#03000a]"
    >
      {/* Static deep-space backdrop for the Events page */}
      <div className="sticky top-0 h-[100svh] w-full overflow-hidden pointer-events-none">
        <canvas ref={spaceCanvasRef} className="h-full w-full block" aria-hidden="true" />
      </div>

      <div className="relative z-10 -mt-[100svh] w-full">
        {/* 01. EVENTS — Full-Screen Horizontal Gallery Walk */}
        <div
          id="events"
          className="scroll-mt-0 relative w-full h-[100dvh] min-h-[540px] sm:min-h-[590px] flex flex-col pt-[150px] sm:pt-[84px] pb-[max(1rem,env(safe-area-inset-bottom))] overflow-hidden touch-pan-y touch-pinch-zoom"
        >
          <div className="hidden sm:block text-center shrink-0 px-4">
            <h2
              className="text-xl sm:text-3xl font-bold uppercase tracking-wide text-white"
              style={{ fontFamily: 'var(--font-pixel)' }}
            >
              EVENTS &amp; COMPETITIONS
            </h2>
            <p className="mt-1 text-xs sm:text-sm text-white/75">
              Click the card to view more details.
            </p>
          </div>

          <div className="absolute inset-x-0 top-[72px] z-20 px-4 text-center sm:hidden pointer-events-none">
            <h2 className="text-lg min-[380px]:text-xl font-black uppercase tracking-wide text-white" style={{ fontFamily: 'var(--font-pixel)' }}>
              EVENTS &amp; COMPETITIONS
            </h2>
            <p className="mt-1 text-sm text-white/80">Click the card to view more details.</p>
          </div>

          <div className="flex-1 min-h-0 flex flex-col w-full">
            <EventDirectoryCarousel
              onNavigateSponsorship={onNavigateSponsorship}
              horizontalOnly={eventsUnlocked}
            />
          </div>

          <div className="absolute z-30 left-1/2 -translate-x-1/2 bottom-[max(1.25rem,env(safe-area-inset-bottom))] flex sm:bottom-6 sm:items-center">
            <Link
              href="/register"
              className="group relative inline-flex items-center gap-2 rounded-xl border-2 border-[#cbf838] bg-[#17003a]/90 px-3 sm:px-5 py-1.5 text-xs font-extrabold uppercase tracking-[0.16em] text-[#cbf838] shadow-[0_0_18px_rgba(203,248,56,0.35)] hover:bg-[#cbf838] hover:text-[#17003a] active:scale-95 transition-all"
              style={{ fontFamily: 'var(--font-secondary)' }}
            >
              <span
                aria-hidden="true"
                className="pointer-events-none absolute left-1.5 top-1.5 h-1.5 w-1.5 border-l border-t border-[#cbf838]/70 group-hover:border-[#17003a]/60"
              />
              <span
                aria-hidden="true"
                className="pointer-events-none absolute right-1.5 top-1.5 h-1.5 w-1.5 border-r border-t border-[#cbf838]/70 group-hover:border-[#17003a]/60"
              />
              <span
                aria-hidden="true"
                className="pointer-events-none absolute left-1.5 bottom-1.5 h-1.5 w-1.5 border-l border-b border-[#cbf838]/70 group-hover:border-[#17003a]/60"
              />
              <span
                aria-hidden="true"
                className="pointer-events-none absolute right-1.5 bottom-1.5 h-1.5 w-1.5 border-r border-b border-[#cbf838]/70 group-hover:border-[#17003a]/60"
              />
              <LayoutGrid className="h-4 w-4" />
              <span>VIEW ALL</span>
            </Link>
          </div>
        </div>

        <div
          className={
            eventsUnlocked
              ? 'mx-auto max-w-[1160px] px-4 sm:px-8 lg:px-10 pt-20 sm:pt-28 pb-12 sm:pb-24 space-y-10 sm:space-y-20'
              : 'hidden'
          }
        >

        {eventsUnlocked && <StageReels />}

        {/* SPONSORSHIP */}
        <div
          id="sponsorship"
          className={`scroll-mt-28 flex justify-center transition-all duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] ${
            revealed.sponsorship
              ? 'opacity-100 translate-y-0 scale-100'
              : 'opacity-0 translate-y-12 scale-[0.98]'
          }`}
        >
          <div className="w-full max-w-[920px] rounded-xl sm:rounded-2xl border border-[#5c388f] bg-[#17003a]/90 p-5 sm:p-8 shadow-[0_0_40px_rgba(92,56,143,0.35)]">
            <div className="mb-6 text-center">
              <div className="flex items-center justify-center text-[#cbf838]">
                <span
                  className="text-xs font-bold uppercase tracking-[0.24em]"
                  style={{ fontFamily: 'var(--font-secondary)' }}
                >
                  SPONSORSHIP
                </span>
              </div>
              <h2
                className="mt-1.5 text-2xl sm:text-3xl font-bold uppercase tracking-wide text-white"
                style={{ fontFamily: 'var(--font-pixel)' }}
              >
                PARTNER WITH TECHNORA 4.0
              </h2>
              <p
                className="mx-auto mt-2 max-w-2xl text-xs font-bold leading-relaxed text-white/80"
                style={{ fontFamily: 'var(--font-secondary)' }}
              >
                Connect your brand with 2,500+ tech builders, gamers, and student innovators across Malabar and beyond.
              </p>
            </div>

            <div className="flex flex-wrap items-center justify-center gap-3">
              <a
                href="/technora-4-sponsorship-deck.pdf"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-xl border-2 border-[#cbf838] bg-[#cbf838] px-5 py-2.5 text-xs font-bold uppercase tracking-[0.18em] text-[#17003a] hover:bg-transparent hover:text-[#cbf838] transition-colors"
                style={{ fontFamily: 'var(--font-pixel)' }}
              >
                <FileText className="h-4 w-4" />
                <span>SPONSORSHIP DECK</span>
              </a>
              <a
                href="tel:+917736382182"
                className="inline-flex items-center gap-2 rounded-xl border border-[#5c388f] bg-[#0d0321]/90 px-4 py-2.5 text-xs font-bold text-white/90 hover:border-[#cbf838] hover:text-[#cbf838] transition-colors"
                style={{ fontFamily: 'var(--font-secondary)' }}
              >
                <Phone className="h-3.5 w-3.5 text-[#cbf838]" />
                <span>7736382182</span>
              </a>
              <a
                href="mailto:technora@siasindia.org?subject=Technora%204.0%20Sponsorship%20Inquiry"
                className="inline-flex items-center gap-2 rounded-xl border border-[#5c388f] bg-[#0d0321]/90 px-4 py-2.5 text-xs font-bold text-white/90 hover:border-[#cbf838] hover:text-[#cbf838] transition-colors"
                style={{ fontFamily: 'var(--font-secondary)' }}
              >
                <Mail className="h-3.5 w-3.5 text-[#cbf838]" />
                <span>technora@siasindia.org</span>
              </a>
            </div>
          </div>
        </div>

        {/* Edition history uses the same swipeable poster cards on every screen size. */}
        <div className="w-full py-6" aria-label="TECHNORA history cards, swipe to explore">
          <p
            className="mb-4 text-center text-xl sm:text-2xl font-bold uppercase tracking-[0.24em] text-[#cbf838]"
            style={{ fontFamily: 'var(--font-pixel)' }}
          >
            HISTORY
          </p>
          <HistoryStack posters={historyPosters} revision={historyPosterRevision} />
        </div>

        <section className="mx-auto w-full max-w-3xl px-4 pb-8" aria-labelledby="mobile-about-title">
          <div className="border border-[#5c388f] bg-[#100523]/90 p-5 sm:p-8">
            <p className="text-xs font-bold uppercase tracking-[0.22em] text-[#cbf838]" style={{ fontFamily: 'var(--font-secondary)' }}>
              ABOUT US
            </p>
            <h2 id="mobile-about-title" className="mt-2 text-xl font-bold uppercase leading-tight text-white" style={{ fontFamily: 'var(--font-pixel)' }}>
              TECHNORA 4.0
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-white/80" style={{ fontFamily: 'var(--font-secondary)' }}>
              TECHNORA 4.0 is a national-level technology fest organized by the Departments of BCA, Computer Science, and AI at SAFI Institute of Advanced Study (SIAS), Vazhayur. Bringing students together to explore technology, showcase talent, and learn through hackathons, gaming, creative events, and AI workshops.
            </p>
            <div className="mt-5 grid gap-4 border-t border-[#5c388f]/60 pt-4">
              <div>
                <h3 className="text-sm font-bold uppercase tracking-wider text-[#cbf838]" style={{ fontFamily: 'var(--font-pixel)' }}>OUR MISSION</h3>
                <p className="mt-1 text-sm leading-relaxed text-white/80" style={{ fontFamily: 'var(--font-secondary)' }}>
                  To provide students with opportunities to learn, compete, collaborate, and develop practical skills through technology and creativity.
                </p>
              </div>
              <div>
                <h3 className="text-sm font-bold uppercase tracking-wider text-[#cbf838]" style={{ fontFamily: 'var(--font-pixel)' }}>OUR VISION</h3>
                <p className="mt-1 text-sm leading-relaxed text-white/80" style={{ fontFamily: 'var(--font-secondary)' }}>
                  To grow TECHNORA into a leading national-level student technology fest, inspiring innovation, encouraging talent, and bringing young minds together.
                </p>
              </div>
            </div>
          </div>
        </section>

        </div>
      </div>
    </section>
  );
});
