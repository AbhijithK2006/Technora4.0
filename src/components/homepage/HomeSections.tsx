"use client";

import React from 'react';
import Link from 'next/link';
import { ChevronDown, ChevronLeft, ChevronRight, ArrowUp, Gamepad2, Mail, MapPin } from 'lucide-react';
import { TechnoraPixelMascot } from './TechnoraIcons';
import { SpacePlanetsSection } from './SpacePlanetsSection';

interface HomeSectionsProps {
  scrollProgress: number;
  inNormalSite: boolean;
  historyIndex: number;
  eventsUnlocked?: boolean;
  onHistoryChange: (nextIndex: number) => void;
  onPlanetChapterChange?: (idx: number) => void;
  onNavigate: (id: string) => void;
  onOpenGame?: () => void;
}

export function HomeSections({
  scrollProgress,
  inNormalSite,
  historyIndex,
  eventsUnlocked = false,
  onHistoryChange,
  onPlanetChapterChange,
  onNavigate,
  onOpenGame,
}: HomeSectionsProps) {
  // 0 -> 1 abduction progress as user scrolls through the first 28% of the page
  const rawAbduct = Math.min(1, Math.max(0, scrollProgress / 0.28));
  const abduct = rawAbduct * rawAbduct * (3 - 2 * rawAbduct);
  const beamSurge = Math.sin(rawAbduct * Math.PI);
  const suckY = -(abduct * 48);
  const suckScaleX = Math.max(0.18, 1 - abduct * 0.8);
  const suckScaleY = 1 + abduct * 0.65;
  const suckOpacity = Math.max(0, 1 - Math.pow(abduct, 1.7));

  const showHistoryControls = scrollProgress >= 0.58 && !inNormalSite;
  const handleNavigateSponsorship = React.useCallback(
    () => onNavigate('sponsorship'),
    [onNavigate]
  );

  return (
    <main className="relative z-10 pointer-events-none">
      {/* =================================================================== */}
      {/* 01. HEADER / HERO — TECHNORA wordmark sucked into UFO beam on scroll */}
      {/* =================================================================== */}
      <section
        id="home"
        className="relative min-h-[100svh] flex flex-col justify-between px-6 pt-6 pb-8 max-w-[1280px] mx-auto"
      >
        {/* Extreme Top-Left Hero Tagline (Centered on mobile, top-left on desktop) */}
        <div
          className={`fixed top-16 left-4 right-4 sm:right-auto sm:top-20 sm:left-6 z-20 mx-auto sm:mx-0 flex flex-col items-center text-center sm:items-start sm:text-left max-w-md select-text transition-opacity duration-200 ${
            scrollProgress < 0.18 ? 'pointer-events-auto' : 'pointer-events-none'
          }`}
          style={{ opacity: Math.max(0, 1 - scrollProgress * 5.5) }}
        >
          <p
            className="text-xs sm:text-sm font-bold uppercase tracking-[0.2em] sm:tracking-[0.22em] text-[#cbf838]"
            style={{
              fontFamily: 'var(--font-secondary)',
            }}
          >
            A NEW ERA OF TECH &amp; PLAY
          </p>
          <h2
            className="mt-1 sm:mt-1.5 text-3xl sm:text-4xl md:text-5xl font-bold uppercase tracking-[0.06em] leading-none text-white"
            style={{
              fontFamily: 'var(--font-pixel)',
              textShadow: '0 0 18px rgba(255, 255, 255, 0.35)',
            }}
          >
            TECHNORA 4.0
          </h2>
          <p
            className="mt-2 sm:mt-2.5 max-w-[34ch] text-justify text-xs sm:text-sm font-bold leading-relaxed text-white/80"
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

          {/* Mobile-Only: REGISTER NOW & PLAY buttons right below EVENT DATES */}
          <div className="sm:hidden mt-3 grid grid-cols-2 gap-2.5 w-full max-w-[260px]">
            <Link
              href="/register"
              className="inline-flex items-center justify-center rounded-md border border-[#cbf838] bg-[#cbf838] px-3 py-1.5 text-[10px] font-extrabold uppercase tracking-wider text-[#17003a] shadow-[0_0_14px_rgba(203,248,56,0.45)] active:scale-95 transition-transform whitespace-nowrap"
              style={{ fontFamily: 'var(--font-secondary)' }}
            >
              REGISTER NOW
            </Link>
            <button
              type="button"
              onClick={onOpenGame}
              className="inline-flex items-center justify-center gap-1 rounded-md border border-[#cbf838] bg-[#17003a]/95 px-3 py-1.5 text-[10px] font-extrabold uppercase tracking-wider text-[#cbf838] shadow-[0_0_14px_rgba(203,248,56,0.3)] active:scale-95 transition-transform cursor-pointer whitespace-nowrap"
              style={{ fontFamily: 'var(--font-secondary)' }}
            >
              <Gamepad2 className="h-3.5 w-3.5 text-[#cbf838]" />
              <span>PLAY</span>
            </button>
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
      <div id="history" className="h-0 sm:h-[20svh] w-full" aria-hidden="true">
        {showHistoryControls && (
          <>

            <button
              type="button"
              aria-label="Previous TECHNORA edition"
              onClick={() => onHistoryChange((historyIndex + 3) % 4)}
              className="hidden sm:flex fixed left-8 top-1/2 -translate-y-1/2 z-30 h-11 w-11 items-center justify-center border-2 border-[#cbf838] bg-[#17003a]/90 text-[#cbf838] hover:bg-[#cbf838] hover:text-[#17003a] transition-colors cursor-pointer pointer-events-auto"
            >
              <ChevronLeft className="h-5 w-5" />
            </button>

            <button
              type="button"
              aria-label="Next TECHNORA edition"
              onClick={() => onHistoryChange((historyIndex + 1) % 4)}
              className="hidden sm:flex fixed right-24 top-1/2 -translate-y-1/2 z-30 h-11 w-11 items-center justify-center border-2 border-[#cbf838] bg-[#17003a]/90 text-[#cbf838] hover:bg-[#cbf838] hover:text-[#17003a] transition-colors cursor-pointer pointer-events-auto"
            >
              <ChevronRight className="h-5 w-5" />
            </button>

            <div
              className="hidden sm:flex fixed bottom-8 left-1/2 -translate-x-1/2 z-30 items-center gap-2.5 pointer-events-auto"
              role="tablist"
              aria-label="TECHNORA editions"
            >
              {[0, 1, 2, 3].map((idx) => {
                const active = historyIndex % 4 === idx;
                return (
                  <button
                    key={idx}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    aria-label={`TECHNORA ${4 - idx}.0`}
                    onClick={() => onHistoryChange(idx)}
                    className={`h-2.5 rounded-full transition-all duration-300 cursor-pointer ${
                      active
                        ? 'w-7 bg-[#cbf838] shadow-[0_0_10px_rgba(203,248,56,0.65)]'
                        : 'w-2.5 border border-[#cbf838]/60 bg-[#17003a]/80 hover:bg-[#cbf838]/40'
                    }`}
                  />
                );
              })}
            </div>
          </>
        )}
      </div>

      {/* =================================================================== */}
      {/* GLITCH BLINK -> NORMAL ANIMATION SCROLLING WEBSITE                  */}
      {/* =================================================================== */}
      <div
        id="normal-site-start"
        className={`relative pointer-events-auto transition-opacity duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] ${
          inNormalSite ? 'opacity-100' : 'opacity-0 pointer-events-none'
        }`}
      >
        {/* Normal Scrolling Website Surface: 3D Block Planets + Foreground Contents + Footer */}
        <div className="bg-[#060111] text-white">
          <SpacePlanetsSection
            onChapterChange={onPlanetChapterChange}
            eventsUnlocked={eventsUnlocked}
            onNavigateSponsorship={handleNavigateSponsorship}
          />

          {/* =================================================================== */}
          {/* 05. FOOTER                                                          */}
          {/* =================================================================== */}
          <footer
            id="contact"
            className={
              eventsUnlocked
                ? 'border-t border-[#5c388f]/45 bg-[#090218] px-5 py-12 sm:px-8 sm:py-16'
                : 'hidden'
            }
          >
            <div className="mx-auto max-w-[1200px] grid gap-10 md:grid-cols-[1.2fr_0.8fr_1.4fr] items-start">
              {/* Left Column: Brand + Description + 3 Fanned Event Cards */}
              <div>
                <div className="flex items-center gap-2.5">
                  <TechnoraPixelMascot className="w-6 h-5 text-[#cbf838]" />
                  <span
                    className="text-xl font-black tracking-[0.14em] text-white"
                    style={{ fontFamily: 'var(--font-pixel)' }}
                  >
                    TECHNORA <span className="text-[#cbf838]">4.0</span>
                  </span>
                </div>

                <p
                  className="mt-4 max-w-xs text-xs sm:text-sm leading-relaxed text-white/75"
                  style={{ fontFamily: 'var(--font-secondary)' }}
                >
                  The national-level techfest of the Departments of BCA, Computer Science, and AI at SAFI Institute of Advanced Study (Autonomous), Vazhayur.
                </p>

                {/* Social Media & Direct Links */}
                <div
                  className="mt-5 flex flex-wrap items-center gap-2.5"
                  style={{ fontFamily: 'var(--font-secondary)' }}
                >
                  <a
                    href="https://www.instagram.com/technora_fest?cnvx=MWY1b2xiMGxjbGM4Zw=="
                    target="_blank"
                    rel="noreferrer"
                    aria-label="Technora Instagram"
                    className="inline-flex items-center gap-1.5 rounded-lg border border-[#5c388f] bg-[#17003a]/90 px-3 py-1.5 text-xs font-bold text-white/90 hover:border-[#cbf838] hover:text-[#cbf838] transition-colors"
                  >
                    <svg
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      className="h-3.5 w-3.5 text-[#cbf838]"
                      aria-hidden="true"
                    >
                      <rect x="2" y="2" width="20" height="20" rx="5" ry="5" />
                      <circle cx="12" cy="12" r="4" />
                      <circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none" />
                    </svg>
                    <span>@technora_fest</span>
                  </a>
                  <a
                    href="mailto:technora@siasindia.org"
                    aria-label="Technora Email"
                    className="inline-flex items-center gap-1.5 rounded-lg border border-[#5c388f] bg-[#17003a]/90 px-3 py-1.5 text-xs font-bold text-white/90 hover:border-[#cbf838] hover:text-[#cbf838] transition-colors"
                  >
                    <Mail className="h-3.5 w-3.5 text-[#cbf838]" />
                    <span>technora@siasindia.org</span>
                  </a>
                </div>
              </div>

              {/* Middle Column: EXPLORE */}
              <div style={{ fontFamily: 'var(--font-secondary)' }}>
                <div className="text-[11px] font-bold uppercase tracking-[0.24em] text-[#cbf838]/85">
                  EXPLORE
                </div>
                <nav aria-label="Footer Navigation" className="mt-4 flex flex-col gap-3 text-sm font-medium text-white/80">
                  {[
                    { id: 'home', label: 'Home' },
                    { id: 'events', label: 'Events' },
                    { id: 'sponsorship', label: 'Sponsorship' },
                    { id: 'contact', label: 'Contact & Support' },
                  ].map((item) => (
                    <a
                      key={item.id}
                      href={`#${item.id}`}
                      onClick={(e) => {
                        e.preventDefault();
                        onNavigate(item.id);
                      }}
                      className="w-fit hover:text-[#cbf838] transition-colors"
                    >
                      {item.label}
                    </a>
                  ))}
                  <Link href="/register" className="w-fit hover:text-[#cbf838] transition-colors">
                    Register &amp; All Events
                  </Link>
                </nav>
              </div>

              {/* Right Column: VISIT + Google Map */}
              <div style={{ fontFamily: 'var(--font-secondary)' }}>
                <div className="text-[11px] font-bold uppercase tracking-[0.24em] text-[#cbf838]/85">
                  VISIT
                </div>
                <div className="mt-3 text-sm font-bold text-white">
                  Departments of BCA, CS &amp; AI
                </div>
                <p className="mt-0.5 text-xs text-white/75">
                  SAFI Institute of Advanced Study (Autonomous), Vazhayur, Kerala
                </p>

                <div className="relative mt-4 overflow-hidden rounded-lg border-2 border-[#cbf838]/70 bg-[#0d0321] shadow-[0_0_20px_rgba(92,56,143,0.45)]">
                  <iframe
                    title="SAFI Institute of Advanced Study (Autonomous), Vazhayur — Google Map"
                    src="https://www.google.com/maps?q=SAFI%20Institute%20of%20Advanced%20Study%20Vazhayur&t=&z=15&ie=UTF8&iwloc=&output=embed"
                    loading="lazy"
                    referrerPolicy="no-referrer-when-downgrade"
                    className="h-44 w-full border-0"
                    style={{
                      filter: 'invert(92%) hue-rotate(218deg) contrast(1.15) saturate(1.35)',
                      imageRendering: 'pixelated',
                    }}
                  />
                  {/* Pixel-grid & scanline tint overlay (pointer-events-none so map stays interactive) */}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0"
                    style={{
                      backgroundImage:
                        'linear-gradient(to right, rgba(203, 248, 56, 0.1) 1px, transparent 1px), linear-gradient(to bottom, rgba(203, 248, 56, 0.1) 1px, transparent 1px)',
                      backgroundSize: '12px 12px',
                    }}
                  />
                </div>

                <a
                  href="https://maps.app.goo.gl/Y6XQqo9jDjsM5vUL9"
                  target="_blank"
                  rel="noreferrer"
                  className="mt-2.5 inline-flex items-center gap-1.5 text-xs font-bold text-[#cbf838] hover:underline"
                >
                  <MapPin className="h-3.5 w-3.5" />
                  <span>Open in Google Maps</span>
                </a>
              </div>
            </div>

            {/* Bottom Copyright & Back to Orbit */}
            <div className="mx-auto mt-10 flex max-w-[1200px] flex-col sm:flex-row items-center justify-between gap-4 border-t border-[#5c388f]/40 pt-6">
              <p
                className="text-xs text-white/55"
                style={{ fontFamily: 'var(--font-secondary)' }}
              >
                © 2027 Technora · Where the Pixel Meets the Future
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
          </footer>
        </div>
      </div>
    </main>
  );
}
