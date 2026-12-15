"use client";

import Link from "next/link";
import { Icon } from "@/components/icons/Icon";
import button from "@/components/ui/Button.module.css";
import { DitherBar } from "@/components/ui/DitherBar";
import { DitherGround } from "@/components/ui/DitherGround";
import { useLearnPrefs } from "./learnPrefs";
import styles from "./TopicLessons.module.css";

export type TopicLesson = { key: string; href: string; title: string; minutes: number; summary: string; section: string };

/**
 * A topic's lessons: the next one to read on a moving field of dither dots, then every lesson as a row with a dithered
 * bar that is full once the lesson is done. Every lesson can be opened, so a reader who knows the basics can skip ahead.
 * Statuses and the next lesson appear once this browser's saved lessons are read, so they never show a false start. */
export function TopicLessons({ lessons }: { lessons: TopicLesson[] }) {
  const prefs = useLearnPrefs();
  const done = (lesson: TopicLesson) => Boolean(prefs?.lessonsDone.includes(lesson.key));
  const nextIndex = lessons.findIndex((lesson) => !done(lesson));
  const next = nextIndex === -1 ? null : lessons[nextIndex];

  return (
    <div className={styles.topic} data-ready={prefs ? "" : undefined}>
      <section className={styles.ground}>
        <DitherGround className={styles.dots} />
        <div className={styles.card}>
          {next ? (
            <>
              <span className={styles.chip}>
                Up next · Lesson {nextIndex + 1} of {lessons.length}
              </span>
              <h2 className={styles.title}>{next.title}</h2>
              <p className={styles.summary}>{next.summary}</p>
              <span className={styles.row}>
                <Link href={next.href} className={`${button.accent} ${button.large}`}>
                  Start lesson
                  <Icon name="ArrowRight" size={16} />
                </Link>
                <span className={styles.minutes}>
                  <Icon name="Clock" size={14} />
                  {next.minutes} min · used in {next.section}
                </span>
              </span>
            </>
          ) : (
            <>
              <span className={styles.chip}>Topic finished</span>
              <h2 className={styles.title}>Every lesson here is done</h2>
              <span className={styles.row}>
                <Link href="/learn" className={`${button.accent} ${button.large}`}>
                  Back to all topics
                  <Icon name="ArrowRight" size={16} />
                </Link>
              </span>
            </>
          )}
        </div>
      </section>
      <ol className={styles.lessons}>
        {lessons.map((lesson, index) => {
          const state = done(lesson) ? "done" : lesson === next ? "next" : "later";
          return (
            <li key={lesson.key}>
              <Link href={lesson.href} className={state === "later" ? styles.lesson : `${styles.lesson} ${styles[state]}`}>
                <span className={`${styles.number} tabular`}>{String(index + 1).padStart(2, "0")}</span>
                <span className={styles.name}>
                  <b>{lesson.title}</b>
                  <small className="tabular">
                    {lesson.minutes} min · {lesson.section}
                  </small>
                </span>
                <DitherBar fill={state === "done" ? 1 : 0} className={styles.bar} />
                <span className={styles.status}>{state === "done" ? "Done" : state === "next" ? "Up next" : "Not started"}</span>
              </Link>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
