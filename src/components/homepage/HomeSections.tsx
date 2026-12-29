"use client";

import React from 'react';
import { ChevronDown, ChevronLeft, ChevronRight, ArrowUp } from 'lucide-react';
import { TechnoraPixelMascot } from './TechnoraIcons';
import { SpacePlanetsSection } from './SpacePlanetsSection';

interface HomeSectionsProps {
  scrollProgress: number;
  inNormalSite: boolean;
  historyIndex: number;
  onHistoryChange: (nextIndex: number) => void;
  onPlanetChapterChange?: (idx: number) => void;
  onNavigate: (id: string) => void;
}

export function HomeSections({
  scrollProgress,
  inNormalSite,
  historyIndex,
  onHistoryChange,
  onPlanetChapterChange,
  onNavigate,
}: HomeSectionsProps) {
  // 0 -> 1 abduction progress as user scrolls through the first 28% of the page
  const rawAbduct = Math.min(1, Math.max(0, scrollProgress / 0.28));
  const abduct = rawAbduct * rawAbduct * (3 - 2 * rawAbduct);
  const beamSurge = Math.sin(rawAbduct * Math.PI);
  const suckY = -(abduct * 48);
  const suckScaleX = Math.max(0.18, 1 - abduct * 0.8);
  const suckScaleY = 1 + abduct * 0.65;
  const suckOpacity = Math.max(0, 1 - Math.pow(abduct, 1.7));

  const showHistoryControls = scrollProgress >= 0.72 && !inNormalSite;

  return (
    <main className="relative z-10 pointer-events-none">
      {/* =================================================================== */}
      {/* 01. HEADER / HERO — TECHNORA wordmark sucked into UFO beam on scroll */}
      {/* =================================================================== */}
      <section
        id="home"
        className="relative min-h-[100svh] flex flex-col justify-between px-6 pt-6 pb-8 max-w-[1280px] mx-auto"
      >
        {/* Extreme Top-Left Hero Tagline (clear below top HUD bar) */}
        <div
          className={`fixed top-16 left-4 right-4 sm:right-auto sm:top-20 sm:left-6 z-20 max-w-md select-text transition-opacity duration-200 ${
            scrollProgress < 0.18 ? 'pointer-events-auto' : 'pointer-events-none'
          }`}
          style={{ opacity: Math.max(0, 1 - scrollProgress * 5.5) }}
        >
          <p
            className="text-[11px] sm:text-sm font-bold uppercase tracking-[0.2em] sm:tracking-[0.22em] text-[#cbf838]"
            style={{
              fontFamily: 'var(--font-secondary)',
            }}
          >
            A NEW ERA OF TECH &amp; PLAY
          </p>
          <h2
            className="mt-1 sm:mt-1.5 text-2xl sm:text-4xl md:text-5xl font-bold uppercase tracking-[0.06em] leading-none text-white"
            style={{
              fontFamily: 'var(--font-pixel)',
              textShadow: '0 0 18px rgba(255, 255, 255, 0.35)',
            }}
          >
            TECHNORA 4.0
          </h2>
          <p
            className="mt-2 sm:mt-2.5 max-w-[34ch] text-justify text-[11px] sm:text-sm font-bold leading-relaxed text-white/80"
            style={{
              fontFamily: 'var(--font-secondary)',
            }}
          >
            Where the pixel meets the future. Two departments, three programmes, one national-level stage.
          </p>

          {/* Mark The Dates Cyber-Pixel Pill */}
          <div className="relative mt-3 sm:mt-4 inline-flex items-center gap-2.5 sm:gap-3.5 border border-[#5c388f] bg-[#17003a]/85 px-3 py-2 sm:px-4 sm:py-2.5 shadow-[0_0_20px_rgba(92,56,143,0.35)]">
            {/* Left & Right Lime Pixel Brackets */}
            <span
              aria-hidden="true"
              className="pointer-events-none absolute -left-1.5 top-1.5 bottom-1.5 w-1 border-l-2 border-t-2 border-b-2 border-[#cbf838]"
            />
            <span
              aria-hidden="true"
              className="pointer-events-none absolute -right-1.5 top-1.5 bottom-1.5 w-1 border-r-2 border-t-2 border-b-2 border-[#cbf838]"
            />

            {/* Pixel Calendar Icon */}
            <svg
              viewBox="0 0 24 24"
              fill="none"
              className="h-7 w-7 shrink-0 text-[#cbf838]"
              aria-hidden="true"
            >
              <rect x="3" y="5" width="18" height="16" stroke="currentColor" strokeWidth="2" />
              <line x1="3" y1="10" x2="21" y2="10" stroke="currentColor" strokeWidth="2" />
              <rect x="7" y="2" width="2" height="4" fill="currentColor" />
              <rect x="15" y="2" width="2" height="4" fill="currentColor" />
              <rect x="7" y="13" width="2.5" height="2.5" fill="currentColor" />
              <rect x="11" y="13" width="2.5" height="2.5" fill="currentColor" />
              <rect x="15" y="13" width="2.5" height="2.5" fill="currentColor" />
              <rect x="7" y="17" width="2.5" height="2.5" fill="currentColor" />
              <rect x="11" y="17" width="2.5" height="2.5" fill="currentColor" />
            </svg>

            <div className="leading-tight">
              <div
                className="text-[10px] sm:text-[11px] font-bold uppercase tracking-[0.18em] text-[#cbf838]"
                style={{ fontFamily: 'var(--font-secondary)' }}
              >
                EVENT DATES
              </div>
              <div
                className="mt-0.5 text-sm sm:text-base font-bold uppercase tracking-[0.08em] text-white"
                style={{ fontFamily: 'var(--font-pixel)' }}
              >
                11 &amp; 12 JANUARY 2027
              </div>
            </div>

            {/* Subtle Lime Pixel Sparkles */}
            <svg
              viewBox="0 0 16 16"
              className="ml-1 self-start h-3.5 w-3.5 text-[#cbf838]"
              fill="currentColor"
              aria-hidden="true"
            >
              <path d="M6 0L7.2 4.8L12 6L7.2 7.2L6 12L4.8 7.2L0 6L4.8 4.8Z" />
              <rect x="13" y="11" width="2" height="2" />
            </svg>
          </div>
        </div>

        {suckOpacity > 0.01 && (
          <div
            className="fixed bottom-6 sm:bottom-10 left-1/2 z-20 pointer-events-auto select-text flex flex-col items-center"
            style={{
              opacity: suckOpacity,
              transform: `translate(-50%, ${suckY}vh) scaleX(${suckScaleX}) scaleY(${suckScaleY})`,
              transformOrigin: 'center top',
              willChange: 'transform, opacity',
            }}
          >
            {/* Glowing tractor-ray streaks pulling the text upward */}
            <div
              aria-hidden="true"
              className="absolute -inset-x-10 -top-24 -bottom-4 -z-10 blur-xl transition-opacity duration-150"
              style={{
                opacity: 0.25 + beamSurge * 0.75,
                background:
                  'radial-gradient(ellipse at 50% 35%, rgba(203, 248, 56, 0.72) 0%, rgba(92, 56, 143, 0.35) 50%, transparent 78%)',
              }}
            />
            <h1
              className="text-center font-extrabold uppercase tracking-[0.14em] sm:tracking-[0.24em] text-white leading-none"
              style={{
                fontFamily: 'var(--font-pixel)',
                fontSize: 'clamp(1.85rem, 7vw, 5.75rem)',
                textShadow: `0 0 ${16 + beamSurge * 28}px rgba(203, 248, 56, ${0.45 + beamSurge * 0.5}), 0 4px 0 #17003a`,
              }}
            >
              TECHNORA
            </h1>
            <div
              className="mt-2.5 flex items-center gap-1.5 text-[10px] sm:text-xs font-bold uppercase tracking-[0.22em] text-[#cbf838]/90"
              style={{ fontFamily: 'var(--font-secondary)', opacity: Math.max(0, 1 - rawAbduct * 4) }}
            >
              <span>SCROLL TO ENTER</span>
              <ChevronDown className="h-3.5 w-3.5 animate-bounce" />
            </div>
          </div>
        )}
      </section>

      {/* =================================================================== */}
      {/* 209 KM UFO CHAMBER — Scroll window for 3D History attached to UFO   */}
      {/* =================================================================== */}
      <div id="history" className="h-[115vh] w-full" aria-hidden="true">
        {showHistoryControls && (
          <>
            <button
              type="button"
              aria-label="Previous TECHNORA edition"
              onClick={() => onHistoryChange((historyIndex + 3) % 4)}
              className="fixed left-4 bottom-16 sm:bottom-auto sm:left-8 sm:top-1/2 sm:-translate-y-1/2 z-30 flex h-9 w-9 sm:h-11 sm:w-11 items-center justify-center border-2 border-[#cbf838] bg-[#17003a]/90 text-[#cbf838] hover:bg-[#cbf838] hover:text-[#17003a] transition-colors cursor-pointer pointer-events-auto"
            >
              <ChevronLeft className="h-4 w-4 sm:h-5 sm:w-5" />
            </button>

            <button
              type="button"
              aria-label="Next TECHNORA edition"
              onClick={() => onHistoryChange((historyIndex + 1) % 4)}
              className="fixed right-4 bottom-16 sm:bottom-auto sm:right-24 sm:top-1/2 sm:-translate-y-1/2 z-30 flex h-9 w-9 sm:h-11 sm:w-11 items-center justify-center border-2 border-[#cbf838] bg-[#17003a]/90 text-[#cbf838] hover:bg-[#cbf838] hover:text-[#17003a] transition-colors cursor-pointer pointer-events-auto"
            >
              <ChevronRight className="h-4 w-4 sm:h-5 sm:w-5" />
            </button>

            <div className="fixed bottom-4 sm:bottom-8 left-1/2 -translate-x-1/2 z-30 flex items-center gap-2 sm:gap-3 border border-[#5c388f] bg-[#17003a]/90 px-3 py-1 sm:px-4 sm:py-1.5 font-mono-tabular text-[10px] sm:text-xs uppercase tracking-widest text-[#cbf838] pointer-events-auto max-w-[92vw] whitespace-nowrap">
              <span>
                {
                  [
                    'TECHNORA 4.0 · ABOUT US',
                    'TECHNORA 3.0',
                    'TECHNORA 2.0',
                    'TECHNORA 1.0',
                  ][historyIndex % 4]
                }
              </span>
              <span className="text-white/40">|</span>
              <span className="text-white/75">0{(historyIndex % 4) + 1} / 04</span>
              {historyIndex % 4 === 0 && (
                <>
                  <span className="text-white/40">|</span>
                  <a
                    href="https://www.instagram.com/technora.fest?knvt=MTQxMWJya2phczBqeA=="
                    target="_blank"
                    rel="noreferrer"
                    className="text-white hover:text-[#cbf838] underline"
                  >
                    IG @technora.fest
                  </a>
                </>
              )}
            </div>
          </>
        )}
      </div>

      {/* =================================================================== */}
      {/* GLITCH BLINK -> NORMAL ANIMATION SCROLLING WEBSITE                  */}
      {/* =================================================================== */}
      <div
        id="normal-site-start"
        className={`relative -mt-[100vh] pointer-events-auto transition-opacity duration-500 ${
          inNormalSite ? 'opacity-100' : 'opacity-0 pointer-events-none'
        }`}
      >
        {/* Normal Scrolling Website Surface: 3D Block Planets + Foreground Contents + Footer */}
        <div className="bg-[#060111] text-white">
          <SpacePlanetsSection onChapterChange={onPlanetChapterChange} />

          {/* =================================================================== */}
          {/* 05. FOOTER                                                          */}
          {/* =================================================================== */}
          <footer className="border-t border-[#5c388f]/45 bg-[#17003a] px-6 py-10">
            <div className="mx-auto max-w-[1200px] flex flex-col sm:flex-row items-center justify-between gap-6">
              <div className="flex items-center gap-3">
                <TechnoraPixelMascot className="w-6 h-5 text-[#cbf838]" />
                <span
                  className="text-sm font-bold tracking-[0.18em] text-white"
                  style={{ fontFamily: 'var(--font-pixel)' }}
                >
                  TECHNORA 4.0
                </span>
              </div>

              <nav aria-label="Footer Navigation" className="flex flex-wrap items-center justify-center gap-6 text-xs text-white/75">
                {[
                  { id: 'home', label: 'Home' },
                  { id: 'events', label: 'Events' },
                  { id: 'register', label: 'Registrations' },
                  { id: 'sponsorship', label: 'Sponsorship' },
                  { id: 'contact', label: 'Contact' },
                ].map((item) => (
                  <a
                    key={item.id}
                    href={`#${item.id}`}
                    onClick={(e) => {
                      e.preventDefault();
                      onNavigate(item.id);
                    }}
                    className="hover:text-[#cbf838] transition-colors whitespace-nowrap shrink-0"
                  >
                    {item.label}
                  </a>
                ))}
              </nav>

              <div className="flex items-center gap-4">
                <p className="text-xs text-white/55">
                  © 2026 Technora · A New Era of Tech &amp; Play
                </p>
                <button
                  type="button"
                  onClick={() => onNavigate('home')}
                  aria-label="Back to Orbit"
                  className="inline-flex items-center gap-1.5 border border-[#cbf838]/60 bg-[#0d0321]/90 px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider text-[#cbf838] hover:bg-[#cbf838] hover:text-[#17003a] transition-colors cursor-pointer"
                  style={{ fontFamily: 'var(--font-secondary)' }}
                >
                  <span>ORBIT</span>
                  <ArrowUp className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          </footer>
        </div>
      </div>
    </main>
  );
}
