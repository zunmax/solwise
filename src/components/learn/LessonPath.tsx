"use client";

import Link from "next/link";
import { useRef, useState, type CSSProperties } from "react";
import { Icon, type IconName } from "@/components/icons/Icon";
import { useLearnPrefs } from "./learnPrefs";
import styles from "./LessonPath.module.css";

export type PathLesson = { key: string; href: string; title: string; minutes: number; summary: string; section: string };

/** How far each node swings left or right of the centre line, in px; the path is straight on narrow screens. */
const SWING = 72;

/**
 * A topic's lessons as a winding path. Done lessons show a tick and the next one to read pulses; every lesson can be
 * opened, so a reader who knows the basics can skip ahead. The rail shows the lesson picked on the path. */
export function LessonPath({ lessons, icon }: { lessons: PathLesson[]; icon: IconName }) {
  const prefs = useLearnPrefs();
  const [picked, setPicked] = useState<number | null>(null);
  const card = useRef<HTMLDivElement>(null);

  /** Below 960px the lesson card sits above the path, out of view of a lower lesson; picking one brings the card back. */
  function pick(index: number) {
    setPicked(index);
    card.current?.scrollIntoView({ block: "nearest", behavior: "smooth" });
  }
  const done = (lesson: PathLesson) => Boolean(prefs?.lessonsDone.includes(lesson.key));
  const firstOpen = lessons.findIndex((lesson) => !done(lesson));
  const next = firstOpen === -1 ? lessons.length - 1 : firstOpen;
  const shown = picked ?? next;
  const lesson = lessons[shown];
  const doneCount = lessons.filter(done).length;

  return (
    <div className={styles.wrap}>
      <ol className={styles.path}>
        {lessons.map((item, index) => {
          const state = done(item) ? styles.done : index === next ? styles.next : styles.later;
          return (
            <li key={item.key} className={styles.stop} style={{ "--swing": `${Math.round(Math.sin(index * 0.95) * SWING)}px`, animationDelay: `${index * 60}ms` } as CSSProperties}>
              <button
                type="button"
                className={`${styles.node} ${state} ${index === shown ? styles.picked : ""}`}
                onClick={() => pick(index)}
                aria-pressed={index === shown}
                aria-label={`${item.title}${done(item) ? ", done" : ""}`}
              >
                <Icon name={done(item) ? "Check" : icon} size={24} />
              </button>
              <span className={styles.label}>{item.title}</span>
            </li>
          );
        })}
      </ol>
      <aside className={styles.rail}>
        <div ref={card} className={styles.card}>
          <span className={styles.badge}>
            Lesson {shown + 1} of {lessons.length}
          </span>
          <h2 className={styles.title}>{lesson.title}</h2>
          <p className={styles.summary}>{lesson.summary}</p>
          <span className={styles.meta}>
            <Icon name="Clock" size={14} />
            {lesson.minutes} min · used in {lesson.section}
          </span>
          <Link href={lesson.href} className={styles.start}>
            {done(lesson) ? "Read again" : shown === next ? "Start lesson" : "Open lesson"}
          </Link>
        </div>
        <div className={styles.card}>
          <span className={styles.progressTitle}>
            {doneCount} of {lessons.length} lessons done
          </span>
          <span className={styles.ticks} aria-hidden="true">
            {lessons.map((item) => (
              <i key={item.key} className={done(item) ? styles.tickOn : undefined} />
            ))}
          </span>
        </div>
      </aside>
    </div>
  );
}
