"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { ArrowRight } from "lucide-react";

export type DeckCard = { src: string; alt: string; title: string; caption?: string };

type Props<T = DeckCard> = {
  cards: T[];
  /** How far a card has to be dragged to throw it, as a share of its width. */
  threshold?: number;
  className?: string;
  cardClassName?: string;
  renderCard?: (card: T, index: number, isTop: boolean) => ReactNode;
  getCardLabel?: (card: T) => string;
};

const SCENE = "cubic-bezier(0.76, 0, 0.24, 1)";
const SETTLE = "cubic-bezier(0.22, 1, 0.36, 1)";
// A fixed lean for each card in the pile, so the stack looks hand-placed.
const lean = (i: number) => [-2.4, 1.8, -1.2, 2.6, -2, 1.1, -2.8, 2.2][i % 8];

/**
 * A pile of cards. Drag the top one and it tilts the way you pull, while the card under it rises to take
 * its place; let go past the line, or flick it, and it's thrown off the side and slides back in at the bottom
 * of the pile. Short of the line it springs back. Arrows, keys and buttons deal the next and the last.
 */
export function CardDeck<T = DeckCard>({
  cards,
  threshold = 0.3,
  className = "",
  cardClassName = "aspect-[4/5] rounded-[var(--radius,18px)] bg-black/20",
  renderCard,
  getCardLabel,
}: Props<T>) {
  const host = useRef<HTMLDivElement>(null);
  const nodes = useRef<(HTMLDivElement | null)[]>([]);
  const order = useRef(cards.map((_, i) => i));
  const busy = useRef(false);
  const [top, setTop] = useState(0);
  const settings = useRef({ threshold });
  useEffect(() => {
    settings.current = { threshold };
  });
  const n = cards.length;

  // Where a card sits at a depth in the pile: higher, smaller and leaning, past three it hides behind.
  const pose = (depth: number, i: number) => {
    const d = Math.min(depth, 3);
    return `translate(0px, ${(-d * 6).toFixed(2)}%) scale(${(1 - d * 0.055).toFixed(4)}) rotate(${depth === 0 ? 0 : lean(i)}deg)`;
  };
  // Cards further down the pile sit in shadow, so the stack reads as depth.
  const shade = (depth: number, i: number, animate: boolean) => {
    const el = nodes.current[i]?.querySelector<HTMLElement>("[data-shade]");
    if (!el) return;
    el.style.transition = animate ? `opacity 700ms ${SETTLE}` : "none";
    el.style.opacity = String(Math.min(0.42, Math.max(0, depth) * 0.16));
  };
  const place = (lift = 0, animate = true) => {
    order.current.forEach((i, depth) => {
      const el = nodes.current[i];
      if (!el) return;
      el.style.zIndex = String(n - depth);
      el.style.transition = animate ? `transform 700ms ${SETTLE}` : "none";
      if (depth > 0) el.style.transform = pose(Math.max(0, depth - lift), i);
      shade(depth - lift, i, animate);
    });
  };

  const deal = (dir: 1 | -1, from?: { x: number; y: number; r: number; ry: number; v: number }) => {
    if (busy.current || n <= 1) return;
    busy.current = true;
    const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const i = order.current[0];
    const el = nodes.current[i]!;
    const w = el.offsetWidth;
    const start = from ?? { x: 0, y: 0, r: 0, ry: 0, v: 0 };
    // Off past the side, still turning the way it was going.
    const side = `translate(${dir * w * 1.45}px, ${start.y + 30}px) rotate(${(start.r + dir * 18).toFixed(2)}deg)`;
    // A throw keeps the speed it was let go at; a button or key deals it with a gentle wind-up.
    const left = Math.abs(dir * w * 1.45 - start.x);
    const speed = Math.max(Math.abs(start.v), 1400);
    const out = from ? Math.min(460, Math.max(220, (left / speed) * 1000 * 1.6)) : 420;
    order.current = [...order.current.slice(1), i];
    place();
    setTop(order.current[0]);
    // Off it goes past the side, still turning the way it was thrown, above the pile.
    el.style.transition = "none";
    el.style.zIndex = String(n + 1);
    el.style.transform = side;
    el.animate([{ transform: `translate(${start.x}px, ${start.y}px) rotate(${start.r}deg) rotateY(${start.ry}deg)` }, { transform: side }], {
      duration: reduced ? 1 : out,
      easing: from ? "cubic-bezier(0.2, 0.6, 0.35, 1)" : "cubic-bezier(0.3, 0, 0.6, 1)",
    }).onfinish = () => {
      // Then back in under the pile.
      el.style.zIndex = "0";
      el.style.transform = pose(n - 1, i);
      el.animate([{ transform: side }, { transform: pose(n - 1, i) }], { duration: reduced ? 1 : 650, easing: SCENE }).onfinish = () => {
        place();
        busy.current = false;
      };
    };
  };

  const back = () => {
    if (busy.current || n <= 1) return;
    busy.current = true;
    const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const i = order.current[n - 1];
    const el = nodes.current[i]!;
    const w = el.offsetWidth;
    const side = `translate(${-w * 1.35}px, 30px) rotate(-24deg)`;
    // The bottom card slides out to the side, then comes in over the top of the pile.
    el.style.transition = "none";
    el.style.transform = side;
    el.animate([{ transform: pose(n - 1, i) }, { transform: side }], { duration: reduced ? 1 : 380, easing: "cubic-bezier(0.3, 0, 0.6, 1)" }).onfinish = () => {
      order.current = [i, ...order.current.slice(0, n - 1)];
      place();
      setTop(i);
      el.style.transition = "none";
      el.style.zIndex = String(n + 1);
      el.style.transform = "none";
      el.animate([{ transform: side }, { transform: "none" }], { duration: reduced ? 1 : 650, easing: SCENE }).onfinish = () => {
        place();
        busy.current = false;
      };
    };
  };

  useEffect(() => {
    place(0, false);
    const el = host.current!;
    let drag: { id: number; x: number; y: number; t: number; vx: number; lx: number; lt: number; turn: number } | null = null;
    // The card's tilt for a drag: it turns about where it was grabbed, like a card held at one corner, and leans in depth.
    const tilt = (dx: number, turn: number) => ({ r: dx * 0.06 * turn, ry: Math.max(-14, Math.min(14, dx * 0.035)) });
    const onDown = (e: PointerEvent) => {
      if (busy.current || e.button !== 0 || n <= 1) return;
      if ((e.target as HTMLElement)?.closest("a, button")) return;
      const card = nodes.current[order.current[0]];
      if (!card || !card.contains(e.target as Node)) return;
      card.setPointerCapture(e.pointerId);
      card.style.transition = "none";
      const box = card.getBoundingClientRect();
      // Grabbed above the middle it swings one way, below it the other.
      const turn = Math.max(-1, Math.min(1, (box.top + box.height / 2 - e.clientY) / (box.height / 2)));
      drag = { id: e.pointerId, x: e.clientX, y: e.clientY, t: performance.now(), vx: 0, lx: e.clientX, lt: performance.now(), turn: 0.45 + 0.55 * turn };
      card.style.cursor = "grabbing";
    };
    const onMove = (e: PointerEvent) => {
      if (!drag || e.pointerId !== drag.id) return;
      const card = nodes.current[order.current[0]]!;
      const dx = e.clientX - drag.x;
      const dy = (e.clientY - drag.y) * 0.4;
      const now = performance.now();
      if (now > drag.lt) drag.vx = drag.vx * 0.6 + ((e.clientX - drag.lx) / (now - drag.lt)) * 1000 * 0.4;
      drag.lx = e.clientX;
      drag.lt = now;
      const { r, ry } = tilt(dx, drag.turn);
      card.style.transform = `translate(${dx}px, ${dy}px) rotate(${r.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg)`;
      // The pile under it rises as it's pulled away.
      const lift = Math.min(1, Math.abs(dx) / (card.offsetWidth * settings.current.threshold));
      order.current.forEach((i, depth) => {
        const node = nodes.current[i];
        if (node && depth > 0) {
          node.style.transition = "none";
          node.style.transform = pose(Math.max(0, depth - lift * 0.6), i);
          shade(depth - lift * 0.6, i, false);
        }
      });
    };
    const onUp = (e: PointerEvent) => {
      if (!drag || e.pointerId !== drag.id) return;
      const card = nodes.current[order.current[0]]!;
      card.style.cursor = "";
      const dx = e.clientX - drag.x;
      const dy = (e.clientY - drag.y) * 0.4;
      const far = Math.abs(dx) > card.offsetWidth * settings.current.threshold;
      const flick = Math.abs(drag.vx) > 700 && Math.sign(drag.vx) === Math.sign(dx) && Math.abs(dx) > 12;
      const moved = Math.abs(dx) > 4;
      const { r, ry } = tilt(dx, drag.turn);
      const v = performance.now() - drag.lt > 90 ? 0 : drag.vx;
      drag = null;
      if (far || flick) {
        deal(dx > 0 ? 1 : -1, { x: dx, y: dy, r, ry, v });
      } else if (moved) {
        // Short of the line: a spring back with a little overshoot.
        card.style.transition = "transform 650ms cubic-bezier(0.34, 1.56, 0.64, 1)";
        card.style.transform = "none";
        place();
      }
    };
    el.addEventListener("pointerdown", onDown);
    el.addEventListener("pointermove", onMove);
    el.addEventListener("pointerup", onUp);
    el.addEventListener("pointercancel", onUp);
    return () => {
      el.removeEventListener("pointerdown", onDown);
      el.removeEventListener("pointermove", onMove);
      el.removeEventListener("pointerup", onUp);
      el.removeEventListener("pointercancel", onUp);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- the pile is set up once per deck
  }, [n]);

  const current = cards[top];
  const currentTitle =
    getCardLabel?.(current) ??
    (typeof current === "object" && current !== null && "title" in current
      ? String((current as { title: unknown }).title)
      : "");

  return (
    <div className={`flex flex-col items-center ${className}`}>
      <div
        className="flex items-center justify-center gap-2 sm:gap-5"
        style={{ marginTop: "calc(var(--card, min(19.5rem, 80vw)) * 0.16)" }}
      >
        <DeckButton label="Previous card" onClick={back} flip />

        <div
          ref={host}
          role="region"
          aria-roledescription="carousel"
          aria-label="Cards"
          tabIndex={0}
          onKeyDown={(e) => {
            if (e.key === "ArrowRight") deal(1);
            if (e.key === "ArrowLeft") back();
          }}
          // Room above for the cards behind, which sit up to about a fifth of a card higher.
          style={{ perspective: "1400px" }}
          className="relative grid w-[var(--card,min(19.5rem,80vw))] touch-pan-y select-none focus-visible:outline-2 focus-visible:outline-offset-8 focus-visible:outline-current"
        >
          {cards.map((c, i) => (
            <div
              key={i}
              ref={(node) => {
                nodes.current[i] = node;
              }}
              aria-hidden={i !== top}
              className={`relative cursor-grab overflow-hidden shadow-[0_30px_60px_-28px_rgba(0,0,0,0.65),0_8px_18px_-10px_rgba(0,0,0,0.35)] [grid-area:1/1] will-change-transform ${cardClassName}`}
            >
              {renderCard ? (
                renderCard(c, i, i === top)
              ) : (
                <>
                  {/* eslint-disable-next-line @next/next/no-img-element -- dealt by hand */}
                  <img
                    src={(c as unknown as DeckCard).src}
                    alt={(c as unknown as DeckCard).alt}
                    draggable={false}
                    className="pointer-events-none size-full object-cover"
                  />
                  <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-[linear-gradient(0deg,rgba(0,0,0,0.62),rgba(0,0,0,0.25)_55%,transparent)] p-[7%] pt-[26%] text-white">
                    <p className="text-[clamp(1.4rem,2.2vw,1.85rem)] leading-[1.02] font-semibold tracking-[-0.025em]">
                      {(c as unknown as DeckCard).title}
                    </p>
                    {(c as unknown as DeckCard).caption && (
                      <p className="mt-1.5 text-[14px] leading-[20px] text-white/80">
                        {(c as unknown as DeckCard).caption}
                      </p>
                    )}
                  </div>
                </>
              )}
              <span data-shade aria-hidden="true" className="pointer-events-none absolute inset-0 z-[1] bg-black opacity-0" />
            </div>
          ))}
        </div>

        <DeckButton label="Next card" onClick={() => deal(1)} />
      </div>

      <span
        className="mt-4 min-w-[4.5rem] text-center text-xs font-bold tabular-nums tracking-widest text-[#cbf838]"
        style={{ fontFamily: "var(--font-secondary)" }}
        aria-live="polite"
      >
        <span className="sr-only">{currentTitle}, </span>
        {String(top + 1).padStart(2, "0")} / {String(n).padStart(2, "0")}
      </span>
    </div>
  );
}

function DeckButton({ label, onClick, flip = false }: { label: string; onClick: () => void; flip?: boolean }) {
  return (
    <button
      type="button"
      aria-label={label}
      onClick={onClick}
      className="group grid size-9 sm:size-11 shrink-0 place-items-center border-2 border-[#cbf838] bg-[#17003a]/90 text-[#cbf838] transition-[background-color,color,transform] duration-300 ease-[cubic-bezier(0.625,0.05,0,1)] hover:bg-[#cbf838] hover:text-[#17003a] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#cbf838] active:scale-95 cursor-pointer"
    >
      <ArrowRight
        className={`size-5 transition-transform duration-300 ease-[cubic-bezier(0.625,0.05,0,1)] ${
          flip ? "rotate-180 group-hover:-translate-x-0.5" : "group-hover:translate-x-0.5"
        }`}
      />
    </button>
  );
}

export default CardDeck;
