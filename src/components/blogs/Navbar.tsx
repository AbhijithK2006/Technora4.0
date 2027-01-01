"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { TechnoraPixelMark } from "@/components/TechnoraLogo";
import { ARTICLES } from "@/data/articles";

const NAV_LINKS = [
  { href: "/#programme", label: "Programme" },
  { href: "/#workshops", label: "Workshops" },
  { href: "/#impact", label: "TECHNORA 3.0" },
  { href: "/blogs", label: "Journal" },
];

export function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);
  const pathname = usePathname();

  return (
    <header className="sticky top-0 z-50 bg-[#2A156C] text-[#FFFFFF] border-b-2 border-[#D4FF33]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 sm:h-18">
          <Link
            href="/"
            className="flex items-center gap-3 group focus:outline-none"
            onClick={() => setMenuOpen(false)}
          >
            <span className="inline-flex items-center justify-center w-10 h-10 bg-[#D4FF33] text-[#2A156C] transition-transform duration-150 group-hover:-translate-y-0.5">
              <TechnoraPixelMark className="w-7 h-5" />
            </span>
            <div className="flex flex-col leading-none">
              <span
                className="text-lg sm:text-xl font-bold tracking-wider uppercase text-[#FFFFFF]"
                style={{ fontFamily: "var(--font-pixel)" }}
              >
                TECHNORA <span className="text-[#D4FF33]">4.0</span>
              </span>
              <span className="text-[11px] text-[#FFFFFF]/75 tracking-wide hidden sm:block">
                11th & 12th Jan 2027 • SIAS Vazhayur
              </span>
            </div>
          </Link>

          {/* Desktop nav */}
          <nav className="hidden md:flex items-center gap-7" aria-label="Primary Navigation">
            {NAV_LINKS.map((item) => {
              const isActive =
                item.href === "/blogs" && pathname.startsWith("/blogs");
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`text-sm font-semibold tracking-wide transition-colors ${
                    isActive
                      ? "text-[#D4FF33]"
                      : "text-[#FFFFFF]/90 hover:text-[#D4FF33]"
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
            <Link
              href="/blogs"
              className="inline-flex items-center gap-2 px-4 py-2 bg-[#D4FF33] text-[#2A156C] text-sm font-bold tracking-wide hover:bg-[#FFFFFF] transition-colors"
            >
              Read Stories
              <span aria-hidden="true">→</span>
            </Link>
          </nav>

          {/* Mobile menu button */}
          <button
            type="button"
            className="md:hidden inline-flex items-center justify-center p-2 border border-[#D4FF33] text-[#D4FF33] hover:bg-[#D4FF33] hover:text-[#2A156C] transition-colors"
            aria-label="Toggle navigation menu"
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen((prev) => !prev)}
          >
            {menuOpen ? (
              <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                <path d="M18 6L6 18M6 6l12 12" />
              </svg>
            ) : (
              <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                <path d="M3 6h18M3 12h18M3 18h18" />
              </svg>
            )}
          </button>
        </div>

        {/* Mobile menu dropdown */}
        {menuOpen && (
          <nav
            className="md:hidden pb-5 pt-2 border-t border-[#FFFFFF]/15 flex flex-col gap-3"
            aria-label="Mobile Navigation"
          >
            {NAV_LINKS.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMenuOpen(false)}
                className="py-2 text-base font-semibold text-[#FFFFFF] hover:text-[#D4FF33] transition-colors"
              >
                {item.label}
              </Link>
            ))}
            <Link
              href="/blogs"
              onClick={() => setMenuOpen(false)}
              className="mt-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-[#D4FF33] text-[#2A156C] text-sm font-bold"
            >
              Explore All {ARTICLES.length} Articles →
            </Link>
          </nav>
        )}
      </div>
    </header>
  );
}

