import React from "react";
import Link from "next/link";
import Image from "next/image";
import { ARTICLES, EVENT_INFO } from "@/data/articles";
import { TechnoraPixelMark } from "@/components/TechnoraLogo";

export function Footer() {
  return (
    <footer className="bg-[#2A156C] text-[#FFFFFF] border-t-4 border-[#D4FF33]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10">
          {/* Brand & Event Details */}
          <div className="md:col-span-5 space-y-5">
            <div className="flex items-center gap-4">
              <div className="w-16 h-16 bg-[#2A156C] border-2 border-[#D4FF33] flex items-center justify-center overflow-hidden shrink-0">
                <Image
                  src="/images/technora-logo.jpg"
                  alt="TECHNORA official pixel mascot emblem"
                  width={64}
                  height={64}
                  className="w-full h-full object-contain mix-blend-screen p-1"
                />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <TechnoraPixelMark className="w-5 h-4 text-[#D4FF33]" />
                  <span
                    className="text-xl font-bold tracking-wider uppercase"
                    style={{ fontFamily: "var(--font-pixel)" }}
                  >
                    TECHNORA <span className="text-[#D4FF33]">4.0</span>
                  </span>
                </div>
                <p className="text-sm text-[#FFFFFF]/80 mt-1">
                  {EVENT_INFO.dates} • {EVENT_INFO.venue}, {EVENT_INFO.location}
                </p>
              </div>
            </div>
            <p className="text-sm text-[#FFFFFF]/80 leading-relaxed max-w-md">
              A two-day student-led festival uniting two departments through a
              Hackathon, Web Development Challenge, Paper Presentation,
              Interactive Experiences, and Applied Technology Workshops.
            </p>
            <div className="inline-flex items-center gap-2 px-3 py-1.5 bg-[#D4FF33] text-[#2A156C] text-xs font-bold uppercase tracking-wider">
              <span>TECHNORA 3.0 Legacy:</span>
              <span>
                {EVENT_INFO.digitalHighlightViews} Views /{" "}
                {EVENT_INFO.digitalHighlightReels} Reels
              </span>
            </div>
          </div>

          {/* Quick Links */}
          <div className="md:col-span-3 space-y-3">
            <h3
              className="text-xs font-bold uppercase tracking-widest text-[#D4FF33]"
              style={{ fontFamily: "var(--font-pixel)" }}
            >
              Navigate
            </h3>
            <ul className="space-y-2.5 text-sm">
              <li>
                <Link href="/" className="text-[#FFFFFF]/85 hover:text-[#D4FF33] transition-colors">
                  Home
                </Link>
              </li>
              <li>
                <Link href="/#programme" className="text-[#FFFFFF]/85 hover:text-[#D4FF33] transition-colors">
                  Festival Programme
                </Link>
              </li>
              <li>
                <Link href="/#workshops" className="text-[#FFFFFF]/85 hover:text-[#D4FF33] transition-colors">
                  Applied Workshops
                </Link>
              </li>
              <li>
                <Link href="/#impact" className="text-[#FFFFFF]/85 hover:text-[#D4FF33] transition-colors">
                  TECHNORA 3.0 Digital Impact
                </Link>
              </li>
              <li>
                <Link href="/blogs" className="text-[#FFFFFF]/85 hover:text-[#D4FF33] transition-colors">
                  Editorial Journal ({ARTICLES.length} Articles)
                </Link>
              </li>
            </ul>
          </div>

          {/* All Articles */}
          <div className="md:col-span-4 space-y-3">
            <h3
              className="text-xs font-bold uppercase tracking-widest text-[#D4FF33]"
              style={{ fontFamily: "var(--font-pixel)" }}
            >
              Journal Index
            </h3>
            <ul className="space-y-2 text-sm">
              {ARTICLES.map((article) => (
                <li key={article.slug}>
                  <Link
                    href={`/blogs/${article.slug}`}
                    className="text-[#FFFFFF]/80 hover:text-[#D4FF33] transition-colors line-clamp-1"
                  >
                    → {article.title}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="mt-12 pt-6 border-t border-[#FFFFFF]/15 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-[#FFFFFF]/70">
          <p>
            TECHNORA 4.0 Editorial Hub • {EVENT_INFO.venue}, {EVENT_INFO.location}
          </p>
          <p className="font-mono text-[#D4FF33]">
            #2A156C × #FFFFFF × #D4FF33 • Built with Next.js
          </p>
        </div>
      </div>
    </footer>
  );
}
