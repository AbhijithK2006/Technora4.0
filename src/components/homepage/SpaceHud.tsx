"use client";

import { useRef, useState } from 'react';
import { ArrowUpRight, CalendarDays, ChevronDown, Handshake, History, House, Mail, X } from 'lucide-react';
import styles from './SpaceHud.module.css';
import Link from 'next/link';
import { TechnoraPixelMascot } from './TechnoraIcons';

export interface SectionStep {
  id: string;
  index: string;
  label: string;
  sector: string;
}

export const TECHNORA_SECTIONS: SectionStep[] = [
  { id: 'home', index: '01', label: 'Orbit', sector: 'Outer Space' },
  { id: 'game', index: '02', label: 'Arcade Core', sector: 'Inside UFO' },
];

interface SpaceHudProps {
  activeSection: number;
  scrollProgress: number;
  inNormalSite?: boolean;
  planetChapter?: number;
  onNavigate?: (id: string) => void;
}

const RULER_TICKS = 25;

const sectionIcons = {
  HOME: House, HISTORY: History, EVENTS: CalendarDays, SPONSORSHIP: Handshake, CONTACT: Mail,
};

export function SpaceHud({
  activeSection,
  scrollProgress,
  inNormalSite = false,
  planetChapter = 0,
  onNavigate,
}: SpaceHudProps) {
  const [navOpen, setNavOpen] = useState(false);
  const menu = useRef<HTMLDialogElement>(null);
  const currentSector = TECHNORA_SECTIONS[activeSection] || TECHNORA_SECTIONS[0];
  const clamped = Math.min(1, Math.max(0, scrollProgress));
  const altitudeKm = Math.max(0, Math.round((1 - clamped) * 420));
  const heroOnlyOpacity = Math.max(0, 1 - clamped * 5.5);
  const showHeroOnly = heroOnlyOpacity > 0.02;
  const currentPageLabel = inNormalSite
    ? ['EVENTS', 'SPONSORSHIP', 'CONTACT'][planetChapter] ?? 'EVENTS'
    : clamped >= 0.72
      ? 'HISTORY'
      : 'HOME';
  const SectionIcon = sectionIcons[currentPageLabel as keyof typeof sectionIcons];

  return (
    <>
      <button
        type="button"
        aria-haspopup="dialog"
        aria-expanded={navOpen}
        aria-controls="flight-menu"
        aria-label={`Open navigation menu, current section ${currentPageLabel}`}
        className={styles.trigger}
        onClick={() => {
          menu.current?.showModal();
          setNavOpen(true);
        }}
      >
        <span className={styles.rail} aria-hidden="true"><i /></span>
        <span className={styles.core} data-section={currentPageLabel}>
          <svg className={styles.frame} viewBox="0 0 300 60" preserveAspectRatio="none" aria-hidden="true">
            <path d="M34 1H266Q276 1 282 8L297 25Q301 30 297 35L282 52Q276 59 266 59H34Q24 59 18 52L3 35Q-1 30 3 25L18 8Q24 1 34 1Z"
              fill="#0b0519" fillOpacity=".93" stroke="#8051cb" strokeWidth="1.8" />
            <path d="M15 12L3 26Q0 30 3 34L10 42M291 19L297 26Q300 30 297 34L285 48"
              stroke="#dcff41" strokeWidth="2.6" fill="none" />
          </svg>
          <span className={styles.coreContent}>
            <SectionIcon className={styles.sectionIcon} strokeWidth={1.5} aria-hidden="true" />
            {currentPageLabel === 'HISTORY' ? (
              <span className={styles.coreLabel}>
                <span className="sm:hidden">ENTRY</span>
                <span className="hidden sm:inline">HISTORY</span>
              </span>
            ) : <span className={styles.coreLabel}>{currentPageLabel}</span>}
          </span>
        </span>
        <span className={styles.rail} aria-hidden="true"><i /></span>
        <ChevronDown className={styles.chevron} aria-hidden="true" />
      </button>

      <dialog
        ref={menu}
        id="flight-menu"
        className={styles.menu}
        aria-label="TECHNORA navigation"
        onClose={() => setNavOpen(false)}
      >
        <div className={styles.deck}>
          <header className="flex items-center justify-between gap-3">
            <span className="font-pixel text-lg tracking-widest sm:text-2xl">
              TECHNORA <span className="text-[#cbf838]">4.0</span>
            </span>
            <button type="button" className={styles.close} onClick={() => menu.current?.close()}>
              CLOSE <X size={18} aria-hidden="true" />
            </button>
          </header>
          <div className={styles.content}>
            <div className={styles.orbit} aria-hidden="true">
              <TechnoraPixelMascot className="w-[38%] text-[#cbf838]" />
            </div>
            <nav aria-label="Primary navigation" className={styles.links}>
              {['Home', 'Events', 'Sponsorship', 'Contact'].map((label, index) => {
                const id = label.toLowerCase();
                const current = inNormalSite ? index === planetChapter + 1 : index === 0;
                return (
                  <button
                    key={id}
                    type="button"
                    aria-current={current ? 'location' : undefined}
                    onClick={() => {
                      menu.current?.close();
                      onNavigate?.(id);
                    }}
                  >
                    <small>0{index + 1}</small>
                    {label}
                    <ArrowUpRight aria-hidden="true" />
                  </button>
                );
              })}
              <Link href="/register" onClick={() => menu.current?.close()}>
                REGISTER NOW <ArrowUpRight size={20} aria-hidden="true" />
              </Link>
            </nav>
          </div>
        </div>
        <div className={styles.hatch} aria-hidden="true" />
      </dialog>

      {/* Extreme Top-Right Neon Cyber-HUD "REGISTER NOW" Button (Desktop / Tablet) */}
      <Link
        href="/register"
        aria-label="Register Now for Technora 4.0"
        className="hidden sm:block fixed top-2.5 right-5 z-40 pointer-events-auto cursor-pointer group focus:outline-none"
      >
        <div className="relative w-[124px] sm:w-[176px] transition-transform duration-150 group-hover:scale-[1.04] group-active:scale-[0.98]">
          <svg
            viewBox="0 0 220 56"
            fill="none"
            className="w-full h-auto drop-shadow-[0_0_14px_rgba(103,232,249,0.35)] group-hover:drop-shadow-[0_0_20px_rgba(203,248,56,0.5)] transition-all duration-150"
            aria-hidden="true"
          >
            <defs>
              <linearGradient id="reg-btn-grad" x1="0" y1="0" x2="220" y2="56" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stopColor="#67e8f9" />
                <stop offset="50%" stopColor="#a855f7" />
                <stop offset="100%" stopColor="#67e8f9" />
              </linearGradient>
            </defs>

            {/* Chamfered dark backing */}
            <polygon
              points="18,8 202,8 212,18 212,38 202,48 18,48 8,38 8,18"
              fill="#17003a"
              fillOpacity="0.92"
            />

            {/* Outer neon cyan-purple frame */}
            <polygon
              points="18,8 202,8 212,18 212,38 202,48 18,48 8,38 8,18"
              stroke="url(#reg-btn-grad)"
              strokeWidth="1.8"
              fill="none"
            />

            {/* Inner subtle frame */}
            <polygon
              points="21,12 199,12 207,20 207,36 199,44 21,44 13,36 13,20"
              stroke="#67e8f9"
              strokeOpacity="0.4"
              strokeWidth="1"
              fill="none"
            />

            {/* Top-left & bottom-right Neon Lime corner brackets */}
            <polyline
              points="4,28 4,15 15,4 42,4"
              stroke="#cbf838"
              strokeWidth="2.5"
              fill="none"
            />
            <polyline
              points="178,52 205,52 216,41 216,28"
              stroke="#cbf838"
              strokeWidth="2.5"
              fill="none"
            />

            {/* Top & bottom diagonal hazard ticks */}
            <line x1="48" y1="6" x2="52" y2="2" stroke="#67e8f9" strokeOpacity="0.7" strokeWidth="1.5" />
            <line x1="54" y1="6" x2="58" y2="2" stroke="#67e8f9" strokeOpacity="0.7" strokeWidth="1.5" />
            <line x1="60" y1="6" x2="64" y2="2" stroke="#67e8f9" strokeOpacity="0.7" strokeWidth="1.5" />
            <line x1="156" y1="54" x2="160" y2="50" stroke="#67e8f9" strokeOpacity="0.7" strokeWidth="1.5" />
            <line x1="162" y1="54" x2="166" y2="50" stroke="#67e8f9" strokeOpacity="0.7" strokeWidth="1.5" />
            <line x1="168" y1="54" x2="172" y2="50" stroke="#67e8f9" strokeOpacity="0.7" strokeWidth="1.5" />

            {/* Glowing Play Triangle */}
            <polygon points="24,22 34,28 24,34" fill="#ffffff" />
          </svg>

          <span
            className="absolute inset-0 flex items-center justify-center pl-3.5 sm:pl-4 text-[9px] sm:text-[13px] font-bold uppercase tracking-[0.1em] sm:tracking-[0.12em] text-white"
            style={{ fontFamily: 'var(--font-pixel)' }}
          >
            REGISTER NOW
          </span>
        </div>
      </Link>

      <aside
        aria-label="Space Altitude Ruler"
        className={`fixed right-5 top-[43%] z-30 hidden -translate-y-1/2 lg:flex flex-col items-end gap-3 pointer-events-none select-text transition-opacity duration-300 ${
          inNormalSite ? 'opacity-0' : 'opacity-100'
        }`}
      >
        <div className="text-right font-mono-tabular text-[11px] leading-tight">
          <div className="text-[#cbf838] uppercase tracking-wider">
            {currentSector.sector}
          </div>
          <div className="text-white/75">{String(altitudeKm).padStart(3, '0')} km</div>
        </div>

        {/* Vertical "SAFI · INDIA" label + Full-height graduated space altitude ruler */}
        <div className="relative flex h-[48vh] items-center gap-4 pr-1">
          {showHeroOnly && (
            <span
              className="font-mono-tabular whitespace-nowrap text-sm xl:text-base font-bold uppercase tracking-[0.55em] text-white/85 [writing-mode:vertical-rl] pointer-events-auto select-text transition-opacity duration-150"
              style={{ opacity: heroOnlyOpacity }}
            >
              SAFI · INDIA
            </span>
          )}

          <div className="relative flex h-full items-stretch">
          {/* Graduated tick marks */}
          <div className="flex h-full flex-col justify-between items-end pr-2.5">
            {Array.from({ length: RULER_TICKS }).map((_, idx) => {
              const isMajor = idx % 6 === 0;
              const tickRatio = idx / (RULER_TICKS - 1);
              const isPassed = tickRatio <= clamped + 0.015;
              const kmLabel = Math.round((1 - tickRatio) * 420);

              return (
                <div key={idx} className="flex items-center gap-2">
                  {isMajor && (
                    <span
                      className={`font-mono-tabular text-[9px] leading-none transition-colors duration-150 ${isPassed ? 'text-[#cbf838]/90' : 'text-white/35'
                        }`}
                    >
                      {String(kmLabel).padStart(3, '0')}
                    </span>
                  )}
                  <span
                    className={`block h-px transition-colors duration-150 ${isMajor ? 'w-3.5' : 'w-2'
                      } ${isPassed ? 'bg-[#cbf838]' : 'bg-[#5c388f]/75'
                      }`}
                  />
                </div>
              );
            })}
          </div>

          {/* Continuous vertical ruler spine + active fill */}
          <div className="relative w-[2px] h-full bg-[#3c206a]/80">
            <div
              className="absolute top-0 left-0 w-full bg-[#cbf838] origin-top"
              style={{
                height: '100%',
                transform: `scaleY(${Math.max(0.02, clamped)})`,
              }}
            />
            {/* Active altitude pointer needle */}
            <span
              className="absolute -left-2 h-[2px] w-4 bg-[#cbf838] shadow-[0_0_8px_#cbf838]"
              style={{
                top: `calc(${clamped * 100}% - 1px)`,
              }}
            />
          </div>
          </div>
        </div>
      </aside>

      {/* Bottom-Right Sci-Fi HUD Game Launch Button (Desktop / Tablet hero only) */}
      {showHeroOnly && (
        <Link
          href="/game"
          aria-label="Play Technora Runner Game"
          style={{ opacity: heroOnlyOpacity }}
          className="hidden sm:block fixed bottom-4 right-4 z-30 pointer-events-auto cursor-pointer select-none w-[200px] sm:w-[232px] xl:w-[256px] transition-all duration-150 hover:scale-[1.04] active:scale-[0.98] focus:outline-none group"
        >
        <div className="relative w-full">
          <svg
            viewBox="0 0 280 148"
            fill="none"
            className="w-full h-auto drop-shadow-[0_0_16px_rgba(92,56,143,0.55)] group-hover:drop-shadow-[0_0_22px_rgba(203,248,56,0.45)] transition-all duration-150"
            aria-hidden="true"
          >
            <defs>
              <pattern
                id="game-btn-scanlines"
                width="4"
                height="4"
                patternUnits="userSpaceOnUse"
              >
                <line
                  x1="0"
                  y1="0"
                  x2="4"
                  y2="0"
                  stroke="#5c388f"
                  strokeOpacity="0.22"
                  strokeWidth="1"
                />
              </pattern>
            </defs>

            {/* Main chamfered dark space backing */}
            <polygon
              points="22,18 90,18 102,8 178,8 190,18 258,18 270,30 270,118 258,130 194,130 182,140 98,140 86,130 22,130 10,118 10,30"
              fill="#17003a"
              fillOpacity="0.94"
            />
            <polygon
              points="22,18 90,18 102,8 178,8 190,18 258,18 270,30 270,118 258,130 194,130 182,140 98,140 86,130 22,130 10,118 10,30"
              fill="url(#game-btn-scanlines)"
            />

            {/* Outer purple chamfered frame */}
            <polygon
              points="22,18 90,18 102,8 178,8 190,18 258,18 270,30 270,118 258,130 194,130 182,140 98,140 86,130 22,130 10,118 10,30"
              stroke="#5c388f"
              strokeWidth="2"
              fill="none"
            />

            {/* Inner subtle purple border */}
            <polygon
              points="26,28 254,28 262,36 262,112 254,120 26,120 18,112 18,36"
              stroke="#5c388f"
              strokeOpacity="0.7"
              strokeWidth="1.2"
              fill="none"
            />

            {/* Four Neon Lime corner brackets */}
            <polyline
              points="6,46 6,24 20,12 50,12"
              stroke="#cbf838"
              strokeWidth="2.5"
              fill="none"
            />
            <polyline
              points="230,12 260,12 274,24 274,46"
              stroke="#cbf838"
              strokeWidth="2.5"
              fill="none"
            />
            <polyline
              points="6,102 6,124 20,136 50,136"
              stroke="#cbf838"
              strokeWidth="2.5"
              fill="none"
            />
            <polyline
              points="230,136 260,136 274,124 274,102"
              stroke="#cbf838"
              strokeWidth="2.5"
              fill="none"
            />

            {/* Top-center ARCADE badge */}
            <polygon
              points="96,8 184,8 192,18 184,27 96,27 88,18"
              fill="#17003a"
              stroke="#5c388f"
              strokeWidth="1.5"
            />
            <polygon points="103,14 109,17.5 103,21" fill="#cbf838" />
            <polygon points="177,14 171,17.5 177,21" fill="#cbf838" />
            <text
              x="140"
              y="20.5"
              textAnchor="middle"
              fill="#cbf838"
              fontSize="10.5"
              fontWeight="bold"
              letterSpacing="2"
              fontFamily="var(--font-pixel)"
            >
              ARCADE
            </text>

            {/* Telemetry & sparkle details */}
            <text
              x="28"
              y="39"
              fill="#5c388f"
              fontSize="7"
              fontFamily="var(--font-secondary)"
            >
              PRESS START
            </text>
            <line x1="224" y1="36" x2="250" y2="36" stroke="#5c388f" strokeWidth="2" />
            <line x1="234" y1="41" x2="250" y2="41" stroke="#5c388f" strokeWidth="1.5" />
            <path d="M250 49 L252 53 L256 55 L252 57 L250 61 L248 57 L244 55 L248 53 Z" fill="#cbf838" />
            <path d="M30 96 L32 100 L36 102 L32 104 L30 108 L28 104 L24 102 L28 100 Z" fill="#cbf838" />

            {/* Side chevrons */}
            <polyline points="26,73 30,77 26,81" stroke="#cbf838" strokeWidth="1.5" fill="none" />
            <polyline points="254,73 250,77 254,81" stroke="#cbf838" strokeWidth="1.5" fill="none" />

            {/* Bottom diagonal hazard ticks */}
            <line x1="208" y1="128" x2="214" y2="122" stroke="#5c388f" strokeWidth="2" />
            <line x1="216" y1="128" x2="222" y2="122" stroke="#5c388f" strokeWidth="2" />
            <line x1="224" y1="128" x2="230" y2="122" stroke="#5c388f" strokeWidth="2" />
            <line x1="232" y1="128" x2="238" y2="122" stroke="#5c388f" strokeWidth="2" />

            {/* Bottom-center glowing lime pill */}
            <rect x="116" y="133" width="48" height="4" rx="2" fill="#cbf838" fillOpacity="0.9" />
          </svg>

          {/* Centered Game Button Label */}
          <div className="absolute inset-0 flex flex-col items-center justify-center pt-2">
            <div
              className="text-xl sm:text-2xl xl:text-[26px] font-extrabold tracking-wider leading-none text-white"
              style={{
                fontFamily: 'var(--font-pixel)',
                textShadow: '2px 2px 0 #cbf838, 0 0 12px rgba(203, 248, 56, 0.45)',
              }}
            >
              PLAY GAME
            </div>
            <div
              className="mt-1.5 text-[10px] sm:text-xs font-bold uppercase tracking-[0.2em] text-[#cbf838]"
              style={{
                fontFamily: 'var(--font-secondary)',
              }}
            >
              TECHNORA RUNNER
            </div>
          </div>
        </div>
        </Link>
      )}
    </>
  );
}
