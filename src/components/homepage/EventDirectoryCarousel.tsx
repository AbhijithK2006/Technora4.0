"use client";

import React, { useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { TechnoraPixelMascot } from './TechnoraIcons';
import { CardDeck } from '@/components/ui/card-deck';

export interface EventDirectoryItem {
  category: string;
  badge: string;
  title: string;
  description: string;
  prizeLabel: string;
  prizeValue: string;
  format: string;
  icon: 'trophy' | 'chest' | 'gamepad' | 'terminal' | 'spark';
}

export const EVENT_DIRECTORY: EventDirectoryItem[] = [
  {
    category: '01 · TECHNICAL COMPETITIONS',
    badge: 'COMPETITION',
    title: 'HACKATHON',
    description:
      'Build practical, innovative solutions under pressure and pitch your working prototype against competing teams.',
    prizeLabel: '1ST PRIZE',
    prizeValue: '₹20,000',
    format: 'Team',
    icon: 'trophy',
  },
  {
    category: '01 · TECHNICAL COMPETITIONS',
    badge: 'COMPETITION',
    title: 'PAPER PRESENTATION',
    description:
      'Present original research, technical insights, and structured findings to an evaluation panel.',
    prizeLabel: '1ST PRIZE',
    prizeValue: '₹4,000',
    format: 'Team / Solo',
    icon: 'terminal',
  },
  {
    category: '01 · TECHNICAL COMPETITIONS',
    badge: 'COMPETITION',
    title: 'PROMPT CHALLENGE',
    description:
      'Craft sharp, effective AI prompts to solve creative and technical tasks with speed and accuracy.',
    prizeLabel: '1ST PRIZE',
    prizeValue: '₹1,500',
    format: 'Solo',
    icon: 'terminal',
  },
  {
    category: '01 · TECHNICAL COMPETITIONS',
    badge: 'COMPETITION',
    title: 'QUIZ',
    description:
      'Test your breadth of knowledge across tech, logic, and general trivia in a fast-paced showdown.',
    prizeLabel: '1ST PRIZE',
    prizeValue: '₹1,000',
    format: 'Team',
    icon: 'trophy',
  },
  {
    category: '02 · EXPERIENCE & GAMING',
    badge: 'EXPERIENCE',
    title: 'TREASURE HUNT',
    description:
      'Follow clues, solve riddles, and race across campus checkpoints to crack the final mystery first.',
    prizeLabel: '1ST PRIZE',
    prizeValue: '₹10,000',
    format: 'Squad',
    icon: 'chest',
  },
  {
    category: '02 · EXPERIENCE & GAMING',
    badge: 'EXPERIENCE',
    title: 'ESCAPE ROOM',
    description:
      'Collaborate against the clock to decode puzzles, unlock clues, and break out of a themed challenge room.',
    prizeLabel: '1ST PRIZE',
    prizeValue: '₹5,000',
    format: 'Squad',
    icon: 'chest',
  },
  {
    category: '02 · EXPERIENCE & GAMING',
    badge: 'GAMING',
    title: 'MINI MILITIA',
    description:
      'Jump into high-intensity arena matches and outmaneuver rivals for top-bracket placement.',
    prizeLabel: '1ST PRIZE',
    prizeValue: '₹2,000',
    format: 'Squad',
    icon: 'gamepad',
  },
  {
    category: '02 · EXPERIENCE & GAMING',
    badge: 'GAMING',
    title: 'eFOOTBALL',
    description:
      'Compete head-to-head on the virtual pitch with tactical play, quick reactions, and match control.',
    prizeLabel: '1ST PRIZE',
    prizeValue: '₹1,000',
    format: 'Solo',
    icon: 'gamepad',
  },
  {
    category: '02 · EXPERIENCE & GAMING',
    badge: 'GAMING',
    title: 'PUBG',
    description:
      'Drop in, manage resources, and survive to the final circle in squad or solo tournament rounds.',
    prizeLabel: '1ST PRIZE',
    prizeValue: '₹1,000',
    format: 'Squad',
    icon: 'gamepad',
  },
  {
    category: '02 · EXPERIENCE & GAMING',
    badge: 'GAMING',
    title: 'GAME CENTER',
    description:
      'Drop in for casual multiplayer sessions and hands-on gaming between main brackets.',
    prizeLabel: 'ZONE',
    prizeValue: 'Open Play',
    format: 'Open',
    icon: 'gamepad',
  },
  {
    category: '03 · CREATE, LEARN & EXPLORE',
    badge: 'COMPETITION',
    title: 'SPOT VIDEO & VIDEOGRAPHY',
    description:
      'Capture, frame, and edit compelling on-spot footage that tells a story from the festival floor.',
    prizeLabel: '1ST PRIZE',
    prizeValue: '₹1,500',
    format: 'Solo / Duo',
    icon: 'spark',
  },
  {
    category: '03 · CREATE, LEARN & EXPLORE',
    badge: 'WORKSHOP',
    title: 'QUANTUM COMPUTING',
    description:
      'Explore core quantum concepts, qubits, and emerging computational workflows in a guided workshop.',
    prizeLabel: 'FEE',
    prizeValue: '₹1,000',
    format: 'Workshop',
    icon: 'terminal',
  },
  {
    category: '03 · CREATE, LEARN & EXPLORE',
    badge: 'WORKSHOP',
    title: 'AI DIGITAL MARKETING',
    description:
      'Learn practical ways to apply AI tools to campaigns, content workflows, and audience growth.',
    prizeLabel: 'SESSION',
    prizeValue: 'Hands-On',
    format: 'Workshop',
    icon: 'terminal',
  },
  {
    category: '03 · CREATE, LEARN & EXPLORE',
    badge: 'WORKSHOP',
    title: 'STOCK MARKET & TRADING',
    description:
      'Get an applied overview of market mechanics, chart reading, and risk awareness.',
    prizeLabel: 'SESSION',
    prizeValue: 'Hands-On',
    format: 'Workshop',
    icon: 'terminal',
  },
  {
    category: '03 · CREATE, LEARN & EXPLORE',
    badge: 'HIGHLIGHT',
    title: 'TECH STALLS & EXPO',
    description:
      'Browse interactive demos, student projects, and exhibitor showcases across the venue.',
    prizeLabel: 'ACCESS',
    prizeValue: 'All Passes',
    format: 'Open',
    icon: 'spark',
  },
  {
    category: '03 · CREATE, LEARN & EXPLORE',
    badge: 'HIGHLIGHT',
    title: 'CULTURAL & CLOSING',
    description:
      'Wrap up Technora 4.0 with performances, highlights, and end-of-fest celebrations.',
    prizeLabel: 'ACCESS',
    prizeValue: 'All Passes',
    format: 'Open',
    icon: 'spark',
  },
];

function PixelBannerIcon({ kind }: { kind: EventDirectoryItem['icon'] }) {
  if (kind === 'chest') {
    return (
      <svg viewBox="0 0 64 56" className="h-20 w-24" fill="none" aria-hidden="true">
        <rect x="16" y="4" width="6" height="6" fill="#cbf838" />
        <rect x="42" y="4" width="6" height="6" fill="#cbf838" />
        <rect x="8" y="14" width="48" height="36" fill="#2c0c60" stroke="#9ec52b" strokeWidth="3" />
        <line x1="8" y1="26" x2="56" y2="26" stroke="#9ec52b" strokeWidth="3" />
        <rect x="27" y="22" width="10" height="9" fill="#9ec52b" />
      </svg>
    );
  }
  if (kind === 'trophy') {
    return (
      <svg viewBox="0 0 64 56" className="h-20 w-24" fill="none" aria-hidden="true">
        <rect x="16" y="8" width="32" height="22" fill="#2c0c60" stroke="#9ec52b" strokeWidth="3" />
        <rect x="8" y="12" width="8" height="12" stroke="#9ec52b" strokeWidth="3" />
        <rect x="48" y="12" width="8" height="12" stroke="#9ec52b" strokeWidth="3" />
        <rect x="29" y="30" width="6" height="10" fill="#9ec52b" />
        <rect x="20" y="40" width="24" height="6" fill="#2c0c60" stroke="#9ec52b" strokeWidth="3" />
        <rect x="24" y="14" width="5" height="5" fill="#cbf838" />
        <rect x="35" y="14" width="5" height="5" fill="#cbf838" />
      </svg>
    );
  }
  if (kind === 'gamepad') {
    return (
      <svg viewBox="0 0 64 56" className="h-20 w-24" fill="none" aria-hidden="true">
        <rect x="10" y="14" width="44" height="26" rx="4" fill="#2c0c60" stroke="#9ec52b" strokeWidth="3" />
        <rect x="18" y="22" width="4" height="10" fill="#cbf838" />
        <rect x="15" y="25" width="10" height="4" fill="#cbf838" />
        <rect x="40" y="22" width="4" height="4" fill="#cbf838" />
        <rect x="45" y="27" width="4" height="4" fill="#cbf838" />
      </svg>
    );
  }
  if (kind === 'terminal') {
    return (
      <svg viewBox="0 0 64 56" className="h-20 w-24" fill="none" aria-hidden="true">
        <rect x="8" y="10" width="48" height="34" fill="#2c0c60" stroke="#9ec52b" strokeWidth="3" />
        <line x1="8" y1="18" x2="56" y2="18" stroke="#9ec52b" strokeWidth="2.5" />
        <path d="M18 26 L26 31 L18 36" stroke="#cbf838" strokeWidth="3" strokeLinecap="square" />
        <rect x="30" y="34" width="12" height="3" fill="#cbf838" />
      </svg>
    );
  }
  return (
    <div className="flex h-20 w-24 items-center justify-center">
      <TechnoraPixelMascot className="h-14 w-16 text-[#cbf838]" />
    </div>
  );
}

const CATEGORIES = [
  { id: 'ALL', label: 'ALL EVENTS' },
  { id: '01', label: '01 · TECHNICAL' },
  { id: '02', label: '02 · GAMING' },
  { id: '03', label: '03 · CREATE & LEARN' },
] as const;

export function EventDirectoryCarousel() {
  const [category, setCategory] = useState<'ALL' | '01' | '02' | '03'>('ALL');

  const items =
    category === 'ALL'
      ? EVENT_DIRECTORY
      : EVENT_DIRECTORY.filter((ev) => ev.category.startsWith(category));

  return (
    <div className="flex flex-col items-center gap-5 select-text">
      {/* Category Filter Tabs */}
      <div className="flex flex-wrap items-center justify-center gap-2">
        {CATEGORIES.map((cat) => {
          const active = category === cat.id;
          return (
            <button
              key={cat.id}
              type="button"
              onClick={() => setCategory(cat.id)}
              className={`border px-3.5 py-1.5 text-xs font-bold uppercase tracking-wider transition-colors cursor-pointer ${
                active
                  ? 'border-[#cbf838] bg-[#cbf838] text-[#17003a]'
                  : 'border-[#5c388f] bg-[#17003a]/90 text-white/80 hover:border-[#cbf838] hover:text-[#cbf838]'
              }`}
              style={{ fontFamily: 'var(--font-secondary)' }}
            >
              {cat.label}
            </button>
          );
        })}
      </div>

      {/* Draggable / Flickable Stacked Event Card Deck */}
      <CardDeck
        key={category}
        cards={items}
        threshold={0.28}
        className="w-full [--card:min(17.5rem,66vw)] sm:[--card:min(19.5rem,72vw)]"
        cardClassName="border border-[#5c388f]/75 bg-[#0d021f] text-white"
        getCardLabel={(ev) => ev.title}
        renderCard={(ev, idx) => (
          <div className="flex h-full w-full flex-col">
            {/* Top Artwork Banner */}
            <div className="relative flex min-h-[135px] flex-col justify-between bg-gradient-to-b from-[#1a053a] via-[#120329] to-[#0a0118] p-3.5 border-b border-[#5c388f]/45">
              {/* Floating pixel dots */}
              <span aria-hidden="true" className="absolute left-5 top-6 h-1.5 w-1.5 bg-[#cbf838]/75" />
              <span aria-hidden="true" className="absolute right-8 top-10 h-1 w-1 bg-white/55" />
              <span aria-hidden="true" className="absolute right-12 bottom-12 h-1.5 w-1.5 bg-[#cbf838]/45" />
              <span aria-hidden="true" className="absolute left-9 bottom-10 h-1 w-1 bg-white/40" />

              {/* Centered Pixel Icon */}
              <div className="my-auto flex items-center justify-center scale-[0.8]">
                <PixelBannerIcon kind={ev.icon} />
              </div>

              {/* Bottom-left slanted lime badge + Bottom-right bold index */}
              <div className="flex items-end justify-between">
                <span
                  className="inline-block -skew-x-12 bg-[#cbf838] px-2.5 py-0.5 text-[9px] font-extrabold uppercase tracking-[0.15em] text-[#17003a]"
                  style={{ fontFamily: 'var(--font-secondary)' }}
                >
                  <span className="inline-block skew-x-12">{ev.badge}</span>
                </span>

                <span
                  className="text-xl font-extrabold italic leading-none text-white"
                  style={{ fontFamily: 'var(--font-pixel)' }}
                >
                  {String(idx + 1).padStart(2, '0')}
                </span>
              </div>
            </div>

            {/* Lower Content Body */}
            <div className="flex flex-1 flex-col p-4">
              <div
                className="text-[10px] font-bold uppercase tracking-[0.14em] text-[#cbf838]"
                style={{ fontFamily: 'var(--font-secondary)' }}
              >
                {ev.category}
              </div>

              <h3
                className="mt-1.5 text-lg sm:text-xl font-extrabold uppercase tracking-wider text-white"
                style={{ fontFamily: 'var(--font-pixel)' }}
              >
                {ev.title}
              </h3>

              <p
                className="mt-2 text-[11px] sm:text-xs leading-relaxed text-white/75"
                style={{ fontFamily: 'var(--font-secondary)' }}
              >
                {ev.description}
              </p>

              {/* 2-Column Stat Boxes */}
              <div className="mt-3.5 grid grid-cols-2 gap-2.5">
                <div className="border border-[#5c388f]/50 bg-[#14042e]/85 px-2.5 py-2">
                  <div
                    className="text-[9px] font-bold uppercase tracking-[0.12em] text-white/55"
                    style={{ fontFamily: 'var(--font-secondary)' }}
                  >
                    {ev.prizeLabel}
                  </div>
                  <div
                    className="mt-0.5 text-xs sm:text-sm font-bold text-[#cbf838]"
                    style={{ fontFamily: 'var(--font-secondary)' }}
                  >
                    {ev.prizeValue}
                  </div>
                </div>

                <div className="border border-[#5c388f]/50 bg-[#14042e]/85 px-2.5 py-2">
                  <div
                    className="text-[9px] font-bold uppercase tracking-[0.12em] text-white/55"
                    style={{ fontFamily: 'var(--font-secondary)' }}
                  >
                    FORMAT
                  </div>
                  <div
                    className="mt-0.5 text-xs sm:text-sm font-bold text-white"
                    style={{ fontFamily: 'var(--font-secondary)' }}
                  >
                    {ev.format}
                  </div>
                </div>
              </div>

              {/* Footer Guidelines Link */}
              <a
                href="/technora-4-brochure.pdf"
                target="_blank"
                rel="noopener noreferrer"
                className="mt-3.5 flex items-center justify-between border-t border-[#5c388f]/35 pt-2.5 text-[10px] font-bold uppercase tracking-[0.16em] text-white/80 hover:text-[#cbf838] transition-colors"
                style={{ fontFamily: 'var(--font-secondary)' }}
              >
                <span>VIEW GUIDELINES</span>
                <ArrowRight className="h-3.5 w-3.5 text-[#cbf838]" />
              </a>
            </div>
          </div>
        )}
      />
    </div>
  );
}
