"use client";

import React, { useState } from 'react';
import Link from 'next/link';
import { ArrowLeft, CheckCircle2, Globe, Ticket, Trophy } from 'lucide-react';
import { EVENT_DIRECTORY, type EventDirectoryItem } from './EventDirectoryCarousel';
import { TechnoraPixelMascot } from './TechnoraIcons';

const CATEGORIES = [
  { id: 'ALL', label: 'ALL EVENTS' },
  { id: '01', label: '01 · TECHNICAL' },
  { id: '02', label: '02 · GAMING' },
  { id: '03', label: '03 · CREATE & LEARN' },
] as const;

export function RegisterPageView() {
  const [category, setCategory] = useState<'ALL' | '01' | '02' | '03'>('ALL');
  const [selectedEvents, setSelectedEvents] = useState<string[]>(['HACKATHON']);
  const [fullName, setFullName] = useState('');
  const [college, setCollege] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [teamSize, setTeamSize] = useState('1');
  const [submitted, setSubmitted] = useState(false);

  const visibleEvents =
    category === 'ALL'
      ? EVENT_DIRECTORY
      : EVENT_DIRECTORY.filter((ev) => ev.category.startsWith(category));

  const toggleEvent = (title: string) => {
    setSubmitted(false);
    setSelectedEvents((prev) =>
      prev.includes(title) ? prev.filter((t) => t !== title) : [...prev, title]
    );
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!fullName.trim() || !phone.trim() || !email.trim() || selectedEvents.length === 0) {
      return;
    }
    setSubmitted(true);
  };

  return (
    <div className="min-h-screen bg-[#060111] bg-pixel-grid text-white">
      {/* Top Bar */}
      <header className="sticky top-0 z-30 border-b border-[#5c388f]/60 bg-[#17003a]/92 backdrop-blur-md px-5 py-3.5">
        <div className="mx-auto flex max-w-[1280px] items-center justify-between gap-4">
          <Link
            href="/home"
            className="inline-flex items-center gap-2 border border-[#5c388f] bg-[#0d0321] px-3.5 py-1.5 text-xs font-bold uppercase tracking-wider text-white/85 hover:border-[#cbf838] hover:text-[#cbf838] transition-colors"
            style={{ fontFamily: 'var(--font-secondary)' }}
          >
            <ArrowLeft className="h-4 w-4" />
            BACK TO HOME
          </Link>

          <div className="flex items-center gap-2.5">
            <TechnoraPixelMascot className="h-5 w-6 text-[#cbf838]" />
            <span
              className="text-sm sm:text-base font-bold uppercase tracking-[0.16em] text-white"
              style={{ fontFamily: 'var(--font-pixel)' }}
            >
              TECHNORA 4.0 · REGISTRATION
            </span>
          </div>

          <div
            className="hidden sm:block text-[11px] font-bold uppercase tracking-wider text-[#cbf838]"
            style={{ fontFamily: 'var(--font-secondary)' }}
          >
            11 &amp; 12 JAN 2027 · SIAS
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-[1280px] px-5 py-10">
        {/* Hero Heading */}
        <div className="mb-8 flex flex-col md:flex-row md:items-end md:justify-between gap-4">
          <div>
            <div
              className="text-xs font-bold uppercase tracking-[0.24em] text-[#cbf838]"
              style={{ fontFamily: 'var(--font-secondary)' }}
            >
              SAFI INSTITUTE OF ADVANCED STUDY (AUTONOMOUS) · VAZHAYUR
            </div>
            <h1
              className="mt-2 text-3xl sm:text-4xl font-bold uppercase tracking-wide text-white"
              style={{ fontFamily: 'var(--font-pixel)' }}
            >
              SELECT EVENTS &amp; REGISTER
            </h1>
            <p
              className="mt-2 max-w-2xl text-xs sm:text-sm font-bold text-white/75"
              style={{ fontFamily: 'var(--font-secondary)' }}
            >
              Pick one or more events from the cards below, then complete your participant details to lock in your Technora 4.0 slot.
            </p>
          </div>

          <div
            className="border border-[#cbf838]/60 bg-[#17003a] px-4 py-2 text-xs font-bold uppercase tracking-wider text-[#cbf838] shrink-0"
            style={{ fontFamily: 'var(--font-secondary)' }}
          >
            {selectedEvents.length} EVENT{selectedEvents.length === 1 ? '' : 'S'} SELECTED
          </div>
        </div>

        {/* Category Filter Tabs */}
        <div className="mb-7 flex flex-wrap items-center gap-2">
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

        <div className="grid gap-8 lg:grid-cols-12 items-start">
          {/* Left: Collectible Event Cards Grid */}
          <div className="lg:col-span-8 grid gap-5 sm:grid-cols-2">
            {visibleEvents.map((ev: EventDirectoryItem, idx: number) => {
              const isSelected = selectedEvents.includes(ev.title);
              return (
                <div
                  key={ev.title}
                  onClick={() => toggleEvent(ev.title)}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      toggleEvent(ev.title);
                    }
                  }}
                  className={`relative cursor-pointer border-2 p-4 transition-all duration-200 ${
                    isSelected
                      ? 'border-[#cbf838] bg-[#cbf838] text-[#17003a] shadow-[0_0_28px_rgba(203,248,56,0.28)] -translate-y-0.5'
                      : 'border-[#5c388f] bg-[#17003a]/92 text-white hover:border-[#cbf838]'
                  }`}
                >
                  {/* Top Strip */}
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={`text-[10px] font-bold uppercase tracking-widest ${
                        isSelected ? 'text-[#17003a]' : 'text-[#cbf838]'
                      }`}
                      style={{ fontFamily: 'var(--font-secondary)' }}
                    >
                      LVL 4.0 · #{String(idx + 1).padStart(2, '0')}
                    </span>
                    <span
                      className={`border px-2 py-0.5 text-[10px] font-bold uppercase ${
                        isSelected
                          ? 'border-[#17003a] bg-[#17003a] text-[#cbf838]'
                          : 'border-[#5c388f] text-white/75'
                      }`}
                      style={{ fontFamily: 'var(--font-secondary)' }}
                    >
                      {isSelected ? 'SELECTED' : ev.category.split('·')[0].trim()}
                    </span>
                  </div>

                  {/* Inner Art Window */}
                  <div className="relative mt-3 border-2 border-[#17003a] bg-gradient-to-b from-[#3c206a] to-[#17003a] p-3.5 text-white">
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className="text-[10px] font-bold uppercase tracking-[0.14em] text-[#cbf838]"
                        style={{ fontFamily: 'var(--font-secondary)' }}
                      >
                        {ev.category.split('·')[1]?.trim() ?? ev.category}
                      </span>
                      <Trophy className="h-4 w-4 text-[#cbf838] shrink-0" />
                    </div>
                    <p
                      className="mt-2 min-h-[54px] text-xs font-bold leading-relaxed text-white/90"
                      style={{ fontFamily: 'var(--font-secondary)' }}
                    >
                      {ev.description}
                    </p>
                    <div className="mt-2.5 inline-flex items-center gap-1.5 border border-[#cbf838] bg-[#17003a]/90 px-2 py-0.5">
                      <span className="text-[10px] font-bold uppercase text-[#cbf838]">
                        {ev.prizeLabel}:
                      </span>
                      <span
                        className="text-[11px] font-bold text-white"
                        style={{ fontFamily: 'var(--font-pixel)' }}
                      >
                        {ev.prizeValue}
                      </span>
                    </div>
                  </div>

                  {/* Title & Bottom Stamp */}
                  <h2
                    className={`mt-3 truncate text-lg font-extrabold uppercase ${
                      isSelected ? 'text-[#17003a]' : 'text-white'
                    }`}
                    style={{ fontFamily: 'var(--font-pixel)' }}
                  >
                    {ev.title}
                  </h2>

                  <div
                    className={`mt-2.5 flex items-center justify-between border-t pt-2 ${
                      isSelected ? 'border-[#17003a]/25' : 'border-[#5c388f]/60'
                    }`}
                  >
                    <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase">
                      <Globe className="h-4 w-4" />
                      {isSelected ? 'CLICK TO REMOVE' : 'CLICK TO SELECT'}
                    </span>
                    <TechnoraPixelMascot
                      className={`h-4 w-5 ${isSelected ? 'text-[#17003a]' : 'text-[#cbf838]'}`}
                    />
                  </div>
                </div>
              );
            })}
          </div>

          {/* Right: Sticky Registration Form */}
          <aside className="lg:col-span-4 lg:sticky lg:top-20 border-2 border-[#cbf838] bg-[#17003a]/95 p-6 shadow-[0_0_32px_rgba(92,56,143,0.45)]">
            <div
              className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#cbf838]"
              style={{ fontFamily: 'var(--font-secondary)' }}
            >
              PARTICIPANT PASS
            </div>
            <h2
              className="mt-1 text-2xl font-bold uppercase text-white"
              style={{ fontFamily: 'var(--font-pixel)' }}
            >
              REGISTRATION FORM
            </h2>

            {submitted ? (
              <div className="mt-6 border border-[#cbf838] bg-[#0d0321] p-5 text-center">
                <CheckCircle2 className="mx-auto h-10 w-10 text-[#cbf838]" />
                <h3
                  className="mt-3 text-lg font-bold uppercase text-white"
                  style={{ fontFamily: 'var(--font-pixel)' }}
                >
                  SLOT REQUEST SAVED!
                </h3>
                <p
                  className="mt-2 text-xs font-bold leading-relaxed text-white/80"
                  style={{ fontFamily: 'var(--font-secondary)' }}
                >
                  Thanks, {fullName}. Events selected: {selectedEvents.join(', ')}. Complete desk confirmation at technora@siasindia.org or call 7736382182.
                </p>
                <a
                  href={`mailto:technora@siasindia.org?subject=${encodeURIComponent(
                    `Technora 4.0 Registration - ${fullName}`
                  )}&body=${encodeURIComponent(
                    `Name: ${fullName}\nCollege: ${college}\nPhone: ${phone}\nEmail: ${email}\nTeam Size: ${teamSize}\nEvents: ${selectedEvents.join(', ')}`
                  )}`}
                  className="mt-4 inline-flex w-full items-center justify-center gap-2 bg-[#cbf838] px-4 py-2.5 text-xs font-bold uppercase tracking-wider text-[#17003a]"
                  style={{ fontFamily: 'var(--font-pixel)' }}
                >
                  SEND VIA EMAIL &rarr;
                </a>
                <button
                  type="button"
                  onClick={() => setSubmitted(false)}
                  className="mt-2.5 w-full border border-[#5c388f] py-2 text-[11px] font-bold uppercase text-white/80 hover:border-[#cbf838] cursor-pointer"
                >
                  EDIT DETAILS
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="mt-5 space-y-4">
                <div>
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-[#cbf838] mb-1">
                    SELECTED EVENTS ({selectedEvents.length})
                  </label>
                  <div className="flex flex-wrap gap-1.5 border border-[#5c388f] bg-[#0d0321] p-2.5 min-h-[42px]">
                    {selectedEvents.length === 0 ? (
                      <span className="text-xs text-white/50">
                        Click an event card on the left...
                      </span>
                    ) : (
                      selectedEvents.map((title) => (
                        <button
                          key={title}
                          type="button"
                          onClick={() => toggleEvent(title)}
                          className="bg-[#cbf838] px-2 py-0.5 text-[10px] font-bold uppercase text-[#17003a] cursor-pointer"
                        >
                          {title} ×
                        </button>
                      ))
                    )}
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-white/80 mb-1">
                    FULL NAME / TEAM LEAD *
                  </label>
                  <input
                    type="text"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="Enter your name"
                    className="w-full border border-[#5c388f] bg-[#0d0321] px-3 py-2 text-xs font-bold text-white placeholder:text-white/35 focus:border-[#cbf838] focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-white/80 mb-1">
                    COLLEGE / INSTITUTION *
                  </label>
                  <input
                    type="text"
                    required
                    value={college}
                    onChange={(e) => setCollege(e.target.value)}
                    placeholder="e.g. SAFI Institute of Advanced Study"
                    className="w-full border border-[#5c388f] bg-[#0d0321] px-3 py-2 text-xs font-bold text-white placeholder:text-white/35 focus:border-[#cbf838] focus:outline-none"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[11px] font-bold uppercase tracking-wider text-white/80 mb-1">
                      PHONE *
                    </label>
                    <input
                      type="tel"
                      required
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="10-digit mobile"
                      className="w-full border border-[#5c388f] bg-[#0d0321] px-3 py-2 text-xs font-bold text-white placeholder:text-white/35 focus:border-[#cbf838] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold uppercase tracking-wider text-white/80 mb-1">
                      TEAM SIZE
                    </label>
                    <select
                      value={teamSize}
                      onChange={(e) => setTeamSize(e.target.value)}
                      className="w-full border border-[#5c388f] bg-[#0d0321] px-3 py-2 text-xs font-bold text-white focus:border-[#cbf838] focus:outline-none"
                    >
                      <option value="1">Solo (1)</option>
                      <option value="2">Duo (2)</option>
                      <option value="3">Squad (3)</option>
                      <option value="4">Squad (4)</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-white/80 mb-1">
                    EMAIL ADDRESS *
                  </label>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="w-full border border-[#5c388f] bg-[#0d0321] px-3 py-2 text-xs font-bold text-white placeholder:text-white/35 focus:border-[#cbf838] focus:outline-none"
                  />
                </div>

                <button
                  type="submit"
                  disabled={selectedEvents.length === 0}
                  className="inline-flex w-full items-center justify-center gap-2 border-2 border-[#cbf838] bg-[#cbf838] px-4 py-3 text-xs sm:text-sm font-bold uppercase tracking-wider text-[#17003a] hover:bg-transparent hover:text-[#cbf838] disabled:opacity-45 transition-colors cursor-pointer"
                  style={{ fontFamily: 'var(--font-pixel)' }}
                >
                  <Ticket className="h-4 w-4" />
                  CONFIRM REGISTRATION
                </button>
              </form>
            )}
          </aside>
        </div>
      </main>
    </div>
  );
}
