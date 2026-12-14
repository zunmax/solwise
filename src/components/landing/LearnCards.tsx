"use client";

import { useEffect, useState, type ReactNode } from "react";
import { Icon } from "@/components/icons/Icon";
import styles from "./Landing.module.css";

type TopicCard = { id: string; title: string; blurb: string; lessons: number; minutes: number };

const LINE_MS = 3600;

/** The Learn topics as cards that turn over on hover, focus or tap, then Sol saying the first lesson's lines in turn. */
export function LearnCards({ topics, first, lines, sol }: { topics: TopicCard[]; first: string; lines: string[]; sol: ReactNode }) {
  const [turned, setTurned] = useState<string | null>(null);
  const [line, setLine] = useState(0);
  const [fading, setFading] = useState(false);

  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let swap = 0;
    const timer = setInterval(() => {
      setFading(true);
      swap = window.setTimeout(() => {
        setLine((current) => (current + 1) % lines.length);
        setFading(false);
      }, 300);
    }, LINE_MS);
    return () => {
      clearInterval(timer);
      clearTimeout(swap);
    };
  }, [lines.length]);

  /** Each card rides in with its own scroll progress, so on a phone's taller grid every row arrives as it scrolls in. */
  const card = (id: string, front: ReactNode, back: string, own = false) => (
    <button
      key={id}
      type="button"
      className={`${styles.flip} ${own ? styles.flipSol : ""} ${turned === id ? styles.turned : ""}`}
      data-scrub="0.72"
      onClick={() => setTurned(turned === id ? null : id)}
      aria-pressed={turned === id}
    >
      <span className={styles.flipFront}>{front}</span>
      <span className={styles.flipBack}>{back}</span>
    </button>
  );

  return (
    <>
      <div className={styles.flips}>
        {topics.map((topic) =>
          card(
            topic.id,
            <>
              <Icon name="BookBulk" size={24} />
              <b>{topic.title}</b>
              <span className="tabular">
                {topic.lessons} lessons · {topic.minutes} min
              </span>
            </>,
            topic.blurb,
          ),
        )}
        {card(
          "sol",
          <>
            <span className={styles.flipOwl}>{sol}</span>
            <b>Tap a card</b>
            <span>Each one turns over</span>
          </>,
          first,
          true,
        )}
      </div>
      {/** Every line sits in the same place and only the current one shows, so the box keeps the longest line's height. */}
      <div className={styles.solSays}>
        <span className={styles.solSaysOwl}>{sol}</span>
        <div className={styles.solLines}>
          {lines.map((text, index) => (
            <p key={text} className={index !== line ? styles.sayHidden : fading ? styles.sayOut : undefined} aria-hidden={index !== line}>
              {text}
            </p>
          ))}
        </div>
      </div>
    </>
  );
}
