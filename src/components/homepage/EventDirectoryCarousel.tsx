"use client";

import {EVENT_PRICING} from "@/lib/eventPricing";
import Booking from '../register/Booking';
import React, { useEffect, useRef, useState } from 'react';
import { ArrowDown, ArrowLeft, ArrowRight, X } from 'lucide-react';
import { motion } from 'motion/react';
import { TechnoraPixelMascot } from './TechnoraIcons';
import { EventArtwork, getEventPalette } from './EventArtwork';

export interface EventDirectoryItem {
  slug: string;
  artworkTitle?: string;
  category: string;
  badge: string;
  title: string;
  description: string;
  prizeLabel: string;
  prizeValue: string;
  format: string;
  icon: 'trophy' | 'chest' | 'gamepad' | 'terminal' | 'spark';
  guidelines: string[];
}

export const EVENT_DIRECTORY: EventDirectoryItem[] = [
  {
    category: '01 · TECHNICAL COMPETITIONS',
    badge: 'COMPETITION',
    slug: 'hackathon',
    title: 'HACKATHON',
    description:
      'Build practical, innovative solutions under pressure and pitch your working prototype against competing teams.',
    prizeLabel: '1ST PRIZE',
    prizeValue: '₹20,000',
    format: 'Team',
    icon: 'trophy',
    guidelines: [
      'Teams of 2–4 students from any recognized college; valid college ID card is mandatory.',
      'Problem statements are revealed at kick-off; all code and prototypes must be built during the event.',
      'Participants must bring their own laptops, chargers, and required hardware accessories.',
      'Judging evaluates innovation, technical execution, usability, and final pitch clarity (2nd Prize: ₹10,000).',
    ],
  },
  {
    category: '01 · TECHNICAL COMPETITIONS',
    badge: 'COMPETITION',
    slug: 'paper-presentation',
    title: 'PAPER PRESENTATION',
    description:
      'Present original research, technical insights, and structured findings to an evaluation panel.',
    prizeLabel: '1ST PRIZE',
    prizeValue: '₹4,000',
    format: 'Team / Solo',
    icon: 'terminal',
    guidelines: [
      'Open to solo presenters or teams of up to 2 participants with valid college IDs.',
      'Submit original, plagiarism-free abstracts/papers on emerging tech or AI topics.',
      'Each team gets 8 minutes for presentation followed by 2 minutes of panel Q&A.',
      'Bring slides in PDF/PPTX format on a USB drive as backup (2nd Prize: ₹2,000).',
    ],
  },
  {
    category: '01 · TECHNICAL COMPETITIONS',
    badge: 'COMPETITION',
    slug: 'prompt-challenge',
    title: 'PROMPT CHALLENGE',
    description:
      'Craft sharp, effective AI prompts to solve creative and technical tasks with speed and accuracy.',
    prizeLabel: '1ST PRIZE',
    prizeValue: '₹1,500',
    format: 'Solo',
    icon: 'terminal',
    guidelines: [
      'Individual competition; valid student ID is required at check-in.',
      'Tasks cover structured reasoning, code generation, and creative synthesis under time limits.',
      'Only approved AI tools and terminals provided at the arena may be used.',
      'Scored on output accuracy, prompt efficiency, and completion time (2nd Prize: ₹800).',
    ],
  },
  {
    category: '01 · TECHNICAL COMPETITIONS',
    badge: 'COMPETITION',
    slug: 'quiz',
    title: 'QUIZ',
    description:
      'Test your breadth of knowledge across tech, logic, and general trivia in a fast-paced showdown.',
    prizeLabel: '1ST PRIZE',
    prizeValue: '₹1,000',
    format: 'Team',
    icon: 'trophy',
    guidelines: [
      'Teams of 1–2 participants; cross-department pairs are permitted.',
      'Format includes a written prelims round followed by rapid-fire and buzzer finals.',
      'Mobile phones, smartwatches, and external reference materials are strictly prohibited.',
      'Quizmaster’s decision is final on all tie-breakers and scoring (2nd Prize: ₹500).',
    ],
  },
  {
    category: '02 · EXPERIENCE & GAMING',
    badge: 'EXPERIENCE',
    slug: 'treasure-hunt',
    title: 'TREASURE HUNT',
    description:
      'Follow clues, solve riddles, and race across campus checkpoints to crack the final mystery first.',
    prizeLabel: '1ST PRIZE',
    prizeValue: '₹10,000',
    format: 'Squad',
    icon: 'chest',
    guidelines: [
      'Squads of 4 participants; all members must stay together at checkpoints.',
      'Clues combine logic puzzles, tech riddles, and campus navigation.',
      'Tampering with clue markers or obstructing other squads results in disqualification.',
      'First squad to verify the final key at the control desk wins.',
    ],
  },
  {
    category: '02 · EXPERIENCE & GAMING',
    badge: 'EXPERIENCE',
    slug: 'escape-room',
    title: 'ESCAPE ROOM',
    description:
      'Collaborate against the clock to decode puzzles, unlock clues, and break out of a themed challenge room.',
    prizeLabel: '1ST PRIZE',
    prizeValue: '₹5,000',
    format: 'Squad',
    icon: 'chest',
    guidelines: [
      'Squads of 3–4 players enter timed mystery rooms in scheduled slots.',
      'No external tools or phones allowed; solve locks using clues inside the room.',
      'Handle room props carefully; forced entry or damaging props leads to penalties.',
      'Fastest escape time (or highest progress) takes the top prize.',
    ],
  },
  {
    category: '02 · EXPERIENCE & GAMING',
    badge: 'GAMING',
    slug: 'mini-militia',
    title: 'MINI MILITIA',
    description:
      'Jump into high-intensity arena matches and outmaneuver rivals for top-bracket placement.',
    prizeLabel: '1ST PRIZE',
    prizeValue: '₹2,000',
    format: 'Squad',
    icon: 'gamepad',
    guidelines: [
      'Squad knockout bracket; bring your own fully charged mobile devices.',
      'Standard tournament APK/version provided at the arena; mods or hacks mean instant ban.',
      'Custom room lobby settings and map pools are announced before each round.',
      'Report to the gaming desk 15 minutes prior to your bracket call (2nd Prize: ₹1,000).',
    ],
  },
  {
    category: '02 · EXPERIENCE & GAMING',
    badge: 'GAMING',
    slug: 'efootball',
    title: 'eFOOTBALL',
    description:
      'Compete head-to-head on the virtual pitch with tactical play, quick reactions, and match control.',
    prizeLabel: '1ST PRIZE',
    prizeValue: '₹1,000',
    format: 'Solo',
    icon: 'gamepad',
    guidelines: [
      '1v1 knockout tournament; bring your own mobile device with updated eFootball.',
      'Match duration, extra time, and penalty rules follow standard arena brackets.',
      'Stable network/hotspot backup is recommended; disconnects are reviewed by referees.',
      'Top two finalists win cash prizes (2nd Prize: ₹500).',
    ],
  },
  {
    category: '02 · EXPERIENCE & GAMING',
    badge: 'GAMING',
    slug: 'pubg',
    title: 'PUBG',
    description:
      'Drop in, manage resources, and survive to the final circle in squad or solo tournament rounds.',
    prizeLabel: '1ST PRIZE',
    prizeValue: '₹1,000',
    format: 'Squad',
    icon: 'gamepad',
    guidelines: [
      'Mobile-only tournament; emulators, triggers, and third-party plugins are prohibited.',
      'Scoring combines placement points and finish/elimination points across rounds.',
      'Players must join the custom room within 10 minutes of room ID/password release.',
      'Top squads advance to the final drop (2nd Prize: ₹500).',
    ],
  },
  {
    category: '02 · EXPERIENCE & GAMING',
    badge: 'GAMING',
    slug: 'game-center',
    title: 'GAME CENTER',
    description:
      'Drop in for casual multiplayer sessions and hands-on gaming between main brackets.',
    prizeLabel: 'ZONE',
    prizeValue: 'Open Play',
    format: 'Open',
    icon: 'gamepad',
    guidelines: [
      'Open-play zone accessible to festival pass holders throughout the day.',
      'Console and arcade stations operate on fair turn-based queues.',
      'Follow volunteer instructions and handle controllers/headsets with care.',
      'Mini challenges and leaderboard runs happen live on the floor.',
    ],
  },
  {
    category: '03 · CREATE, LEARN & EXPLORE',
    badge: 'COMPETITION',
    slug: 'spot-video',
    title: 'SPOT VIDEO & VIDEOGRAPHY',
    description:
      'Capture, frame, and edit compelling on-spot footage that tells a story from the festival floor.',
    prizeLabel: '1ST PRIZE',
    prizeValue: '₹1,500',
    format: 'Solo / Duo',
    icon: 'spark',
    guidelines: [
      'Solo or duo entry; shoot and edit entirely within the festival premises and deadline.',
      'Theme/prompt is given on the spot; phone or DSLR cameras are both allowed.',
      'Final reel/video must be original footage captured during Technora 4.0.',
      'Judged on storytelling, framing, pacing, and audio-visual polish (2nd Prize: ₹1,000).',
    ],
  },
  {
    category: '03 · CREATE, LEARN & EXPLORE',
    badge: 'WORKSHOP',
    slug: 'quantum-computing',
    title: 'QUANTUM COMPUTING',
    description:
      'Explore core quantum concepts, qubits, and emerging computational workflows in a guided workshop.',
    prizeLabel: 'FEE',
    prizeValue: '₹50',
    format: 'Solo',
    icon: 'terminal',
    guidelines: [
      'Hands-on guided session covering qubits, quantum gates, and circuit simulation.',
      'Participants are encouraged to bring laptops for live coding exercises.',
      'Prior registration is required due to limited lab seating.',
      'E-certificates will be issued to all registered attendees.',
    ],
  },
  {
    category: '03 · CREATE, LEARN & EXPLORE',
    badge: 'WORKSHOP',
    slug: 'ai-marketing',
    title: 'AI DIGITAL MARKETING',
    description:
      'Learn practical ways to apply AI tools to campaigns, content workflows, and audience growth.',
    prizeLabel: 'SESSION',
    prizeValue: '₹50',
    format: 'Solo',
    icon: 'terminal',
    guidelines: [
      'Interactive workshop covering AI copywriting, ad creatives, and analytics workflows.',
      'Bring a laptop or tablet to follow live prompt and campaign exercises.',
      'Open to students from all streams; no prior coding experience required.',
      'Participation certificates provided after session completion.',
    ],
  },
  {
    category: '03 · CREATE, LEARN & EXPLORE',
    badge: 'WORKSHOP',
    slug: 'stock-trading',
    title: 'STOCK MARKET & TRADING',
    description:
      'Get an applied overview of market mechanics, chart reading, and risk awareness.',
    prizeLabel: 'SESSION',
    prizeValue: '₹50',
    format: 'Solo',
    icon: 'terminal',
    guidelines: [
      'Practical introduction to equities, candlestick basics, and risk management.',
      'Educational session only — no real-money trading or financial solicitation.',
      'Open Q&A with the speaker on portfolio fundamentals and market tools.',
      'Certificates issued to registered participants.',
    ],
  },
  {
    category: '03 · CREATE, LEARN & EXPLORE',
    badge: 'HIGHLIGHT',
    slug: 'expo',
    title: 'TECH STALLS & EXPO',
    description:
      'Browse interactive demos, student projects, and exhibitor showcases across the venue.',
    prizeLabel: 'FEE',
    prizeValue: '₹5,000',
    format: 'Stall',
    icon: 'spark',
    guidelines: [
      'Open across both festival days for all visitors and participants.',
      'Explore hardware builds, AI demos, and student innovation booths.',
      'Respect exhibitor prototypes and follow demo instructions at each booth.',
      'Vote for your favorite student showcase at the expo desk.',
    ],
  },
  {
    category: '03 · CREATE, LEARN & EXPLORE',
    badge: 'HIGHLIGHT',
    slug: 'closing',
    title: 'CULTURAL & CLOSING',
    description:
      'Wrap up Technora 4.0 with performances, highlights, and end-of-fest celebrations.',
    prizeLabel: 'ACCESS',
    prizeValue: 'All Passes',
    format: 'Open',
    icon: 'spark',
    guidelines: [
      'Main-stage closing ceremony, prize distribution, and live performances.',
      'Open to all registered Technora 4.0 participants and pass holders.',
      'Carry your festival wristband/ID badge for smooth stage-area entry.',
      'Award winners must be present with valid ID for prize collection.',
    ],
  },
];

