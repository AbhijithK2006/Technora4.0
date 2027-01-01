"use client";

import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { TechnoraScene } from "./three/TechnoraScene";
import { SpaceHud, TECHNORA_SECTIONS } from "./SpaceHud";
import { HomeSections } from "./HomeSections";
import { SpaceLoader } from "./SpaceLoader";

// Ignore the reveal animation and include all positioned ancestors.
function sectionTop(element: HTMLElement) {
  let top = 0;
  for (let node: HTMLElement | null = element; node; node = node.offsetParent as HTMLElement | null) {
    top += node.offsetTop;
  }
  return top;
}

export function HomepageView() {
  const pendingRestore = useRef<(() => void) | null>(null);
  const [skipIntro, setSkipIntro] = useState(false);
  const [loading, setLoading] = useState(true);
  const sceneReady = useRef(false);
  const markSceneReady = useCallback(() => { sceneReady.current = true; }, []);
  const revealScene = useCallback(() => setLoading(false), []);
  const scrollProgressRef = useRef(0);
  const [scrollProgress, setScrollProgress] = useState(0);
  const [activeSection, setActiveSection] = useState(0);
  const [inNormalSite, setInNormalSite] = useState(false);
  const [planetChapter, setPlanetChapter] = useState(0);
  const [eventsUnlocked, setEventsUnlocked] = useState(false);
  const [glitchFlash, setGlitchFlash] = useState(false);
  const prevInNormalSiteRef = useRef(false);
  const scrollAnimRaf = useRef(0);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [historyIndex, setHistoryIndex] = useState(0);
  const historyIndexRef = useRef(0);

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

  useLayoutEffect(() => {
    const scrollKey = `technora-home-scroll:${window.location.pathname}`;
    const previousRestoration = window.history.scrollRestoration;
    window.history.scrollRestoration = 'manual';

    const restoreScroll = () => {
      try {
        const rawPosition = window.sessionStorage.getItem(scrollKey);
        if (!rawPosition) return;
        const savedPosition: unknown = JSON.parse(rawPosition);
        const savedState = typeof savedPosition === 'object' && savedPosition !== null
          ? savedPosition as { y?: number; sectionId?: string; relativeY?: number }
          : null;
        let savedScrollY = typeof savedPosition === 'number' ? savedPosition : Number(savedState?.y);
        if (!Number.isFinite(savedScrollY) || savedScrollY < 0) return;
        // Older snapshots could label any position as the hidden footer.
        const id = savedState?.relativeY !== undefined ? savedState.sectionId : undefined;
        const lowerSection = id === 'sponsorship' || id === 'contact';
        const events = document.getElementById('events');
        const belowEvents = events && savedScrollY > sectionTop(events) +
          Math.max(0, events.offsetHeight - window.innerHeight) + 2;
        const applyPosition = () => {
          const section = id && document.getElementById(id);
          const offset = savedState?.relativeY;
          if (section && typeof offset === 'number' && Number.isFinite(offset)) {
            const alignEvents = id === 'events' && window.innerWidth >= 640 && offset < 0;
            savedScrollY = sectionTop(section) + (alignEvents ? 0 : offset);
          }
          window.scrollTo({ top: savedScrollY, behavior: 'instant' });
        };
        // A new carousel starts at card one. Only unlock when restoring past it.
        if (lowerSection || belowEvents) {
          pendingRestore.current = applyPosition;
          setEventsUnlocked(true);
          setSkipIntro(true);
          setLoading(false);
          setPlanetChapter(id === 'contact' ? 2 : id === 'sponsorship' ? 1 : 0);
          setInNormalSite(true);
          prevInNormalSiteRef.current = true;
          return;
        }
        applyPosition();
        const normalSiteEl = document.getElementById('normal-site-start');
        if (normalSiteEl) {
          const maxScrollY = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
          const runwayEnd = Math.min(maxScrollY, Math.max(1, normalSiteEl.offsetTop));
          const progress = savedScrollY / runwayEnd;
          prevInNormalSiteRef.current =
            savedScrollY >= runwayEnd - 24 || progress >= 0.88;
        }
      } catch {
        // Storage can be unavailable in private or restricted browsing contexts.
      }
    };
    restoreScroll();

    let saveFrame = 0;
    const saveScroll = () => {
      if (pendingRestore.current) return;
      try {
        const visibleAnchor = ['events', 'sponsorship', 'contact']
          .map((id) => document.getElementById(id))
          .filter((element): element is HTMLElement => element !== null)
          .filter((element) => element.offsetParent !== null &&
            sectionTop(element) <= window.scrollY + window.innerHeight * 0.4)
          .at(-1);
        window.sessionStorage.setItem(scrollKey, JSON.stringify({
          y: window.scrollY,
          sectionId: visibleAnchor?.id,
          relativeY: visibleAnchor ? window.scrollY - sectionTop(visibleAnchor) : undefined,
        }));
      } catch {
        // Keep scrolling usable when storage is unavailable.
      }
    };
    const onScroll = () => {
      if (saveFrame) return;
      saveFrame = requestAnimationFrame(() => {
        saveFrame = 0;
        saveScroll();
      });
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('pagehide', saveScroll);
    window.addEventListener('beforeunload', saveScroll);
    return () => {
      if (saveFrame) cancelAnimationFrame(saveFrame);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('pagehide', saveScroll);
      window.removeEventListener('beforeunload', saveScroll);
      window.history.scrollRestoration = previousRestoration;
    };
  }, []);

  useLayoutEffect(() => {
    if (!eventsUnlocked || !pendingRestore.current) return;
    pendingRestore.current();
    pendingRestore.current = null;
  }, [eventsUnlocked]);

  useEffect(() => {
    let raf = 0;
    let glitchTimer: ReturnType<typeof setTimeout> | null = null;

    const smoothGlideTo = (targetY: number, durationMs = 850) => {
      cancelAnimationFrame(scrollAnimRaf.current);
      if (reducedMotion) {
        window.scrollTo({ top: targetY, behavior: "instant" });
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
        // The frame loop already eases the movement. Avoid restarting CSS smooth scrolling.
        window.scrollTo({ top: startY + diff * eased, behavior: "instant" });
        if (t < 1) {
          scrollAnimRaf.current = requestAnimationFrame(step);
        } else {
          scrollAnimRaf.current = 0;
        }
      };
      scrollAnimRaf.current = requestAnimationFrame(step);
    };

    const syncScroll = () => {
      raf = 0;
      if (pendingRestore.current) return;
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

      const enteredNormalSite = normalSiteEl
        ? window.scrollY >= runwayEnd - 24 ||
          progress >= 0.88
        : false;
      setInNormalSite(enteredNormalSite);

      if (enteredNormalSite && !prevInNormalSiteRef.current) {
        if (window.scrollY < runwayEnd) {
          window.scrollTo({ top: runwayEnd, behavior: reducedMotion ? "instant" : "smooth" });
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
      cancelAnimationFrame(scrollAnimRaf.current);
      if (glitchTimer) clearTimeout(glitchTimer);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [reducedMotion, eventsUnlocked]);

  const handleNavigate = useCallback(
    (id: string) => {
      cancelAnimationFrame(scrollAnimRaf.current);
      if (id === "home") {
        window.scrollTo({
          top: 0,
          behavior: reducedMotion ? "instant" : "smooth",
        });
        return;
      }
      if (id === "events") {
        const normalSiteEl = document.getElementById("normal-site-start");
        if (normalSiteEl) {
          window.scrollTo({
            top: normalSiteEl.offsetTop,
            behavior: reducedMotion ? "instant" : "smooth",
          });
          return;
        }
      }
      if (id === "nawaf-stage" || id === "sponsorship" || id === "contact") {
        setEventsUnlocked(true);
        requestAnimationFrame(() => {
          const targetEl = document.getElementById(id);
          const eventsTop = document.getElementById("normal-site-start")?.offsetTop ?? 0;
          targetEl?.scrollIntoView({
            behavior: reducedMotion || window.scrollY < eventsTop ? "instant" : "smooth",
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
      {!skipIntro && <SpaceLoader sceneReady={sceneReady} onReveal={revealScene} />}
      <div
        className={`transition-opacity duration-500 ${
          inNormalSite ? "opacity-0 pointer-events-none" : "opacity-100"
        }`}
      >
        <TechnoraScene
          scrollProgressRef={scrollProgressRef}
          historyIndexRef={historyIndexRef}
          reducedMotion={reducedMotion}
          paused={loading || inNormalSite}
          onReady={markSceneReady}
        />
      </div>
      <SpaceHud
        activeSection={activeSection}
        scrollProgress={scrollProgress}
        inNormalSite={inNormalSite}
        planetChapter={planetChapter}
        onNavigate={handleNavigate}
      />
      <HomeSections
        scrollProgress={scrollProgress}
        inNormalSite={inNormalSite}
        historyIndex={historyIndex}
        eventsUnlocked={eventsUnlocked}
        onHistoryChange={setHistoryIndex}
        onPlanetChapterChange={setPlanetChapter}
        onNavigate={handleNavigate}
      />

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
    </div>
  );
}
