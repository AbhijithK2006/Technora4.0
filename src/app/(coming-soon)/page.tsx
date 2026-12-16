import React from "react";
import type { Metadata, Viewport } from "next";

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
};
import Image from "next/image";
import { TechnoraPixelMark } from "@/components/TechnoraLogo";
import { TechnoraRunnerGame } from "@/components/coming-soon/TechnoraRunnerGame";
import { FloatingPixelMotifs } from "@/components/coming-soon/FloatingPixelMotifs";
import { SpaceFloorWalk, WalkingInstaAlien } from "@/components/coming-soon/SpaceFloorWalk";

export const metadata: Metadata = {
  title: "TECHNORA 4.0 - Coming Soon | Tech & Play Festival",
  description:
    "TECHNORA 4.0 is coming soon to SAFI Institute of Advanced Studies, Vazhayur. Play the Pixel Runner game and compete on the global leaderboard.",
  alternates: {
    canonical: "/",
  },
  openGraph: {
    type: "website",
    url: "https://www.technorafest.com",
    title: "TECHNORA 4.0 - Coming Soon | Tech & Play Festival",
    description:
      "Play the TECHNORA Pixel Runner game, compete on the global leaderboard, and get ready for TECHNORA 4.0 at SAFI Institute of Advanced Studies.",
    images: ["/images/technora-logo.jpg"],
  },
  twitter: {
    card: "summary_large_image",
    title: "TECHNORA 4.0 - Coming Soon",
    description:
      "Where the pixel meets the future. Coming soon to SAFI Institute of Advanced Studies, Vazhayur.",
    images: ["/images/technora-logo.jpg"],
  },
};

const STRUCTURED_DATA = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "WebSite",
      name: "TECHNORA 4.0",
      url: "https://www.technorafest.com",
      description:
        "Official website for TECHNORA 4.0 - A New Era of Tech & Play at SAFI Institute of Advanced Studies.",
    },
    {
      "@type": "Event",
      name: "TECHNORA 4.0",
      description:
        "A two-day student-led technology, hackathon, workshop, and gaming festival at SAFI Institute of Advanced Studies, Vazhayur, Kerala.",
      startDate: "2027-01-12T09:00:00+05:30",
      endDate: "2027-01-13T18:00:00+05:30",
      eventStatus: "https://schema.org/EventScheduled",
      eventAttendanceMode: "https://schema.org/OfflineEventAttendanceMode",
      url: "https://www.technorafest.com",
      image: "https://www.technorafest.com/images/technora-logo.jpg",
      location: {
        "@type": "Place",
        name: "SAFI Institute of Advanced Studies",
        address: {
          "@type": "PostalAddress",
          addressLocality: "Vazhayur",
          addressRegion: "Kerala",
          addressCountry: "IN",
        },
      },
      organizer: {
        "@type": "EducationalOrganization",
        name: "SAFI Institute of Advanced Studies",
        url: "https://www.technorafest.com",
        sameAs: ["https://www.instagram.com/technora.fest"],
      },
      performer: {
        "@type": "Organization",
        name: "SAFI Institute of Advanced Studies",
      },
      offers: {
        "@type": "Offer",
        url: "https://www.technorafest.com",
        price: "0",
        priceCurrency: "INR",
        availability: "https://schema.org/InStock",
        validFrom: "2026-12-15T00:00:00+05:30",
      },
    },
  ],
};

