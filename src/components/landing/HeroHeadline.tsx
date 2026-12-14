"use client";

import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import styles from "./Landing.module.css";

type Term = { find: string; see: string; tone: "bad" | "warn" | "good" | "neutral" };

/** Each tone's colour class; what Solwise finds is always in brand green. */
const TONE = { bad: styles.toneBad, warn: styles.toneWarn, good: styles.toneGood, neutral: styles.toneNeutral, brand: styles.toneBrand };

/** How long each word pair stays before the next rolls in. */
const TERM_MS = 2800;

/**
 * One rotating word: the old word blurs away as the new one comes into focus in its place. The slot eases to the width
 * of the current word, measured again when fonts load or the screen resizes, so its line stays centred. `delay` holds
 * the whole change back, so a second word turns a beat later. */
function Swap({ words, tones, index, delay = 0 }: { words: string[]; tones: string[]; index: number; delay?: number }) {
  const slot = useRef<HTMLSpanElement>(null);
  const current = useRef(index);
  const previous = (index - 1 + words.length) % words.length;

  useLayoutEffect(() => {
    current.current = index;
    const box = slot.current!;
    box.style.width = `${(box.children[index] as HTMLElement).offsetWidth}px`;
  }, [index]);

  useEffect(() => {
    const box = slot.current!;
    const measure = () => (box.style.width = `${(box.children[current.current] as HTMLElement).offsetWidth}px`);
    document.fonts?.ready.then(measure);
    addEventListener("resize", measure);
    return () => removeEventListener("resize", measure);
  }, []);

  return (
    <span ref={slot} className={styles.swap} style={{ "--delay": `${delay}ms` } as CSSProperties}>
      {words.map((word, at) => (
        <span key={word} className={`${tones[at]} ${at === index ? styles.swapIn : at === previous ? styles.swapOut : ""}`}>
          {word}
        </span>
      ))}
    </span>
  );
}

/**
 * The hero's headline, "Find a ___. See its ___." over "Learn as you go.", its two words turning together through the
 * things Solwise finds and the fact it shows for each. Screen readers get one steady sentence; with reduced motion the
 * first pair stays. `owl` sits after "Learn", in a span with `owlId` that the navbar's flying owl starts from. */
export function HeroHeadline({ terms, owl, owlId }: { terms: Term[]; owl: ReactNode; owlId: string }) {
  const [index, setIndex] = useState(0);

  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const timer = setInterval(() => setIndex((current) => (current + 1) % terms.length), TERM_MS);
    return () => clearInterval(timer);
  }, [terms.length]);

  const finds = terms.map((term) => term.find);
  const spoken = `Find a ${finds.slice(0, -1).join(", ")} or ${finds.at(-1)}. See its risk. Learn as you go.`;

  return (
    <h1 className={styles.headline}>
      <span className={styles.srOnly}>{spoken}</span>
      <span className={styles.headlineLine} aria-hidden="true">
        <span className={`${styles.keepTogether} ${styles.headlinePhrase}`}>
          Find a <Swap words={finds.map((word) => `${word}.`)} tones={finds.map(() => TONE.brand)} index={index} />
        </span>{" "}
        <span className={`${styles.keepTogether} ${styles.headlinePhrase}`}>
          See its <Swap words={terms.map((term) => `${term.see}.`)} tones={terms.map((term) => TONE[term.tone])} index={index} delay={120} />
        </span>
      </span>
      <span className={styles.headlineLine} aria-hidden="true">
        <span className={styles.keepTogether}>
          Learn{" "}
          <span id={owlId} className={styles.inlineOwl}>
            {owl}
          </span>
        </span>{" "}
        as you go.
      </span>
    </h1>
  );
}
