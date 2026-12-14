"use client";

import { useEffect, useRef } from "react";
import styles from "./Landing.module.css";

/** Narrow lower-case letters only, so the scrambling word stays about as wide as the real one. */
const GLYPHS = "abcdeghknopqrsuvxyz";
const STEP_MS = 45;
/** Frames each letter keeps scrambling before it settles, one letter after another from the left. */
const FRAMES_PER_LETTER = 3;

const scramble = (word: string, settled: number) =>
  [...word].map((char, index) => (index < settled ? char : GLYPHS[Math.floor(Math.random() * GLYPHS.length)])).join("");

/**
 * A word that decrypts letter by letter while its card is on top, and goes back to noise when the card leaves. The real
 * word is rendered first and keeps the box's size, so nothing moves while the letters change. */
export function ScrambleWord({ word }: { word: string }) {
  const live = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const element = live.current!;
    const card = element.closest("[data-state]");
    if (!card || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let timer = 0;
    const play = (into: boolean) => {
      clearInterval(timer);
      if (!into) {
        element.textContent = scramble(word, 0);
        return;
      }
      let frame = 0;
      timer = window.setInterval(() => {
        frame++;
        const settled = Math.floor(frame / FRAMES_PER_LETTER);
        element.textContent = scramble(word, settled);
        if (settled >= word.length) clearInterval(timer);
      }, STEP_MS);
    };
    const observer = new MutationObserver(() => play(card.getAttribute("data-state") === "in"));
    observer.observe(card, { attributes: true, attributeFilter: ["data-state"] });
    play(card.getAttribute("data-state") === "in");
    return () => {
      observer.disconnect();
      clearInterval(timer);
    };
  }, [word]);

  return (
    <span className={`${styles.big} ${styles.scramble}`}>
      <span className={styles.srOnly}>{word}</span>
      <span className={styles.scrambleGhost} aria-hidden="true">
        {word}
      </span>
      <span ref={live} className={styles.scrambleLive} aria-hidden="true">
        {word}
      </span>
    </span>
  );
}