export default function ComingSoonPage() {
  return (
    <div className="relative h-dvh bg-pixel-grid text-[#ffffff] overflow-hidden flex flex-col">
      <script
        id="technora-jsonld"
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(STRUCTURED_DATA) }}
      />
      {/* Radial purple glow behind hero matching posters */}
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "radial-gradient(circle at 50% 24%, rgba(92, 56, 143, 0.55) 0%, rgba(60, 32, 106, 0.1) 48%, rgba(23, 0, 58, 0.45) 100%)",
        }}
        aria-hidden="true"
      />

      {/* Decorative pixel motifs floating randomly */}
      <FloatingPixelMotifs />

      {/* 3D perspective space floor with walking TECHNORA alien */}
      <SpaceFloorWalk />

      {/* Main Content */}
      <div className="relative z-10 w-full h-full px-4 sm:px-8 lg:px-12 py-3 sm:py-4 flex-1 min-h-0 flex flex-col justify-between gap-2 sm:gap-3">
        {/* Top HUD Bar */}
        <header className="w-full shrink-0 flex flex-wrap items-center justify-between gap-2 border-b border-[#5c388f]/60 pb-2 text-[10px] sm:text-xs tracking-widest uppercase font-mono">
          <span className="text-[#ffffff]/80">SYS.OP: ACTIVE</span>
          <span className="inline-flex items-center gap-2 text-[#cbf838]">
            <span className="w-2 h-2 bg-[#cbf838] animate-pulse" />
            SYSTEM STATUS: COMING SOON
          </span>
        </header>

        {/* Hero Section */}
        <section className="flex-1 min-h-0 w-full max-w-5xl mx-auto flex flex-col items-center justify-between sm:justify-center text-center gap-2 sm:gap-2.5">
          <div className="shrink-0 flex flex-col items-center gap-3 sm:gap-3.5 pt-12 sm:pt-0">
            <span
              className="inline-flex items-center justify-center px-4 py-1 sm:px-5 sm:py-1.5 bg-[#cbf838] text-[#17003a] text-xs sm:text-sm md:text-base font-bold tracking-[0.15em] indent-[0.15em] uppercase leading-none"
              style={{ fontFamily: "var(--font-pixel)" }}
            >
              4.0 • COMING SOON
            </span>

            {/* TECHNORA Pixel Mascot */}
            <div className="flex items-center justify-center">
              <TechnoraPixelMark
                className="w-16 h-12 sm:w-20 sm:h-15 md:w-24 md:h-[70px] text-[#ffffff] drop-shadow-[0_5px_0_rgba(23,0,58,0.85)]"
              />
            </div>

            {/* TECHNORA Wordmark */}
            <h1
              className="text-3xl sm:text-4xl md:text-5xl font-bold tracking-[0.08em] indent-[0.08em] uppercase text-[#ffffff] leading-none -mt-0.5"
              style={{ fontFamily: "var(--font-pixel)" }}
            >
              TECHNORA
            </h1>
          </div>

          {/* Chrome Dino-style Runner Game */}
          <div className="flex-1 sm:flex-none w-full flex items-center justify-center sm:pt-2">
            <TechnoraRunnerGame />
          </div>
        </section>

        {/* Bottom Bar: SAFI Logo (left) & Instagram (right) */}
        <footer className="shrink-0 pt-2.5 flex items-center justify-between gap-4">
          <div className="flex items-center">
            <Image
              src="/images/safi-logo.webp"
              alt="SAFI Group of Institutions"
              width={127}
              height={180}
              sizes="(max-width: 640px) 40px, 48px"
              priority
              className="h-10 sm:h-12 w-auto object-contain"
            />
          </div>

          <div className="relative inline-flex">
            <WalkingInstaAlien />
            <a
              href="https://www.instagram.com/technora.fest?knvt=MTQxMWJya2phczBqeA=="
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-3 py-1.5 bg-[#17003a]/70 border border-[#cbf838] text-[#cbf838] hover:bg-[#cbf838] hover:text-[#17003a] transition-colors text-xs sm:text-sm font-bold tracking-wider"
              style={{ fontFamily: "var(--font-pixel)" }}
              aria-label="TECHNORA on Instagram"
            >
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="w-4 h-4 shrink-0"
                aria-hidden="true"
              >
                <rect x="2" y="2" width="20" height="20" rx="5" ry="5" />
                <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
                <line x1="17.5" y1="6.5" x2="17.51" y2="6.5" />
              </svg>
              <span>technora.fest</span>
            </a>
          </div>
        </footer>
      </div>
    </div>
  );
}
