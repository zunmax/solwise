"use client";

import { useEffect, useRef, type ReactNode } from "react";
import styles from "./Landing.module.css";

/** A card plays once its marker has risen past this share of the screen's height... */
const ENTER_LINE = 0.85;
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
      cards.forEach((card, index) => {
        const box = boxes[index];
        const next = boxes[index + 1];
        const sliding = next === undefined ? 0 : Math.min(1, Math.max(0, 1 - (next.top - stuckAt[index]) / (innerHeight * 0.7)));
        const covered = next === undefined ? 0 : Math.min(1, Math.max(0, (box.bottom - next.top) / box.height));
        card.style.setProperty("--shrink", (1 - sliding * 0.07).toFixed(4));
        const state = markerTops[index] < innerHeight * ENTER_LINE && covered < COVERED_LIMIT ? "in" : "out";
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
