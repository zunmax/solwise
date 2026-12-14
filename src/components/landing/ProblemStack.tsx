"use client";

import { useEffect, useRef, type ReactNode } from "react";
import styles from "./Landing.module.css";

/** Stacked cards: each sticks below the last, and shrinks a little as the next one slides over it. */
export function ProblemStack({ children }: { children: ReactNode }) {
  const stack = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const cards = [...stack.current!.children] as HTMLElement[];
    let frame = 0;
    const shrink = () => {
      frame = 0;
      cards.forEach((card, index) => {
        const next = cards[index + 1];
        if (!next) return;
        const covered = Math.min(1, Math.max(0, 1 - (next.getBoundingClientRect().top - parseFloat(getComputedStyle(card).top)) / (innerHeight * 0.7)));
        card.style.setProperty("--shrink", (1 - covered * 0.07).toFixed(4));
      });
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(shrink);
    };
    addEventListener("scroll", onScroll, { passive: true });
    shrink();
    return () => {
      removeEventListener("scroll", onScroll);
      cancelAnimationFrame(frame);
    };
  }, []);

  return (
    <div ref={stack} className={styles.stack}>
      {children}
    </div>
  );
}
