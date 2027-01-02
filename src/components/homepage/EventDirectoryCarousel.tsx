"use client";

import React, { useCallback, useEffect, useRef, useState } from 'react';
import { ArrowUpRight, Trophy, Users, X } from 'lucide-react';
import { animate, motion, useMotionValue, useReducedMotion, useTransform } from 'motion/react';
import { TechnoraPixelMascot } from './TechnoraIcons';
import { EventArtwork, getEventPalette } from './EventArtwork';

export interface EventDirectoryItem {
  slug: string;
  category: string;
  badge: string;
  title: string;
  description: string;
  prizeLabel: string;
  prizeValue: string;
  firstPrize?: number;
  secondPrize?: number;
  format: string;
  entryFee?: string;
  icon: 'trophy' | 'chest' | 'gamepad' | 'terminal' | 'spark';
  guidelines: string[];
  contacts?: { name: string; phone: string }[];
}

export const EVENT_DIRECTORY: EventDirectoryItem[] = [
  {
    category: '01 · TECHNICAL COMPETITIONS',
    badge: 'COMPETITION',
    slug: 'hackathon',
    title: 'HACKATHON',
    contacts: [
      { name: 'Binyamin', phone: '+91 85909 20619' },
      { name: 'Sachu Shine', phone: '+91 62380 49699' },
      { name: 'Ajsal', phone: '+91 80756 31859' },
    ],
    description:
      'Build innovative Robotics and IoT solutions under pressure and pitch your working prototype against competing teams.',
    prizeLabel: 'TOTAL PRIZE POOL',
    prizeValue: '₹70,000',
    firstPrize: 50000,
    secondPrize: 20000,
    format: 'Team',
    icon: 'trophy',
    guidelines: [
      'Teams of 2–4 students from any recognized college; valid college ID card is mandatory.',
      'Participants must bring their own laptops, chargers, and required hardware accessories.',
      'Food will be provided throughout the hackathon.',
      'Judging evaluates innovation, technical execution, usability, and final pitch clarity.',
    ],
  },
  {
    category: '01 · TECHNICAL COMPETITIONS',
    badge: 'COMPETITION',
    slug: 'paper-presentation',
    title: 'PAPER PRESENTATION',
    contacts: [{ name: 'Inziya', phone: '+91 884 832 7230' }],
    description:
      'Present original research, technical insights, and structured findings to an evaluation panel.',
    prizeLabel: 'TOTAL PRIZE POOL',
    prizeValue: '₹4,000',
    firstPrize: 4000,
    format: 'Team / Solo',
    icon: 'terminal',
    guidelines: [
      'Open to solo presenters or teams of up to 2 participants with valid college IDs.',
      'Submit original, plagiarism-free abstracts/papers on emerging tech or AI topics.',
      'Each team gets 8 minutes for presentation followed by 2 minutes of panel Q&A.',
      'Bring slides in PDF/PPTX format on a USB drive as backup.',
    ],
  },
  {
    category: '01 · TECHNICAL COMPETITIONS',
    badge: 'COMPETITION',
    slug: 'prompt-challenge',
    title: 'PROMPT CHALLENGE',
    contacts: [{ name: 'Raneem KM', phone: '+91 62385 36680' }],
    description:
      'Craft sharp, effective AI prompts to solve creative and technical tasks with speed and accuracy.',
    prizeLabel: 'TOTAL PRIZE POOL',
    prizeValue: '₹1,500',
    firstPrize: 1000,
    secondPrize: 500,
    format: 'Solo',
    icon: 'terminal',
    guidelines: [
      'Individual competition; valid student ID is required at check-in.',
      'Tasks cover structured reasoning, code generation, and creative synthesis under time limits.',
      'Only approved AI tools and terminals provided at the arena may be used.',
      'Scored on output accuracy, prompt efficiency, and completion time.',
    ],
  },
  {
    category: '01 · TECHNICAL COMPETITIONS',
    badge: 'COMPETITION',
    slug: 'quiz',
    title: 'QUIZ',
    contacts: [{ name: 'Finziya', phone: '+91 99611 91088' }],
    description:
      'Test your breadth of knowledge across tech, logic, and general trivia in a fast-paced showdown.',
    prizeLabel: 'TOTAL PRIZE POOL',
    prizeValue: '₹1,500',
    firstPrize: 1000,
    secondPrize: 500,
    format: 'Team',
    icon: 'trophy',
    guidelines: [
      'Teams of 2 participants; cross-department pairs are permitted.',
      'Format includes a written prelims round followed by rapid-fire and buzzer finals.',
      'Mobile phones, smartwatches, and external reference materials are strictly prohibited.',
      'Quizmaster’s decision is final on all tie-breakers and scoring.',
    ],
  },
  {
    category: '02 · EXPERIENCE & GAMING',
    badge: 'EXPERIENCE',
    slug: 'treasure-hunt',
    title: 'TREASURE HUNT',
    description:
      'Follow clues, solve riddles, and race across campus checkpoints to crack the final mystery first.',
    prizeLabel: 'TOTAL PRIZE POOL',
    prizeValue: '₹10,000',
    firstPrize: 10000,
    format: 'Team of 4',
    entryFee: '₹200 per head',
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
    prizeLabel: 'TOTAL PRIZE POOL',
    prizeValue: '₹5,000',
    firstPrize: 5000,
    format: 'Team of 3–4',
    entryFee: '₹100 per head',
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
    entryFee: '₹150 per team',
    description:
      'Jump into high-intensity arena matches and outmaneuver rivals for top-bracket placement.',
    prizeLabel: 'TOTAL PRIZE POOL',
    prizeValue: '₹3,000',
    firstPrize: 2000,
    secondPrize: 1000,
    format: 'Team of 3',
    icon: 'gamepad',
    guidelines: [
      'Squad knockout bracket; bring your own fully charged mobile devices.',
      'Standard tournament APK/version provided at the arena; mods or hacks mean instant ban.',
      'Custom room lobby settings and map pools are announced before each round.',
      'Report to the gaming desk 15 minutes prior to your bracket call.',
    ],
  },
  {
    category: '02 · EXPERIENCE & GAMING',
    badge: 'GAMING',
    slug: 'efootball',
    title: 'eFOOTBALL',
    entryFee: '₹50 per head',
    description:
      'Compete head-to-head on the virtual pitch with tactical play, quick reactions, and match control.',
    prizeLabel: 'TOTAL PRIZE POOL',
    prizeValue: '₹1,500',
    firstPrize: 1000,
    secondPrize: 500,
    format: 'Solo',
    icon: 'gamepad',
    guidelines: [
      '1v1 knockout tournament; bring your own mobile device with updated eFootball.',
      'Match duration, extra time, and penalty rules follow standard arena brackets.',
      'Stable network/hotspot backup is recommended; disconnects are reviewed by referees.',
      'Top two finalists win cash prizes.',
    ],
  },
  {
    category: '02 · EXPERIENCE & GAMING',
    badge: 'GAMING',
    slug: 'pubg',
    title: 'PUBG',
    entryFee: '₹50 per head',
    description:
      'Drop in, manage resources, and survive to the final circle in squad or solo tournament rounds.',
    prizeLabel: 'TOTAL PRIZE POOL',
    prizeValue: '₹1,500',
    firstPrize: 1000,
    secondPrize: 500,
    format: 'Squad',
    icon: 'gamepad',
    guidelines: [
      'Mobile-only tournament; emulators, triggers, and third-party plugins are prohibited.',
      'Scoring combines placement points and finish/elimination points across rounds.',
      'Players must join the custom room within 10 minutes of room ID/password release.',
      'Top squads advance to the final drop.',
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
    entryFee: '₹100 per head',
    description:
      'Capture, frame, and edit compelling on-spot footage that tells a story from the festival floor.',
    prizeLabel: 'TOTAL PRIZE POOL',
    prizeValue: '₹2,300',
    firstPrize: 1500,
    secondPrize: 800,
    format: 'Solo / Duo',
    icon: 'spark',
    guidelines: [
      'Solo or duo entry; shoot and edit entirely within the festival premises and deadline.',
      'Theme/prompt is given on the spot; phone or DSLR cameras are both allowed.',
      'Final reel/video must be original footage captured during Technora 4.0.',
      'Judged on storytelling, framing, pacing, and audio-visual polish.',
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
    prizeValue: '₹1,000',
    format: 'Workshop',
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
    title: 'AI-INTEGRATED DIGITAL MARKETING',
    description:
      'Learn practical ways to apply AI tools to campaigns, content workflows, and audience growth.',
    prizeLabel: 'AVAILABILITY',
    prizeValue: 'Limited seats',
    format: 'Workshop',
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
    prizeLabel: 'AVAILABILITY',
    prizeValue: 'Limited seats',
    format: 'Workshop',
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
    title: 'STALLS',
    description:
      'Set up a stall at TECHNORA 4.0 to showcase your products or projects.',
    prizeLabel: 'BOOKING',
    prizeValue: 'Enquire now',
    format: 'Exhibitor',
    contacts: [{ name: 'Technora', phone: '+91 73062 31975' }],
    icon: 'spark',
    guidelines: [
      'Contact the organisers for stall availability and fees.',
      'The event takes place on 11–12 January 2027 at SAFI Institute, Vazhayur.',
    ],
  },
];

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

const EVENT_POSTERS: Record<string, string> = {
  HACKATHON: '/images/events/hackathon.webp',
  'PAPER PRESENTATION': '/images/events/paper-presentation.webp',
  'PROMPT CHALLENGE': '/images/events/prompt-challenge.webp',
  QUIZ: '/images/events/quiz.webp',
  'ESCAPE ROOM': '/images/events/escape-room.webp',
  'TREASURE HUNT': '/images/events/treasure-hunt.webp',
  'GAME CENTER': '/images/events/game-center.webp',
  eFOOTBALL: '/images/events/efootball.webp',
  PUBG: '/images/events/pubg.webp',
  'MINI MILITIA': '/images/events/mini-militia.webp',
  'QUANTUM COMPUTING': '/images/events/quantum-computing.webp',
  'AI-INTEGRATED DIGITAL MARKETING': '/images/events/ai-digital-marketing.webp',
  'STOCK MARKET & TRADING': '/images/events/stock-market.webp',
  'SPOT VIDEO & VIDEOGRAPHY': '/images/events/spot-video.webp',
  STALLS: '/images/events/tech-stalls.webp',
};

export function EventTradingCard({
  ev,
  onOpenDetails,
  onOpenRegister,
  onCardClick,
  fitStage = false,
}: {
  ev: EventDirectoryItem;
  onOpenDetails: (ev: EventDirectoryItem) => void;
  onOpenRegister: (ev: EventDirectoryItem) => void;
  onCardClick?: () => void;
  fitStage?: boolean;
}) {
  const pal = getEventPalette(ev.title, ev.category);

  const poster = EVENT_POSTERS[ev.title];
  if (poster) {
    return (
      <button
        type="button"
        onClick={onCardClick ?? (() => onOpenDetails(ev))}
        aria-label={`${ev.title} details and registration`}
        data-event-poster
        className={fitStage ? 'flex min-h-0 flex-1 items-center justify-center p-1' : 'block w-full'}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={poster}
          loading="lazy"
          alt={`${ev.title} event poster`}
          width={1200}
          height={1697}
          draggable={false}
          className="h-auto max-h-full w-auto max-w-full cursor-pointer object-contain outline-2 outline-[#67f4de]"
        />
      </button>
    );
  }

  return (
    <div
      onClick={onCardClick}
      style={{
        backgroundColor: pal.bgBottom,
        borderColor: pal.accent,
        boxShadow: `0 0 0 1px ${pal.shadow}`,
      }}
      className={`group relative flex w-full flex-col overflow-hidden rounded-[15px] border-2 bg-[#022d36] p-1.5 text-white cursor-pointer ${fitStage ? "min-h-0 flex-none aspect-[3/4] sm:flex-1 sm:aspect-auto" : "h-full min-h-[325px] sm:min-h-[385px]"}`}
    >
      {/* Inner Double-Framed Trading Card Bezel */}
      <div
        style={{ backgroundColor: pal.bgBottom, borderColor: `${pal.accent}99` }}
        className="relative flex flex-1 flex-col overflow-hidden rounded-[11px] border border-[#b8fff1]/60 bg-[#022d36]"
      >
        {/* Top Centered Trading Card Banner + Circular Alien Crest Notch */}
        <div
          style={{ backgroundColor: pal.bgTop }}
          className="relative z-20 shrink-0 px-2.5 pt-2.5 pb-3 text-center bg-[#022d36]"
        >
          <h3
            className="text-base sm:text-xl font-black uppercase tracking-wide text-white leading-tight"
            style={{
              fontFamily: 'var(--font-pixel)',
            }}
          >
            {ev.title}
          </h3>

          <div className="mx-auto mt-1.5 h-[3px] w-3/4 rounded-full" style={{ backgroundColor: pal.accent }} />
        </div>

        {/* Full-Bleed Illustrated Scene Window */}
        <div className={`relative flex-1 overflow-hidden ${fitStage ? "min-h-0" : "min-h-[155px] sm:min-h-[195px]"}`} style={{ backgroundColor: pal.bgTop }}>
          <EventArtwork title={ev.title} />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-0 h-1/5 max-h-10"
            style={{ background: `linear-gradient(to bottom, ${pal.bgTop}, ${pal.bgTop}00)` }}
          />

          {/* Subtle Bottom Vignette + Compact Prize/Format Strip */}
        </div>

        <div className="flex shrink-0 items-center gap-2 border-t px-2.5 py-2 sm:px-3" style={{ backgroundColor: pal.bgBottom, borderColor: `${pal.accent}55` }}>
          <Trophy className="h-4 w-4 shrink-0" style={{ color: pal.accent }} aria-hidden="true" />
          <div className="min-w-0 flex-1 leading-tight">
            <div className="text-[8px] font-bold uppercase tracking-[0.12em]" style={{ color: pal.accent }}>{ev.prizeLabel}</div>
            <div className="truncate text-sm font-black text-white sm:text-base">{ev.prizeValue}</div>
          </div>
          <div className="h-7 w-px opacity-35" style={{ backgroundColor: pal.accent }} />
          <Users className="h-4 w-4 shrink-0" style={{ color: pal.accent }} aria-hidden="true" />
          <span className="max-w-[38%] truncate text-[10px] font-extrabold uppercase tracking-wide text-[#e4fffb]">{ev.format}</span>
        </div>

        {/* Two Themed Action Buttons at Bottom */}
        <div
          className="shrink-0 grid grid-cols-2 gap-1.5 border-t p-1.5"
          style={{ backgroundColor: pal.bgBottom, borderColor: `${pal.accent}55` }}
        >
          <button
            type="button"
            onPointerDown={(e) => e.stopPropagation()}
            onClick={(e) => {
              e.stopPropagation();
              onOpenDetails(ev);
            }}
            style={{
              borderColor: pal.accent,
              backgroundColor: pal.bgTop,
              color: '#ffffff',
              fontFamily: 'var(--font-secondary)',
            }}
            className="flex h-8 items-center justify-center rounded-lg border text-[10px] font-extrabold uppercase tracking-[0.1em] hover:brightness-125 active:scale-95 transition-all cursor-pointer"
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
              color: pal.ink,
              boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.4), inset 0 -2px 0 rgba(0,0,0,0.14)',
              fontFamily: 'var(--font-secondary)',
            }}
            className="flex h-8 items-center justify-center gap-1 rounded-lg border text-[10px] font-black uppercase tracking-[0.08em] hover:brightness-110 active:scale-95 transition-all cursor-pointer"
          >
            <span>REGISTER</span><ArrowUpRight className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
      <div className="pointer-events-none absolute inset-1.5 z-30 flex items-center justify-center rounded-[13px] bg-[#090218]/25 px-4 text-center opacity-0 backdrop-blur-md transition-opacity duration-200 group-hover:opacity-100 group-focus-within:opacity-100">
        <span
          className="text-lg font-black uppercase leading-tight tracking-wider text-white sm:text-xl"
          style={{
            fontFamily: 'var(--font-pixel)',
            textShadow: `0 0 18px ${pal.shadow}, 0 2px 10px rgba(0,0,0,0.85)`,
          }}
        >
          {ev.title}
        </span>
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
      aria-label={`${event.title} Guidelines`}
      onClick={onClose}
      className="fixed inset-0 z-[200] flex items-center justify-center bg-[#04000d]/80 backdrop-blur-md p-4"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="relative flex w-full max-w-lg h-[min(560px,82svh)] flex-col rounded-lg border-2 border-[#cbf838] bg-[#17003a] p-4 sm:p-6 text-white shadow-[0_0_40px_rgba(203,248,56,0.25)]"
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
              className="mt-1.5 text-xl sm:text-2xl font-black uppercase tracking-tight text-white [overflow-wrap:anywhere]"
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
        <div className="technora-scrollbar mt-3.5 flex-1 min-h-0 overflow-y-auto pr-1">
          {tab === 'guidelines' ? (
            <>
              <p className="text-xs sm:text-sm leading-relaxed text-white/85">
                {event.description}
              </p>
              {event.entryFee && (
                <p className="mt-2 text-sm font-bold text-[#cbf838]">
                  Entry fee · {event.entryFee}
                </p>
              )}

              {event.firstPrize !== undefined ? (
                <>
                  <div className="mt-3 grid grid-cols-2 gap-2.5" style={{ fontFamily: 'var(--font-secondary)' }}>
                    <div className="border border-[#cbf838]/50 bg-[#0c0420] px-3 py-2">
                      <div className="text-[10px] font-bold uppercase tracking-wider text-white/60">FIRST PRIZE</div>
                      <div className="text-sm font-black uppercase text-[#cbf838]">
                        ₹{event.firstPrize.toLocaleString('en-IN')}
                      </div>
                    </div>
                    {event.secondPrize !== undefined ? (
                      <div className="border border-[#5c388f] bg-[#0c0420] px-3 py-2">
                        <div className="text-[10px] font-bold uppercase tracking-wider text-white/60">SECOND PRIZE</div>
                        <div className="text-sm font-black uppercase text-white">
                          ₹{event.secondPrize.toLocaleString('en-IN')}
                        </div>
                      </div>
                    ) : (
                      <div className="border border-[#5c388f] bg-[#0c0420] px-3 py-2">
                        <div className="text-[10px] font-bold uppercase tracking-wider text-white/60">FORMAT</div>
                        <div className="text-sm font-black uppercase text-white">{event.format}</div>
                      </div>
                    )}
                  </div>
                  {event.secondPrize !== undefined && (
                    <div className="mt-2.5 border border-[#5c388f] bg-[#0c0420] px-3 py-2" style={{ fontFamily: 'var(--font-secondary)' }}>
                      <div className="text-[10px] font-bold uppercase tracking-wider text-white/60">FORMAT</div>
                      <div className="text-sm font-black uppercase text-white">{event.format}</div>
                    </div>
                  )}
                </>
              ) : (
                <div className="mt-3 grid grid-cols-2 gap-2.5" style={{ fontFamily: 'var(--font-secondary)' }}>
                  <div className="border border-[#cbf838]/50 bg-[#0c0420] px-3 py-2">
                    <div className="text-[10px] font-bold uppercase tracking-wider text-white/60">{event.prizeLabel}</div>
                    <div className="text-sm font-black uppercase text-[#cbf838]">{event.prizeValue}</div>
                  </div>
                  <div className="border border-[#5c388f] bg-[#0c0420] px-3 py-2">
                    <div className="text-[10px] font-bold uppercase tracking-wider text-white/60">FORMAT</div>
                    <div className="text-sm font-black uppercase text-white">{event.format}</div>
                  </div>
                </div>
              )}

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
              {event.contacts && (
                <section className="mt-4" style={{ fontFamily: 'var(--font-secondary)' }}>
                  <h3 className="text-xs font-bold uppercase tracking-[0.2em] text-[#cbf838]">
                    Contact details
                  </h3>
                  <ul className="mt-2.5 divide-y divide-[#5c388f]/45 border border-[#5c388f]/45 bg-[#0c0420]/80">
                    {event.contacts.map(({ name, phone }) => (
                      <li key={phone}>
                        <a
                          href={'tel:' + phone.replace(/\s/g, '')}
                          className="flex flex-wrap justify-between gap-x-3 px-3 py-3 text-xs text-white hover:bg-white/5 sm:text-sm"
                        >
                          <span>{name}</span>
                          <span className="whitespace-nowrap text-[#cbf838] underline underline-offset-2">{phone}</span>
                        </a>
                      </li>
                    ))}
                  </ul>
                </section>
              )}
            </>
          ) : (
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
            </div>
          )}
        </div>

        {/* Footer Actions */}
        <div className="shrink-0 mt-4 flex flex-wrap items-center justify-end gap-3 border-t border-[#5c388f]/60 pt-3.5">
          <button
            type="button"
            onClick={() => window.location.assign('https://register.technorafest.com/register?event=' + encodeURIComponent(event.slug))}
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
    }, 92);
    return () => window.clearInterval(timer);
  }, [isWalking]);

  return (
    <div className="relative flex flex-col items-center pointer-events-none select-none">
      {/* Pixel Alien Mascot with slow 2-frame walk bob */}
      <div
        className={`relative transition-transform duration-150 ${
          direction === -1 ? '-scale-x-100' : ''
        } ${isWalking && stepFrame === 1 ? '-translate-y-1.5 rotate-3' : isWalking ? 'translate-y-0 -rotate-2' : 'translate-y-0'}`}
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
  horizontalOnly = false,
}: {
  onNavigateSponsorship?: () => void;
  horizontalOnly?: boolean;
}) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [detailsEvent, setDetailsEvent] = useState<EventDirectoryItem | null>(null);
  const [modalInitialTab, setModalInitialTab] = useState<'guidelines' | 'register'>('guidelines');
  const [windowWidth, setWindowWidth] = useState(1280);
  const [stageWidth, setStageWidth] = useState(0);
  const stageRef = useRef<HTMLDivElement>(null);
  const activeIndexRef = useRef(0);
  const furthestIndex = useRef(0);
  const pendingExit = useRef(false);
  const position = useMotionValue(0);
  const reduceMotion = useReducedMotion();

  const items = EVENT_DIRECTORY;
  const total = items.length;

  useEffect(() => {
    const syncWidth = () => setWindowWidth(window.innerWidth);
    syncWidth();
    window.addEventListener('resize', syncWidth);
    return () => window.removeEventListener('resize', syncWidth);
  }, []);

  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;
    const observer = new ResizeObserver(([entry]) => {
      setStageWidth(entry.contentRect.width);
    });
    observer.observe(stage);
    return () => observer.disconnect();
  }, []);

  const isMobile = windowWidth < 640;
  const cardWidth = isMobile ? 244 : 292;
  const cardGap = isMobile ? 22 : 42;
  const stepWidth = cardWidth + cardGap;
  // Center the last card as the remaining cards clear the right half of the stage.
  const centerX = (stageWidth || windowWidth) / 2;
  const startX = isMobile ? centerX : Math.min(centerX * 0.44, 320);
  const finalSteps = Math.max(1, Math.ceil((centerX - startX) / (stepWidth * 0.6)));
  const anchorX = useTransform(position, value => {
    const remaining = total - 1 - value;
    return startX + (centerX - startX) * Math.max(0, 1 - remaining / finalSteps);
  });

  useEffect(() => {
    const unsubscribe = position.on('animationComplete', () => {
      if (!pendingExit.current) return;
      pendingExit.current = false;
      onNavigateSponsorship?.();
    });
    return () => {
      pendingExit.current = false;
      unsubscribe();
    };
  }, [position, onNavigateSponsorship, detailsEvent, horizontalOnly]);

  const goToIndex = useCallback((index: number) => {
    pendingExit.current = false;
    // On the first pass, even distant card clicks advance through unseen events in order.
    const limit = horizontalOnly ? total - 1 : Math.min(total - 1, furthestIndex.current + 1);
    const target = Math.max(0, Math.min(limit, index));
    furthestIndex.current = Math.max(furthestIndex.current, target);
    activeIndexRef.current = target;
    setActiveIndex(target);
    position.stop();
    if (reduceMotion) position.set(target);
    else animate(position, target, { duration: 0.34, ease: [0.22, 1, 0.36, 1] });
  }, [horizontalOnly, position, reduceMotion, total]);

  const stepBy = useCallback((delta: number, vertical = false) => {
    if (vertical && !horizontalOnly && delta > 0 && activeIndexRef.current === total - 1) {
      if (position.isAnimating()) pendingExit.current = true;
      else onNavigateSponsorship?.();
      return;
    }
    goToIndex(activeIndexRef.current + delta);
  }, [goToIndex, horizontalOnly, onNavigateSponsorship, position, total]);

  useEffect(() => {
    const gallery = stageRef.current?.closest<HTMLElement>('#events');
    if (!gallery || detailsEvent) return;

    // Short screens may reach the bottom with the heading already above the viewport.
    const aligned = () => {
      const rect = gallery.getBoundingClientRect();
      const offset = window.innerHeight - rect.height;
      return rect.top <= Math.max(0, offset) + 2 && rect.top >= Math.min(0, offset) - 2;
    };
    // Set the gesture policy before touchstart so the browser cannot take over mid-swipe.
    const syncTouchAction = () => {
      gallery.style.touchAction = aligned() ? 'pinch-zoom' : '';
    };
    if (!horizontalOnly) {
      syncTouchAction();
      window.addEventListener('scroll', syncTouchAction, { passive: true });
      window.addEventListener('resize', syncTouchAction);
    }
    let start: { x: number; y: number; vertical: boolean } | null = null;
    let axis: 'x' | 'y' | null = null;
    const cancel = () => {
      if (axis) goToIndex(activeIndexRef.current);
      start = null;
      axis = null;
    };
    const begin = (x: number, y: number) => {
      pendingExit.current = false;
      cancel();
      start = { x, y, vertical: !horizontalOnly && aligned() };
    };
    const move = (x: number, y: number, event: Event) => {
      if (!start) return;
      const dx = start.x - x;
      const dy = start.y - y;
      const index = activeIndexRef.current;
      if (!axis) {
        if (Math.max(Math.abs(dx), Math.abs(dy)) < 4) return;
        const vertical = Math.abs(dy) > Math.abs(dx);
        if (vertical && !start.vertical) {
          start = null;
          return;
        }
        axis = vertical ? 'y' : 'x';
        position.stop();
      }
      if (event.cancelable) event.preventDefault();
      if (reduceMotion) return;
      const offset = axis === 'x' ? dx / stepWidth : dy / 200;
      position.set(Math.max(0, Math.min(total - 1, index + Math.max(-1, Math.min(1, offset)))));
    };
    const finish = (x: number, y: number) => {
      if (!start || !axis) {
        cancel();
        return;
      }
      const vertical = axis === 'y';
      const distance = vertical ? start.y - y : start.x - x;
      start = null;
      axis = null;
      if (Math.abs(distance) >= (vertical ? 28 : 36)) {
        stepBy(Math.sign(distance), vertical);
      } else goToIndex(activeIndexRef.current);
    };
    const touchStart = (event: TouchEvent) => {
      if (event.touches.length !== 1) return cancel();
      const touch = event.touches[0];
      begin(touch.clientX, touch.clientY);
    };
    const touchMove = (event: TouchEvent) => {
      if (event.touches.length !== 1) return cancel();
      const touch = event.touches[0];
      move(touch.clientX, touch.clientY, event);
    };
    const touchEnd = (event: TouchEvent) => {
      const touch = event.changedTouches[0];
      if (touch) finish(touch.clientX, touch.clientY);
    };
    const mouseDown = (event: MouseEvent) => {
      if (event.button !== 0 || (event.target instanceof Element && event.target.closest('button:not([data-event-poster]), a'))) return;
      begin(event.clientX, event.clientY);
    };
    const mouseMove = (event: MouseEvent) => {
      if (event.buttons === 1) move(event.clientX, event.clientY, event);
    };
    let suppressClick = false;
    const mouseUp = (event: MouseEvent) => {
      if (!start) return;
      suppressClick = !!axis;
      finish(event.clientX, event.clientY);
    };
    const resetClick = () => { suppressClick = false; };
    const click = (event: MouseEvent) => {
      if (!suppressClick || !event.detail) return;
      event.preventDefault();
      event.stopPropagation();
      resetClick();
    };

    let lastWheel = -Infinity;
    let stepped = false;
    let distance = 0;
    const wheel = (event: WheelEvent) => {
      if (event.ctrlKey || start) return;
      const horizontal = event.shiftKey || Math.abs(event.deltaX) > Math.abs(event.deltaY);
      if (!horizontal && (horizontalOnly || !aligned())) return;
      const delta = horizontal ? event.deltaX || event.deltaY : event.deltaY;
      if (!delta) return;
      const now = event.timeStamp;
      // A trackpad swipe can keep sending wheel events long after the card settles.
      // Hold the gesture until the stream pauses, including diagonal momentum.
      if (now - lastWheel > 140) {
        distance = 0;
        stepped = false;
      }
      lastWheel = now;
      event.preventDefault();
      if (stepped) return;
      const unit = event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? window.innerHeight : 1;
      distance += delta * unit;
      if (Math.abs(distance) < 16) return;
      stepped = true;
      stepBy(Math.sign(distance), !horizontal);
    };

    const pageKey = (event: KeyboardEvent) => {
      if (horizontalOnly || event.defaultPrevented || !aligned() || event.ctrlKey || event.metaKey ||
          event.altKey || document.querySelector('dialog[open]')) return;
      if (event.target instanceof Element && event.target.closest('input, textarea, select, [contenteditable], button, a')) return;
      const down = ['ArrowDown', 'PageDown', 'End', ' '].includes(event.key);
      if (!down && !['ArrowUp', 'PageUp', 'Home'].includes(event.key)) return;
      event.preventDefault();
      if (!event.repeat) stepBy(down && !(event.key === ' ' && event.shiftKey) ? 1 : -1, true);
    };
    window.addEventListener('keydown', pageKey);
    gallery.addEventListener('touchstart', touchStart, { passive: true });
    gallery.addEventListener('touchmove', touchMove, { passive: false });
    gallery.addEventListener('touchend', touchEnd);
    gallery.addEventListener('touchcancel', cancel);
    gallery.addEventListener('pointerdown', resetClick, true);
    gallery.addEventListener('mousedown', mouseDown);
    window.addEventListener('mousemove', mouseMove);
    window.addEventListener('mouseup', mouseUp);
    window.addEventListener('blur', cancel);
    gallery.addEventListener('click', click, true);
    gallery.addEventListener('wheel', wheel, { passive: false });
    return () => {
      cancel();
      window.removeEventListener('scroll', syncTouchAction);
      window.removeEventListener('resize', syncTouchAction);
      gallery.style.touchAction = '';
      window.removeEventListener('keydown', pageKey);
      gallery.removeEventListener('touchstart', touchStart);
      gallery.removeEventListener('touchmove', touchMove);
      gallery.removeEventListener('touchend', touchEnd);
      gallery.removeEventListener('touchcancel', cancel);
      gallery.removeEventListener('pointerdown', resetClick, true);
      gallery.removeEventListener('mousedown', mouseDown);
      window.removeEventListener('mousemove', mouseMove);
      window.removeEventListener('mouseup', mouseUp);
      window.removeEventListener('blur', cancel);
      gallery.removeEventListener('click', click, true);
      gallery.removeEventListener('wheel', wheel);
    };
  }, [detailsEvent, goToIndex, horizontalOnly, position, reduceMotion, stepBy, stepWidth, total]);

  const trackX = useTransform(() => anchorX.get() - cardWidth / 2 - position.get() * stepWidth);
  return (
    <div
      className="relative flex h-full min-h-0 w-full flex-col items-center select-none"
      tabIndex={0}
      onKeyDown={(e) => {
        if (detailsEvent) return;
        if (!horizontalOnly && (e.key === 'ArrowDown' || e.key === 'ArrowUp')) {
          e.preventDefault();
          if (!e.repeat) stepBy(e.key === 'ArrowDown' ? 1 : -1, true);
        } else if (e.key === 'Home' || e.key === 'End') {
          e.preventDefault();
          goToIndex(e.key === 'Home' ? 0 : total - 1);
        } else if (e.key === 'ArrowRight') {
          e.preventDefault();
          stepBy(1);
        } else if (e.key === 'ArrowLeft') {
          e.preventDefault();
          stepBy(-1);
        } else if (e.key === 'Enter' && !(e.target instanceof HTMLButtonElement)) {
          e.preventDefault();
          setDetailsEvent(items[activeIndex]);
        }
      }}
    >
      {/* Museum / Gallery Walk Stage */}
      <div
        ref={stageRef}
        onDragStart={(event) => event.preventDefault()}
        className="relative my-auto w-full min-h-0 flex-1 max-h-[428px] sm:max-h-[545px] overflow-hidden"
      >
        {/* Horizontal Sliding Gallery Wall & Floor Pads */}
        <motion.div
          style={{ x: trackX }}
          className="absolute inset-y-0 left-0 flex items-end will-change-transform"
        >
          {items.map((ev, i) => {
            const isActive = i === activeIndex;
            const isElevated = i % 2 === 1;
            return (
              <div
                key={ev.title}
                style={{
                  width: cardWidth,
                  marginRight: i === total - 1 ? 0 : cardGap,
                }}
                className="relative flex h-full shrink-0 flex-col items-center justify-end pb-[26px]"
              >
                {/* Staggered Framed Event Card (high / low alternating like museum wall) */}
                <div
                  className={`flex w-full min-h-0 flex-1 flex-col pt-3 sm:pt-6 transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                    isElevated ? '-translate-y-2 sm:-translate-y-5' : 'translate-y-0'
                  } ${
                    isActive
                      ? 'opacity-100 scale-100'
                      : 'opacity-75 hover:opacity-95 scale-[0.96]'
                  }`}
                >
                  {/* Floating "See details ↵" prompt right above the card */}
                  <div
                    className={`mb-1.5 hidden text-left text-[11px] font-bold tracking-wider text-[#cbf838] transition-all duration-300 sm:block ${
                      isActive ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-1 pointer-events-none'
                    }`}
                    style={{ fontFamily: 'var(--font-secondary)' }}
                  >
                    See details &crarr;
                  </div>

                  <EventTradingCard
                    fitStage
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

                {i < total - 1 && (
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute bottom-[37px] left-[calc(50%+48px)] border-t-2 border-dashed border-[#cbf838]/45"
                    style={{ width: stepWidth - 96 }}
                  />
                )}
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
                  className={`shrink-0 mt-10 sm:mt-12 h-6 w-24 rounded-[100%] border transition-all duration-300 cursor-pointer ${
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
        <motion.div
          style={{ left: anchorX }}
          className="pointer-events-none absolute bottom-[26px] -translate-x-1/2 z-30"
        >
          <WalkingTechnoraMascot isWalking={false} direction={1} />
        </motion.div>
      </div>

      <div className="relative z-30 flex w-full shrink-0 items-center justify-center px-4 pb-14 sm:pb-16 sm:px-8">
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

      </div>

      <EventGuidelinesModal
        event={detailsEvent}
        initialTab={modalInitialTab}
        onClose={() => setDetailsEvent(null)}
      />
    </div>
  );
}
