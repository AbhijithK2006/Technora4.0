"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { X } from "lucide-react";
import { TechnoraRunnerGame } from "@/components/coming-soon/TechnoraRunnerGame";
import { TechnoraScene } from "./three/TechnoraScene";
import { SpaceHud, TECHNORA_SECTIONS } from "./SpaceHud";
import { HomeSections } from "./HomeSections";
import { SpaceLoader } from "./SpaceLoader";

export function HomepageView() {
  const scrollProgressRef = useRef(0);
  const [scrollProgress, setScrollProgress] = useState(0);
  const [activeSection, setActiveSection] = useState(0);
  const [inNormalSite, setInNormalSite] = useState(false);
  const [planetChapter, setPlanetChapter] = useState(0);
  const [eventsUnlocked, setEventsUnlocked] = useState(false);
  const [glitchFlash, setGlitchFlash] = useState(false);
  const prevInNormalSiteRef = useRef(false);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [historyIndex, setHistoryIndex] = useState(0);
  const [isGameOpen, setIsGameOpen] = useState(false);
  const historyIndexRef = useRef(0);

  useEffect(() => {
    if (!isGameOpen) return;

    const prevBodyOverflow = document.body.style.overflow;
    const prevHtmlOverflow = document.documentElement.style.overflow;
    document.body.style.overflow = "hidden";
    document.documentElement.style.overflow = "hidden";

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setIsGameOpen(false);
        return;
      }
      const target = e.target as HTMLElement | null;
      const isTyping =
        target?.tagName === "INPUT" ||
        target?.tagName === "TEXTAREA" ||
        target?.isContentEditable;
      if (
        !isTyping &&
        [" ", "ArrowUp", "ArrowDown", "PageUp", "PageDown"].includes(e.key)
      ) {
        e.preventDefault();
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = prevBodyOverflow;
      document.documentElement.style.overflow = prevHtmlOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [isGameOpen]);

  useEffect(() => {
    historyIndexRef.current = historyIndex;
  }, [historyIndex]);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    queueMicrotask(() => setReducedMotion(mq.matches));
    const onChange = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  useEffect(() => {
    let raf = 0;
    let scrollAnimRaf = 0;
    let glitchTimer: ReturnType<typeof setTimeout> | null = null;

    const smoothGlideTo = (targetY: number, durationMs = 850) => {
      if (scrollAnimRaf) cancelAnimationFrame(scrollAnimRaf);
      if (reducedMotion) {
        window.scrollTo(0, targetY);
        return;
      }
      const startY = window.scrollY;
      const diff = targetY - startY;
      if (Math.abs(diff) <= 2) return;
      const startTime = performance.now();
      const step = (now: number) => {
        const elapsed = now - startTime;
        const t = Math.min(1, elapsed / durationMs);
        const eased = t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
        window.scrollTo(0, startY + diff * eased);
        if (t < 1) {
          scrollAnimRaf = requestAnimationFrame(step);
        } else {
          scrollAnimRaf = 0;
        }
      };
      scrollAnimRaf = requestAnimationFrame(step);
    };

    const syncScroll = () => {
      raf = 0;
      const normalSiteEl = document.getElementById("normal-site-start");
      const maxScrollY = Math.max(
        1,
        document.documentElement.scrollHeight - window.innerHeight
      );
      const runwayEnd = normalSiteEl
        ? Math.min(maxScrollY, Math.max(1, normalSiteEl.offsetTop))
        : maxScrollY;

      const progress = Math.min(1, Math.max(0, window.scrollY / runwayEnd));
      scrollProgressRef.current = progress;
      setScrollProgress(progress);

      const isMobile = window.innerWidth < 640;
      const enteredNormalSite = normalSiteEl
        ? window.scrollY >= runwayEnd - 24 ||
          progress >= (isMobile ? 0.88 : 0.8)
        : false;
      setInNormalSite(enteredNormalSite);

      if (enteredNormalSite && !prevInNormalSiteRef.current) {
        if (!isMobile && normalSiteEl && Math.abs(window.scrollY - normalSiteEl.offsetTop) > 3) {
          smoothGlideTo(normalSiteEl.offsetTop, 850);
        }
        if (!reducedMotion) {
          setGlitchFlash(true);
          if (glitchTimer) clearTimeout(glitchTimer);
          glitchTimer = setTimeout(() => setGlitchFlash(false), 950);
        }
      }
      prevInNormalSiteRef.current = enteredNormalSite;

      const midY = window.scrollY + window.innerHeight * 0.45;
      let currentIdx = 0;
      for (let i = 0; i < TECHNORA_SECTIONS.length; i++) {
        const el = document.getElementById(TECHNORA_SECTIONS[i].id);
        if (el && midY >= el.offsetTop) {
          currentIdx = i;
        }
      }
      setActiveSection(currentIdx);
    };

    const onScroll = () => {
      if (!raf) {
        raf = requestAnimationFrame(syncScroll);
      }
    };

    syncScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });
    return () => {
      if (raf) cancelAnimationFrame(raf);
      if (scrollAnimRaf) cancelAnimationFrame(scrollAnimRaf);
      if (glitchTimer) clearTimeout(glitchTimer);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [reducedMotion]);

  const handleNavigate = useCallback(
    (id: string) => {
      if (id === "home") {
        window.scrollTo({
          top: 0,
          behavior: reducedMotion ? "auto" : "smooth",
        });
        return;
      }
      if (id === "events") {
        const normalSiteEl = document.getElementById("normal-site-start");
        if (normalSiteEl) {
          window.scrollTo({
            top: normalSiteEl.offsetTop,
            behavior: reducedMotion ? "auto" : "smooth",
          });
          return;
        }
      }
      if (id === "sponsorship" || id === "contact") {
        setEventsUnlocked(true);
        requestAnimationFrame(() => {
          const targetEl = document.getElementById(id);
          targetEl?.scrollIntoView({
            behavior: reducedMotion ? "auto" : "smooth",
            block: "start",
          });
        });
        return;
      }
      const el = document.getElementById(id);
      if (el) {
        el.scrollIntoView({
          behavior: reducedMotion ? "auto" : "smooth",
          block: "start",
        });
      }
    },
    [reducedMotion]
  );

  return (
    <div className="relative min-h-screen bg-[#04000d] text-white">
      <SpaceLoader />
      <div
        className={
          isGameOpen
            ? "blur-md brightness-50 transition-all duration-200 pointer-events-none select-none"
            : "transition-all duration-200"
        }
      >
        <div
          className={`transition-opacity duration-500 ${
            inNormalSite ? "opacity-0 pointer-events-none" : "opacity-100"
          }`}
        >
          <TechnoraScene
            scrollProgressRef={scrollProgressRef}
            historyIndexRef={historyIndexRef}
            reducedMotion={reducedMotion}
            paused={inNormalSite}
          />
        </div>
        <SpaceHud
          activeSection={activeSection}
          scrollProgress={scrollProgress}
          inNormalSite={inNormalSite}
          planetChapter={planetChapter}
          onNavigate={handleNavigate}
          onOpenGame={() => setIsGameOpen(true)}
        />
        <HomeSections
          scrollProgress={scrollProgress}
          inNormalSite={inNormalSite}
          historyIndex={historyIndex}
          eventsUnlocked={eventsUnlocked}
          onHistoryChange={setHistoryIndex}
          onPlanetChapterChange={setPlanetChapter}
          onNavigate={handleNavigate}
          onOpenGame={() => setIsGameOpen(true)}
        />
      </div>

      {glitchFlash && (
        <div
          aria-hidden="true"
          className="fixed inset-0 z-50 pointer-events-none animate-glitch-blink"
          style={{
            background:
              "repeating-linear-gradient(0deg, rgba(203,248,56,0.18) 0px, rgba(203,248,56,0.18) 3px, rgba(23,0,58,0.85) 3px, rgba(23,0,58,0.85) 8px, rgba(92,56,143,0.45) 8px, rgba(92,56,143,0.45) 12px)",
          }}
        />
      )}

      {isGameOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Technora Runner Game"
          onClick={() => setIsGameOpen(false)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#090218]/65 backdrop-blur-md p-3 sm:p-6"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-4xl max-h-[92vh] overflow-y-auto border-2 border-[#cbf838] bg-[#17003a]/95 p-4 sm:p-6 shadow-[0_0_40px_rgba(203,248,56,0.28)]"
          >
            <div className="mb-4 flex items-center justify-between border-b border-[#5c388f] pb-3">
              <div className="flex items-center gap-2.5">
                <span className="inline-block h-2.5 w-2.5 bg-[#cbf838]" />
                <span
                  className="text-sm sm:text-base font-bold uppercase tracking-[0.18em] text-[#cbf838]"
                  style={{
                    fontFamily: 'var(--font-pixel)',
                  }}
                >
                  TECHNORA RUNNER · ARCADE
                </span>
              </div>
              <button
                type="button"
                onClick={() => setIsGameOpen(false)}
                aria-label="Close game popup"
                className="flex h-9 w-9 items-center justify-center border border-[#5c388f] bg-[#3c206a]/60 text-white hover:border-[#cbf838] hover:text-[#cbf838] transition-colors cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <TechnoraRunnerGame />
          </div>
        </div>
      )}
    </div>
  );
}
