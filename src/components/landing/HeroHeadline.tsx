"use client";

import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import styles from "./Landing.module.css";

type Term = { find: string; see: string };

/** How long each word pair stays before the next rolls in. */
const TERM_MS = 2800;

/**
 * One rotating word. Its letters roll up through a clipped line one after another: the old word's out at the top, the
 * new word's in from below. The slot eases to the width of the current word, measured again when fonts load or the
 * screen resizes, so its line stays centred. `delay` holds the whole word back, so a second word turns a beat later. */
function Swap({ words, index, delay = 0 }: { words: string[]; index: number; delay?: number }) {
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
        <span key={word} className={at === index ? styles.swapIn : at === previous ? styles.swapOut : undefined}>
          {[...word].map((char, place) => (
            <span key={place} style={{ "--char": place } as CSSProperties}>
              {char}
            </span>
          ))}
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
        <span className={styles.keepTogether}>
          Find a <Swap words={finds.map((word) => `${word}.`)} index={index} />
        </span>{" "}
        <span className={styles.keepTogether}>
          See its <Swap words={terms.map((term) => `${term.see}.`)} index={index} delay={120} />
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
