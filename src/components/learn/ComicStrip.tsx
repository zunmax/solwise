"use client";

import { useRef, useState } from "react";
import { OwlMark } from "@/components/shell/OwlMark";
import type { Panel } from "@/lib/learn/types";
import { LessonPicture } from "./LessonPicture";
import styles from "./ComicStrip.module.css";

/**
 * The lesson told as a comic: Sol the owl says one short thing per panel, beside a drawing. Panels light up one at a time,
 * so the reader takes one idea at a pace they choose; "Show all" lights them all. */
export function ComicStrip({ panels }: { panels: Panel[] }) {
  const [shown, setShown] = useState(0);
  const strip = useRef<HTMLOListElement>(null);
  const last = panels.length - 1;

  function go(index: number) {
    setShown(index);
    strip.current?.children[index]?.scrollIntoView({ block: "nearest", behavior: "smooth" });
  }

  return (
    <div className={styles.comic}>
      <ol ref={strip} className={styles.strip}>
        {panels.map((panel, index) => (
          <li key={panel.say} className={`${styles.panel} ${index > shown ? styles.dim : ""} ${index === shown ? styles.now : ""}`}>
            <span className={styles.number}>{index + 1}</span>
            <div className={styles.say}>
              <span className={styles.owl}>
                <OwlMark size={22} />
              </span>
              <p className={styles.bubble}>{panel.say}</p>
            </div>
            <LessonPicture picture={panel.picture} />
          </li>
        ))}
      </ol>
      <div className={styles.controls}>
        <span className={styles.count} aria-live="polite">
          Panel {shown + 1} of {panels.length}
        </span>
        <div className={styles.buttons}>
          {shown < last && (
            <button type="button" className={styles.all} onClick={() => setShown(last)}>
              Show all
            </button>
          )}
          <button type="button" className={styles.next} onClick={() => go(shown === last ? 0 : shown + 1)}>
            {shown === last ? "Read again" : "Next panel"}
          </button>
        </div>
      </div>
    </div>
  );
}
