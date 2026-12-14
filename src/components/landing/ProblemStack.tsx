"use client";

import { useEffect, useRef, type ReactNode } from "react";
import styles from "./Landing.module.css";

/** A card plays once its marker has risen past this share of the screen's height... */
const ENTER_LINE = 0.85;
/** When the cards scroll normally, a card's figure sits well below its top, so it plays once the card is further up. */
const FLAT_ENTER_LINE = 0.6;
/** ...and stops once the next card covers more than this share of it. */
const COVERED_LIMIT = 0.55;

/**
 * Stacked cards: each sticks below the last and shrinks a little as the next slides over it. A card that has come in and
 * is not mostly covered is marked `data-state="in"` and plays its figure; the others are `out`. A stuck card does not
 * move while it is covered, so when it came in is read from a marker in front of it that scrolls normally, and how much
 * is covered from the next card's edge: scrolling back up uncovers a card and plays its figure again. All reads happen
 * before any writes, so scrolling does not force extra layouts. */
export function ProblemStack({ children }: { children: ReactNode }) {
  const stack = useRef<HTMLDivElement>(null);

  /** On a short screen a card can be taller than the room below where it sticks; then the cards scroll normally (`data-flat`). */
  useEffect(() => {
    const box = stack.current!;
    const cards = [...box.querySelectorAll<HTMLElement>("[data-state]")];
    const fit = () => box.toggleAttribute("data-flat", cards.some((card) => parseFloat(getComputedStyle(card).top) + card.offsetHeight > innerHeight));
    fit();
    const resize = new ResizeObserver(fit);
    cards.forEach((card) => resize.observe(card));
    addEventListener("resize", fit);
    return () => {
      resize.disconnect();
      removeEventListener("resize", fit);
    };
  }, []);

  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const markers = [...stack.current!.querySelectorAll<HTMLElement>("[data-marker]")];
    const cards = [...stack.current!.querySelectorAll<HTMLElement>("[data-state]")];
    let frame = 0;
    const update = () => {
      frame = 0;
      const boxes = cards.map((card) => card.getBoundingClientRect());
      const stuckAt = cards.map((card) => parseFloat(getComputedStyle(card).top));
      const markerTops = markers.map((marker) => marker.getBoundingClientRect().top);
      const flat = stack.current!.hasAttribute("data-flat");
      cards.forEach((card, index) => {
        const box = boxes[index];
        const next = boxes[index + 1];
        const sliding = next === undefined || flat ? 0 : Math.min(1, Math.max(0, 1 - (next.top - stuckAt[index]) / (innerHeight * 0.7)));
        const covered = next === undefined ? 0 : Math.min(1, Math.max(0, (box.bottom - next.top) / box.height));
        card.style.setProperty("--shrink", (1 - sliding * 0.07).toFixed(4));
        const state = markerTops[index] < innerHeight * (flat ? FLAT_ENTER_LINE : ENTER_LINE) && covered < COVERED_LIMIT ? "in" : "out";
        if (card.dataset.state !== state) card.dataset.state = state;
      });
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    addEventListener("scroll", onScroll, { passive: true });
    addEventListener("resize", onScroll);
    update();
    return () => {
      removeEventListener("scroll", onScroll);
      removeEventListener("resize", onScroll);
      cancelAnimationFrame(frame);
    };
  }, []);

  return (
    <div ref={stack} className={styles.stack}>
      {children}
    </div>
  );
}
