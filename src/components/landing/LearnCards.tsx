"use client";

import { useEffect, useState, type CSSProperties, type ReactNode } from "react";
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

  /** `order` is the card's place in the row, which spaces out how far it travels in from the right. */
  const card = (id: string, order: number, front: ReactNode, back: string, own = false) => (
    <button
      key={id}
      type="button"
      className={`${styles.flip} ${own ? styles.flipSol : ""} ${turned === id ? styles.turned : ""}`}
      style={{ "--order": order } as CSSProperties}
      onClick={() => setTurned(turned === id ? null : id)}
      aria-pressed={turned === id}
    >
      <span className={styles.flipFront}>{front}</span>
      <span className={styles.flipBack}>{back}</span>
    </button>
  );

  return (
    <>
      <div className={styles.flips} data-scrub="0.4">
        {topics.map((topic, index) =>
          card(
            topic.id,
            index % 4,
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
          topics.length % 4,
          <>
            <span className={styles.flipOwl}>{sol}</span>
            <b>Tap a card</b>
            <span>Each one turns over</span>
          </>,
          first,
          true,
        )}
      </div>
      <div className={styles.solSays}>
        <span className={styles.solSaysOwl}>{sol}</span>
        <p className={fading ? styles.sayOut : undefined}>{lines[line]}</p>
      </div>
    </>
  );
}