type PublicInfo = { content?: { title?: string; description?: string; prizeValue?: string; rules?: string } };

export function useEventDirectory() {
  const [items, setItems] = useState(EVENT_DIRECTORY);
  useEffect(() => {
    const controller = new AbortController();
    fetch('/api/registration', { signal: controller.signal, cache: 'no-store' })
      .then(async response => {
        if (!response.ok) return;
        const data: Record<string, PublicInfo> | null = await response.json();
        if (!data) return;
        setItems(EVENT_DIRECTORY.map(item => {
          const content = data[item.slug]?.content;
          if (!content) return item;
          const rules = content.rules?.split('\n').map(line => line.trim()).filter(Boolean);
          return {
            ...item,
            artworkTitle: item.title,
            title: content.title || item.title,
            description: content.description || item.description,
            prizeValue: content.prizeValue || item.prizeValue,
            guidelines: rules?.length ? rules : item.guidelines,
          };
        }));
      })
      .catch(() => { /* Keep the static directory when the API is offline. */ });
    return () => controller.abort();
  }, []);
  return items;
}

export function PixelCardArtwork({ kind }: { kind: EventDirectoryItem['icon'] }) {
  if (kind === 'chest') {
    return (
      <svg viewBox="0 0 64 56" className="h-28 w-32" style={{ shapeRendering: 'crispEdges' }} fill="none" aria-hidden="true">
        {/* Pixel sparkle & Z accents */}
        <path d="M50 8 H56 V10 H52 V14 H56 V16 H50 V14 H54 V10 H50 Z" fill="#cbf838" />
        <rect x="10" y="12" width="2" height="6" fill="#cbf838" />
        <rect x="8" y="14" width="6" height="2" fill="#cbf838" />
        {/* Pixel Chest */}
        <rect x="16" y="18" width="32" height="26" fill="#090218" />
        <rect x="18" y="20" width="28" height="8" fill="#9e7bff" />
        <rect x="20" y="22" width="6" height="2" fill="#d8c8ff" />
        <rect x="18" y="30" width="28" height="12" fill="#5c388f" />
        <rect x="28" y="26" width="8" height="8" fill="#090218" />
        <rect x="30" y="28" width="4" height="4" fill="#cbf838" />
        {/* Ground line */}
        <rect x="10" y="44" width="44" height="2" fill="#cbf838" />
      </svg>
    );
  }
  if (kind === 'trophy') {
    return (
      <svg viewBox="0 0 64 56" className="h-28 w-32" style={{ shapeRendering: 'crispEdges' }} fill="none" aria-hidden="true">
        {/* Pixel Z / Sparkle */}
        <path d="M50 8 H56 V10 H52 V14 H56 V16 H50 V14 H54 V10 H50 Z" fill="#cbf838" />
        <rect x="10" y="14" width="2" height="4" fill="#cbf838" />
        <rect x="9" y="15" width="4" height="2" fill="#cbf838" />
        {/* Pixel Rocket/Trophy */}
        <rect x="28" y="10" width="8" height="4" fill="#090218" />
        <rect x="26" y="14" width="12" height="4" fill="#090218" />
        <rect x="24" y="18" width="16" height="18" fill="#090218" />
        <rect x="28" y="14" width="8" height="4" fill="#cbf838" />
        <rect x="26" y="18" width="12" height="16" fill="#ffffff" />
        <rect x="29" y="21" width="6" height="6" fill="#090218" />
        <rect x="30" y="22" width="4" height="4" fill="#9e7bff" />
        {/* Fins */}
        <rect x="18" y="28" width="6" height="8" fill="#090218" />
        <rect x="20" y="30" width="4" height="4" fill="#cbf838" />
        <rect x="40" y="28" width="6" height="8" fill="#090218" />
        <rect x="40" y="30" width="4" height="4" fill="#cbf838" />
        {/* Thruster */}
        <rect x="26" y="36" width="12" height="4" fill="#090218" />
        <rect x="28" y="38" width="8" height="4" fill="#cbf838" />
        {/* Ground line */}
        <rect x="10" y="44" width="44" height="2" fill="#cbf838" />
      </svg>
    );
  }
  if (kind === 'gamepad') {
    return (
      <svg viewBox="0 0 64 56" className="h-28 w-32" style={{ shapeRendering: 'crispEdges' }} fill="none" aria-hidden="true">
        <path d="M50 8 H56 V10 H52 V14 H56 V16 H50 V14 H54 V10 H50 Z" fill="#cbf838" />
        {/* Pixel Gamepad */}
        <rect x="14" y="18" width="36" height="22" fill="#090218" />
        <rect x="16" y="20" width="32" height="18" fill="#ffffff" />
        {/* D-Pad */}
        <rect x="22" y="24" width="2" height="8" fill="#090218" />
        <rect x="19" y="27" width="8" height="2" fill="#090218" />
        {/* Buttons */}
        <rect x="38" y="24" width="3" height="3" fill="#9e7bff" />
        <rect x="42" y="28" width="3" height="3" fill="#cbf838" />
        <rect x="34" y="28" width="3" height="3" fill="#5c388f" />
        {/* Ground line */}
        <rect x="10" y="44" width="44" height="2" fill="#cbf838" />
      </svg>
    );
  }
  if (kind === 'terminal') {
    return (
      <svg viewBox="0 0 64 56" className="h-28 w-32" style={{ shapeRendering: 'crispEdges' }} fill="none" aria-hidden="true">
        <path d="M50 8 H56 V10 H52 V14 H56 V16 H50 V14 H54 V10 H50 Z" fill="#cbf838" />
        {/* Pixel Terminal */}
        <rect x="14" y="16" width="36" height="26" fill="#090218" />
        <rect x="16" y="18" width="32" height="4" fill="#9e7bff" />
        <rect x="16" y="24" width="32" height="16" fill="#17003a" />
        {/* Prompt >_ */}
        <rect x="20" y="28" width="2" height="2" fill="#cbf838" />
        <rect x="22" y="30" width="2" height="2" fill="#cbf838" />
        <rect x="20" y="32" width="2" height="2" fill="#cbf838" />
        <rect x="26" y="32" width="8" height="2" fill="#ffffff" />
        {/* Ground line */}
        <rect x="10" y="44" width="44" height="2" fill="#cbf838" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 64 56" className="h-28 w-32" style={{ shapeRendering: 'crispEdges' }} fill="none" aria-hidden="true">
      {/* Pixel Z / Sparkle */}
      <path d="M50 8 H56 V10 H52 V14 H56 V16 H50 V14 H54 V10 H50 Z" fill="#cbf838" />
      <rect x="10" y="12" width="2" height="6" fill="#cbf838" />
      <rect x="8" y="14" width="6" height="2" fill="#cbf838" />
      {/* Pixel Mascot */}
      <rect x="21" y="18" width="3" height="3" fill="#cbf838" />
      <rect x="39" y="18" width="3" height="3" fill="#cbf838" />
      <rect x="24" y="21" width="3" height="3" fill="#cbf838" />
      <rect x="36" y="21" width="3" height="3" fill="#cbf838" />
      <rect x="21" y="24" width="21" height="3" fill="#cbf838" />
      <rect x="18" y="27" width="6" height="3" fill="#cbf838" />
      <rect x="27" y="27" width="9" height="3" fill="#cbf838" />
      <rect x="39" y="27" width="6" height="3" fill="#cbf838" />
      <rect x="24" y="27" width="3" height="3" fill="#ffffff" />
      <rect x="36" y="27" width="3" height="3" fill="#ffffff" />
      <rect x="15" y="30" width="33" height="3" fill="#cbf838" />
      <rect x="15" y="33" width="3" height="3" fill="#cbf838" />
      <rect x="21" y="33" width="21" height="3" fill="#cbf838" />
      <rect x="45" y="33" width="3" height="3" fill="#cbf838" />
      <rect x="15" y="36" width="3" height="3" fill="#cbf838" />
      <rect x="21" y="36" width="3" height="3" fill="#cbf838" />
      <rect x="39" y="36" width="3" height="3" fill="#cbf838" />
      <rect x="45" y="36" width="3" height="3" fill="#cbf838" />
      <rect x="24" y="39" width="6" height="3" fill="#cbf838" />
      <rect x="33" y="39" width="6" height="3" fill="#cbf838" />
      {/* Ground line */}
      <rect x="10" y="44" width="44" height="2" fill="#cbf838" />
    </svg>
  );
}

export function EventTradingCard({
  ev,
  onOpenDetails,
  onOpenRegister,
  onCardClick,
}: {
  ev: EventDirectoryItem;
  onOpenDetails: (ev: EventDirectoryItem) => void;
  onOpenRegister: (ev: EventDirectoryItem) => void;
  onCardClick?: () => void;
}) {
  const pal = getEventPalette(ev.artworkTitle || ev.title, ev.category);

  return (
    <div
      onClick={onCardClick}
      style={{
        borderColor: `${pal.accent}cc`,
        boxShadow: `0 12px 28px -6px ${pal.shadow}, 0 0 0 1px ${pal.secondary}44`,
      }}
      className="group flex h-full min-h-[325px] sm:min-h-[385px] w-full flex-col overflow-hidden rounded-2xl border-2 bg-[#0b0718] p-1.5 text-white cursor-pointer"
    >
      {/* Inner Double-Framed Trading Card Bezel */}
      <div
        className="relative flex flex-1 flex-col overflow-hidden rounded-xl border bg-[#120826]"
        style={{ borderColor: `${pal.secondary}88` }}
      >
        {/* Top Centered Trading Card Banner + Circular Alien Crest Notch */}
        <div
          className="relative z-20 shrink-0 border-b px-2.5 pt-2.5 pb-4 text-center"
          style={{
            borderColor: `${pal.accent}88`,
            background: `linear-gradient(180deg, ${pal.bgTop}ee 0%, #0d051f 100%)`,
          }}
        >
          <h3
            className="text-base sm:text-xl font-black uppercase tracking-wide text-white leading-tight"
            style={{
              fontFamily: 'var(--font-pixel)',
              textShadow: `0 2px 10px ${pal.shadow}`,
            }}
          >
            {ev.title}
          </h3>

          {/* Center Emblem Notch hanging below Header */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute left-1/2 -bottom-2.5 -translate-x-1/2 flex h-5 w-6 items-center justify-center rounded-full border-2 bg-[#0b0718]"
            style={{ borderColor: pal.accent, color: pal.accent }}
          >
            <TechnoraPixelMascot className="h-2.5 w-3" />
          </div>
        </div>

        {/* Full-Bleed Illustrated Scene Window */}
        <div className="relative flex-1 min-h-[155px] sm:min-h-[195px] overflow-hidden">
          <EventArtwork title={ev.artworkTitle || ev.title} />

          {/* Hover Overlay: Centered Main Heading with Background Blur */}
          <div className="pointer-events-none absolute inset-0 z-10 flex items-center justify-center bg-[#090218]/65 px-3 text-center opacity-0 backdrop-blur-sm transition-opacity duration-200 group-hover:opacity-100">
            <span
              className="text-lg sm:text-xl font-black uppercase tracking-wider text-white leading-tight"
              style={{
                fontFamily: 'var(--font-pixel)',
                textShadow: `0 0 18px ${pal.shadow}, 0 2px 10px rgba(0,0,0,0.85)`,
              }}
            >
              {ev.title}
            </span>
          </div>

          {/* Subtle Bottom Vignette + Compact Prize/Format Strip */}
          <div className="pointer-events-none absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-[#090218] via-[#090218]/75 to-transparent" />
          <div
            className="absolute inset-x-2.5 bottom-2 flex items-center justify-between gap-1.5 rounded-md border bg-[#090218]/90 px-2.5 py-1 text-[10px] font-extrabold uppercase tracking-wider backdrop-blur-xs"
            style={{
              borderColor: `${pal.accent}66`,
              fontFamily: 'var(--font-secondary)',
            }}
          >
            <span style={{ color: pal.accent }}>
              {ev.prizeLabel}: {ev.prizeValue}
            </span>
            <span className="text-white/85">{ev.format}</span>
          </div>
        </div>

        <div className="shrink-0 text-center text-xs py-1 bg-[#0b0718] text-[#cbf838]">{EVENT_PRICING[ev.slug]?.label}</div>
        <div
          className="shrink-0 grid grid-cols-2 gap-1.5 border-t bg-[#0b0718] p-1.5"
          style={{ borderColor: `${pal.secondary}55` }}
        >
          <button
            type="button"
            onPointerDown={(e) => e.stopPropagation()}
            onClick={(e) => {
              e.stopPropagation();
              onOpenDetails(ev);
            }}
            style={{
              borderColor: `${pal.secondary}aa`,
              color: '#ffffff',
              fontFamily: 'var(--font-secondary)',
            }}
            className="flex h-7 items-center justify-center rounded-md border bg-[#160b2e] text-[10px] font-extrabold uppercase tracking-[0.14em] hover:brightness-125 active:scale-95 transition-all cursor-pointer"
          >
            DETAILS
          </button>

          <button
            type="button"
            onPointerDown={(e) => e.stopPropagation()}
            onClick={(e) => {
              e.stopPropagation();
              window.location.assign('https://register.technorafest.com/register?event=' + encodeURIComponent(ev.slug));
            }}
            style={{
              borderColor: pal.accent,
              backgroundColor: pal.accent,
              color: '#090218',
              boxShadow: `inset 0 1px 0 rgba(255,255,255,0.45), inset 0 -2px 0 rgba(0,0,0,0.18), 0 0 14px ${pal.shadow}`,
              fontFamily: 'var(--font-secondary)',
            }}
            className="flex h-7 items-center justify-center gap-1 rounded-md border text-[10px] font-black uppercase tracking-[0.14em] hover:brightness-110 active:scale-95 transition-all cursor-pointer"
          >
            <span>{['team','head'].includes(EVENT_PRICING[ev.slug]?.kind) ? 'Register & Pay' : ev.slug==='closing' ? 'Register free' : 'View status'}</span>
          </button>
        </div>
      </div>
    </div>
  );
}

export function EventGuidelinesModal({
  event,
  initialTab = 'guidelines',
  onClose,
}: {
  event: EventDirectoryItem | null;
  initialTab?: 'guidelines' | 'register';
  onClose: () => void;
}) {
  const [tab, setTab] = useState<'guidelines' | 'register'>(initialTab);

  useEffect(() => {
    queueMicrotask(() => setTab(initialTab));
  }, [event, initialTab]);

  useEffect(() => {
    if (!event) return;
    const prevBodyOverflow = document.body.style.overflow;
    const prevHtmlOverflow = document.documentElement.style.overflow;
    document.body.style.overflow = 'hidden';
    document.documentElement.style.overflow = 'hidden';

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevBodyOverflow;
      document.documentElement.style.overflow = prevHtmlOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [event, onClose]);

  if (!event) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`${event.title} ${tab}`}
      onClick={onClose}
      className="fixed inset-0 z-[200] flex items-center justify-center bg-[#04000d]/80 backdrop-blur-md p-4"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="relative flex w-full max-w-lg h-[min(720px,88svh)] flex-col rounded-lg border-2 border-[#cbf838] bg-[#17003a] p-4 sm:p-6 text-white shadow-[0_0_40px_rgba(203,248,56,0.25)]"
      >
        {/* Header */}
        <div className="shrink-0 flex items-start justify-between gap-3 border-b border-[#5c388f]/60 pb-3.5">
          <div>
            <span
              className="inline-block border border-[#cbf838] bg-[#cbf838] px-2 py-0.5 text-[10px] font-bold uppercase tracking-widest text-[#17003a]"
              style={{ fontFamily: 'var(--font-secondary)' }}
            >
              {event.badge}
            </span>
            <h3
              className="mt-1.5 text-xl sm:text-2xl font-black uppercase tracking-tight text-white"
              style={{ fontFamily: 'var(--font-pixel)' }}
            >
              {event.title}
            </h3>
            <div
              className="mt-0.5 text-[11px] font-bold uppercase tracking-wider text-[#cbf838]/85"
              style={{ fontFamily: 'var(--font-secondary)' }}
            >
              {event.category}
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close guidelines popup"
            className="flex h-9 w-9 shrink-0 items-center justify-center border border-[#5c388f] bg-[#0c0420] text-white hover:border-[#cbf838] hover:text-[#cbf838] transition-colors cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Two Tab Buttons: GUIDELINES & REGISTER */}
        <div className="shrink-0 mt-3.5 grid grid-cols-2 gap-2.5">
          <button
            type="button"
            onClick={() => setTab('guidelines')}
            className={`border-2 py-2 text-xs font-bold uppercase tracking-wider transition-colors cursor-pointer ${
              tab === 'guidelines'
                ? 'border-[#cbf838] bg-[#cbf838] text-[#17003a]'
                : 'border-[#5c388f] bg-[#0c0420] text-white/80 hover:border-[#cbf838] hover:text-[#cbf838]'
            }`}
            style={{ fontFamily: 'var(--font-secondary)' }}
          >
            GUIDELINES
          </button>
          <button
            type="button"
            onClick={() => window.location.assign('https://register.technorafest.com/register?event=' + encodeURIComponent(event.slug))}
            className={`border-2 py-2 text-xs font-bold uppercase tracking-wider transition-colors cursor-pointer ${
              tab === 'register'
                ? 'border-[#cbf838] bg-[#cbf838] text-[#17003a]'
                : 'border-[#5c388f] bg-[#0c0420] text-white/80 hover:border-[#cbf838] hover:text-[#cbf838]'
            }`}
            style={{ fontFamily: 'var(--font-secondary)' }}
          >
            REGISTER
          </button>
        </div>

        {/* Scrollable Middle Body (same height across both tabs) */}
        <div className="mt-3.5 flex-1 min-h-0 overflow-y-auto pr-1">
          {tab === 'guidelines' && (
            <>
              <p className="text-xs sm:text-sm leading-relaxed text-white/85">
                {event.description}
              </p>

              <div
                className="mt-3 grid grid-cols-2 gap-2.5"
                style={{ fontFamily: 'var(--font-secondary)' }}
              >
                <div className="border border-[#cbf838]/50 bg-[#0c0420] px-3 py-2">
                  <div className="text-[10px] font-bold uppercase tracking-wider text-white/60">
                    {event.prizeLabel}
                  </div>
                  <div className="text-sm font-black uppercase text-[#cbf838]">
                    {event.prizeValue}
                  </div>
                </div>
                <div className="border border-[#5c388f] bg-[#0c0420] px-3 py-2">
                  <div className="text-[10px] font-bold uppercase tracking-wider text-white/60">
                    FORMAT
                  </div>
                  <div className="text-sm font-black uppercase text-white">
                    {event.format}
                  </div>
                </div>
              </div>

              <div className="mt-4">
                <div
                  className="text-xs font-bold uppercase tracking-[0.2em] text-[#cbf838]"
                  style={{ fontFamily: 'var(--font-secondary)' }}
                >
                  EVENT GUIDELINES
                </div>
                <ul className="mt-2.5 space-y-2">
                  {event.guidelines.map((rule, i) => (
                    <li
                      key={i}
                      className="flex items-start gap-2.5 border border-[#5c388f]/45 bg-[#0c0420]/80 px-3 py-2 text-xs leading-relaxed text-white/85"
                    >
                      <span
                        className="mt-0.5 shrink-0 text-[11px] font-bold text-[#cbf838]"
                        style={{ fontFamily: 'var(--font-secondary)' }}
                      >
                        {String(i + 1).padStart(2, '0')}.
                      </span>
                      <span>{rule}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </>
          )}
          <div hidden={tab!=='register'} className="h-full">
            <Booking key={event.slug} event={event} placeholder={(
            <div className="flex h-full flex-col items-center justify-center border border-[#cbf838]/45 bg-[#0c0420]/90 p-5 text-center">
              <div className="mx-auto flex h-14 w-14 items-center justify-center border border-[#cbf838]/60 bg-[#17003a]">
                <TechnoraPixelMascot className="h-8 w-9 text-[#cbf838]" />
              </div>
              <div
                className="mt-4 text-xl sm:text-2xl font-bold tracking-wider text-[#cbf838]"
                style={{ fontFamily: 'var(--font-pixel)' }}
              >
                Registrations Opening Soon!
              </div>
              <p className="mt-2.5 text-xs sm:text-sm leading-relaxed text-white/80">
                Online slot booking for <span className="font-bold text-white">{event.title}</span> is opening shortly. Stay tuned for live registration updates!
              </p>
              <div
                className="mt-4 inline-block border border-[#5c388f] bg-[#17003a] px-3.5 py-1.5 text-[11px] font-bold uppercase tracking-widest text-white/85"
                style={{ fontFamily: 'var(--font-secondary)' }}
              >
                11 &amp; 12 JANUARY 2027 · SIAS VAZHAYUR
              </div>
            </div>
            )} />
          </div>
        </div>

        {/* Footer Actions */}
        <div className="shrink-0 mt-4 flex flex-wrap items-center justify-end gap-3 border-t border-[#5c388f]/60 pt-3.5">
          <button
            type="button"
            onClick={() => setTab(tab === 'guidelines' ? 'register' : 'guidelines')}
            className="border-2 border-[#cbf838] bg-[#cbf838] px-5 py-2 text-xs font-bold uppercase tracking-wider text-[#17003a] hover:bg-white transition-colors cursor-pointer"
            style={{ fontFamily: 'var(--font-secondary)' }}
          >
            {tab === 'guidelines' ? 'REGISTER' : 'VIEW GUIDELINES'}
          </button>
        </div>
      </div>
    </div>
  );
}

function WalkingTechnoraMascot({
  isWalking,
  direction,
}: {
  isWalking: boolean;
  direction: 1 | -1;
}) {
  const [stepFrame, setStepFrame] = useState(0);

  useEffect(() => {
    if (!isWalking) {
      queueMicrotask(() => setStepFrame(0));
      return;
    }
    const timer = window.setInterval(() => {
      setStepFrame((f) => (f === 0 ? 1 : 0));
    }, 110);
    return () => window.clearInterval(timer);
  }, [isWalking]);

  return (
    <div className="relative flex flex-col items-center pointer-events-none select-none">
      {/* Pixel Alien Mascot with slow 2-frame walk bob */}
      <div
        className={`relative transition-transform duration-200 ${
          direction === -1 ? '-scale-x-100' : ''
        } ${isWalking && stepFrame === 1 ? '-translate-y-1.5' : 'translate-y-0'}`}
      >
        <TechnoraPixelMascot className="h-8 w-9 sm:h-9 sm:w-10 text-[#cbf838] drop-shadow-[0_0_10px_rgba(203,248,56,0.65)]" />
        {/* Animated walking pixel feet */}
        <div className="mx-auto -mt-0.5 flex w-6 sm:w-7 justify-between px-1">
          <span
            className={`h-1.5 w-1.5 bg-[#cbf838] transition-transform duration-200 ${
              isWalking ? (stepFrame === 0 ? 'translate-y-0' : '-translate-y-1.5') : ''
            }`}
          />
          <span
            className={`h-1.5 w-1.5 bg-[#cbf838] transition-transform duration-200 ${
              isWalking ? (stepFrame === 1 ? 'translate-y-0' : '-translate-y-1.5') : ''
            }`}
          />
        </div>
      </div>
      {/* Ground contact shadow */}
      <div
        className={`mt-0.5 h-2 rounded-[100%] bg-black/75 blur-[1px] transition-all duration-200 ${
          isWalking && stepFrame === 1 ? 'w-7 opacity-60' : 'w-10 opacity-90'
        }`}
      />
    </div>
  );
}

export function EventDirectoryCarousel({
  onNavigateSponsorship,
}: {
  onNavigateSponsorship?: () => void;
}) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [isWalking, setIsWalking] = useState(false);
  const [walkDir, setWalkDir] = useState<1 | -1>(1);
  const [walkDuration, setWalkDuration] = useState(1.35);
  const [detailsEvent, setDetailsEvent] = useState<EventDirectoryItem | null>(null);
  const [modalInitialTab, setModalInitialTab] = useState<'guidelines' | 'register'>('guidelines');
  const [windowWidth, setWindowWidth] = useState(1280);
  const [holdDir, setHoldDir] = useState<-1 | 0 | 1>(0);
  const activeIndexRef = useRef(0);
  const walkTimerRef = useRef<number | null>(null);
  const holdDelayRef = useRef<number | null>(null);
  const holdDidStepRef = useRef(false);
  const touchStartRef = useRef<{ x: number; y: number } | null>(null);

  const items = useEventDirectory();
  const total = items.length;

  useEffect(() => {
    const syncWidth = () => setWindowWidth(window.innerWidth);
    syncWidth();
    window.addEventListener('resize', syncWidth);
    return () => window.removeEventListener('resize', syncWidth);
  }, []);

  useEffect(() => {
    return () => {
      if (walkTimerRef.current !== null) {
        window.clearTimeout(walkTimerRef.current);
      }
      if (holdDelayRef.current !== null) {
        window.clearTimeout(holdDelayRef.current);
      }
    };
  }, []);

  const isMobile = windowWidth < 640;
  const cardWidth = isMobile ? 244 : 292;
  const cardGap = isMobile ? 22 : 42;
  const stepWidth = cardWidth + cardGap;
  // Position mascot on the left-quarter on desktop (so upcoming gallery cards stretch right) & centered on mobile
  const anchorX = isMobile ? windowWidth / 2 : Math.min(windowWidth * 0.22, 320);

  const goToIndex = (nextIdx: number) => {
    const clamped = Math.max(0, Math.min(total - 1, nextIdx));
    if (clamped === activeIndexRef.current) return;
    const distance = Math.abs(clamped - activeIndexRef.current);
    const durationSec = Math.max(0.43, distance * 0.38);
    setWalkDir(clamped > activeIndexRef.current ? 1 : -1);
    setWalkDuration(durationSec);
    activeIndexRef.current = clamped;
    setActiveIndex(clamped);
    setIsWalking(true);
    if (walkTimerRef.current !== null) {
      window.clearTimeout(walkTimerRef.current);
    }
    walkTimerRef.current = window.setTimeout(() => {
      setIsWalking(false);
    }, durationSec * 1000);
  };

  const stepBy = (delta: number) => {
    if (delta > 0 && activeIndexRef.current === total - 1) {
      onNavigateSponsorship?.();
      return;
    }
    if (delta < 0 && activeIndexRef.current === 0) {
      return;
    }
    goToIndex(activeIndexRef.current + delta);
  };

  const startHold = (dir: -1 | 1) => {
    holdDidStepRef.current = false;
    if (holdDelayRef.current !== null) {
      window.clearTimeout(holdDelayRef.current);
    }
    holdDelayRef.current = window.setTimeout(() => {
      holdDidStepRef.current = true;
      setHoldDir(dir);
    }, 260);
  };

  const stopHold = () => {
    if (holdDelayRef.current !== null) {
      window.clearTimeout(holdDelayRef.current);
      holdDelayRef.current = null;
    }
    setHoldDir(0);
  };

  useEffect(() => {
    if (holdDir === 0) return;
    const stepOnce = () => {
      if (holdDir === 1 && activeIndexRef.current === total - 1) {
        setHoldDir(0);
        return;
      }
      const next = Math.max(0, Math.min(total - 1, activeIndexRef.current + holdDir));
      if (next === activeIndexRef.current) return;
      setWalkDir(holdDir);
      setWalkDuration(0.43);
      activeIndexRef.current = next;
      setActiveIndex(next);
      setIsWalking(true);
      if (walkTimerRef.current !== null) {
        window.clearTimeout(walkTimerRef.current);
      }
      walkTimerRef.current = window.setTimeout(() => {
        setIsWalking(false);
      }, 430);
    };

    stepOnce();
    const interval = window.setInterval(stepOnce, 430);
    return () => window.clearInterval(interval);
  }, [holdDir, total]);

  const trackX = anchorX - cardWidth / 2 - activeIndex * stepWidth;

  return (
    <div
      className="relative flex flex-col items-center gap-2.5 sm:gap-3 w-full select-none"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === 'ArrowRight') {
          e.preventDefault();
          stepBy(1);
        } else if (e.key === 'ArrowLeft') {
          e.preventDefault();
          stepBy(-1);
        } else if (e.key === 'Enter') {
          e.preventDefault();
          setDetailsEvent(items[activeIndex]);
        }
      }}
    >
      {/* Museum / Gallery Walk Stage */}
      <div
        className="relative w-full h-[462px] sm:h-[545px] overflow-hidden touch-pan-y"
        onTouchStart={(e) => {
          const t = e.touches[0];
          if (t) {
            touchStartRef.current = { x: t.clientX, y: t.clientY };
          }
        }}
        onTouchEnd={(e) => {
          const start = touchStartRef.current;
          touchStartRef.current = null;
          if (!start) return;
          const t = e.changedTouches[0];
          if (!t) return;
          const dx = t.clientX - start.x;
          const dy = t.clientY - start.y;
          if (Math.abs(dx) > 36 && Math.abs(dx) > Math.abs(dy) * 1.1) {
            stepBy(dx < 0 ? 1 : -1);
          }
        }}
      >
        {/* Perspective Gallery Floor */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-[86px] border-t border-[#5c388f]/75 bg-gradient-to-b from-[#1a053b]/75 via-[#0d0220]/45 to-transparent"
        />

        {/* Horizontal Sliding Gallery Wall & Floor Pads */}
        <motion.div
          animate={{ x: trackX }}
          transition={{
            type: 'tween',
            duration: walkDuration,
            ease: holdDir !== 0 ? 'linear' : [0.22, 1, 0.36, 1],
          }}
          className="absolute inset-y-0 left-0 flex items-end will-change-transform"
        >
          {items.map((ev, i) => {
            const isActive = i === activeIndex;
            const isElevated = i % 2 === 1;
            return (
              <div
                key={ev.slug}
                style={{
                  width: cardWidth,
                  marginRight: i === total - 1 ? 0 : cardGap,
                }}
                className="relative flex h-full shrink-0 flex-col items-center justify-end pb-[26px]"
              >
                {/* Staggered Framed Event Card (high / low alternating like museum wall) */}
                <div
                  className={`w-full transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                    isElevated ? '-translate-y-2 sm:-translate-y-5' : 'translate-y-0'
                  } ${
                    isActive
                      ? 'opacity-100 scale-100'
                      : 'opacity-75 hover:opacity-95 scale-[0.96]'
                  }`}
                >
                  {/* Floating "See details ↵" prompt right above the card */}
                  <div
                    className={`mb-1.5 text-left text-[11px] font-bold tracking-wider text-[#cbf838] transition-all duration-300 ${
                      isActive ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-1 pointer-events-none'
                    }`}
                    style={{ fontFamily: 'var(--font-secondary)' }}
                  >
                    See details &crarr;
                  </div>

                  <EventTradingCard
                    ev={ev}
                    onOpenDetails={(item) => {
                      if (!isActive) {
                        goToIndex(i);
                      } else {
                        setModalInitialTab('guidelines');
                        setDetailsEvent(item);
                      }
                    }}
                    onOpenRegister={(item) => {
                      if (!isActive) {
                        goToIndex(i);
                      } else {
                        setModalInitialTab('register');
                        setDetailsEvent(item);
                      }
                    }}
                    onCardClick={() => {
                      if (!isActive) {
                        goToIndex(i);
                      } else {
                        setModalInitialTab('guidelines');
                        setDetailsEvent(ev);
                      }
                    }}
                  />
                </div>

                {/* Floor Spotlight Pad directly under each card */}
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    if (!isActive) {
                      goToIndex(i);
                    } else {
                      setDetailsEvent(ev);
                    }
                  }}
                  aria-label={`Walk to ${ev.title}`}
                  className={`mt-10 sm:mt-12 h-6 w-24 rounded-[100%] border transition-all duration-300 cursor-pointer ${
                    isActive
                      ? 'border-[#cbf838] bg-[#cbf838]/25 shadow-[0_0_22px_rgba(203,248,56,0.55)] scale-110'
                      : 'border-[#5c388f]/75 bg-[#0c0420]/70 hover:border-[#cbf838]/60'
                  }`}
                />
              </div>
            );
          })}
        </motion.div>

        {/* Walking Technora Pixel Logo Character standing on the Floor Pad */}
        <div
          style={{ left: anchorX }}
          className="pointer-events-none absolute bottom-[26px] -translate-x-1/2 z-30"
        >
          <WalkingTechnoraMascot isWalking={isWalking} direction={walkDir} />
        </div>
      </div>

      {/* Left & Right Walk Buttons (Centered below stage on mobile, Bottom-Right on desktop) */}
      <div className="relative sm:absolute sm:right-8 sm:bottom-3 z-40 flex items-center gap-3.5 rounded-2xl border border-[#5c388f]/70 bg-[#17003a]/90 px-3.5 py-2.5 shadow-[0_0_24px_rgba(23,0,58,0.85)] backdrop-blur-sm select-none">
          <button
            type="button"
            aria-label="Walk left"
            onPointerDown={() => startHold(-1)}
            onPointerUp={stopHold}
            onPointerLeave={stopHold}
            onPointerCancel={stopHold}
            onClick={() => {
              if (holdDidStepRef.current) {
                holdDidStepRef.current = false;
                return;
              }
              stepBy(-1);
            }}
            className="grid size-10 place-items-center rounded-xl border-2 border-[#ef4444] bg-[#ef4444]/15 text-[#ef4444] ring-1 ring-inset ring-[#ef4444]/35 shadow-[0_0_14px_rgba(239,68,68,0.35)] hover:bg-[#ef4444] hover:text-white active:scale-95 transition-all cursor-pointer"
          >
            <ArrowLeft className="h-4 w-4" />
          </button>

          <div
            className="flex min-w-[5.25rem] flex-col items-center gap-1"
            style={{ fontFamily: 'var(--font-secondary)' }}
          >
            <div className="flex items-baseline gap-1 text-base font-extrabold tabular-nums leading-none">
              <span className="text-[#cbf838] drop-shadow-[0_0_8px_rgba(203,248,56,0.45)]">
                {String(activeIndex + 1).padStart(2, '0')}
              </span>
              <span className="text-[#cbf838]/65 text-xs font-bold">
                / {String(total).padStart(2, '0')}
              </span>
            </div>

            <div className="relative h-1.5 w-20 overflow-hidden rounded-full border border-[#5c388f]/75 bg-[#0c0420]/90">
              <div
                className="h-full rounded-full bg-[#cbf838] shadow-[0_0_8px_rgba(203,248,56,0.7)] transition-all duration-300"
                style={{ width: `${((activeIndex + 1) / total) * 100}%` }}
              />
            </div>
          </div>

          <button
            type="button"
            aria-label={activeIndex === total - 1 ? 'Move down to Sponsorship' : 'Walk right'}
            onPointerDown={() => {
              if (activeIndexRef.current < total - 1) startHold(1);
            }}
            onPointerUp={stopHold}
            onPointerLeave={stopHold}
            onPointerCancel={stopHold}
            onClick={() => {
              if (holdDidStepRef.current) {
                holdDidStepRef.current = false;
                return;
              }
              stepBy(1);
            }}
            className={`grid size-10 place-items-center rounded-xl border-2 border-[#ef4444] ring-1 ring-inset ring-[#ef4444]/35 shadow-[0_0_14px_rgba(239,68,68,0.35)] active:scale-95 transition-all cursor-pointer ${
              activeIndex === total - 1
                ? 'bg-[#ef4444] text-white hover:bg-[#dc2626]'
                : 'bg-[#ef4444]/15 text-[#ef4444] hover:bg-[#ef4444] hover:text-white'
            }`}
          >
            {activeIndex === total - 1 ? (
              <ArrowDown className="h-4 w-4" />
            ) : (
              <ArrowRight className="h-4 w-4" />
            )}
          </button>
        </div>

      <EventGuidelinesModal
        event={detailsEvent}
        initialTab={modalInitialTab}
        onClose={() => setDetailsEvent(null)}
      />
    </div>
  );
}
