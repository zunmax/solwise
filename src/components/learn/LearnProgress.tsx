"use client";

import Link from "next/link";
import { Icon } from "@/components/icons/Icon";
import button from "@/components/ui/Button.module.css";
import { useLearnPrefs } from "./learnPrefs";
import styles from "./LearnProgress.module.css";

/** A topic as the progress row needs it: names, minutes and links only, so the lessons' content stays on the server. */
export type TopicSummary = {
  id: string;
  title: string;
  lessons: { key: string; title: string; minutes: number; href: string }[];
};

/** The lessons-done bar is drawn as this many segments, whatever the number of lessons. */
const SEGMENTS = 14;

/** "A", "A and B", "A, B and C". */
const listOf = (names: string[]) => (names.length < 2 ? (names[0] ?? "") : `${names.slice(0, -1).join(", ")} and ${names[names.length - 1]}`);

/**
 * This browser's progress through every lesson, in four cards: lessons done, minutes learned, topics finished and the
 * next lesson. Each card keeps its title at the top and its figure at the bottom, just above the line that explains it.
 * The figures fade in once the saved lessons are read, so they never show a false zero first. */
export function LearnProgress({ topics }: { topics: TopicSummary[] }) {
  const prefs = useLearnPrefs();
  const done = new Set(prefs?.lessonsDone ?? []);
  const lessons = topics.flatMap((topic) => topic.lessons.map((lesson) => ({ ...lesson, topic: topic.title })));
  const finished = lessons.filter((lesson) => done.has(lesson.key));
  const minutes = lessons.reduce((sum, lesson) => sum + lesson.minutes, 0);
  const minutesDone = finished.reduce((sum, lesson) => sum + lesson.minutes, 0);
  const topicsDone = topics.filter((topic) => topic.lessons.every((lesson) => done.has(lesson.key)));
  const next = lessons.find((lesson) => !done.has(lesson.key));
  const lit = Math.round((finished.length / lessons.length) * SEGMENTS);

  return (
    <section className={styles.row} aria-label="Your progress" data-ready={prefs ? "" : undefined}>
      <div className={styles.card}>
        <h2 className={styles.label}>
          <Icon name="BookBulk" size={15} />
          Lessons done
        </h2>
        <div className={styles.bottom}>
          <p className={`${styles.figure} tabular`}>
            {finished.length}
            <small>of {lessons.length}</small>
          </p>
          <span className={styles.segments} aria-hidden="true">
            {Array.from({ length: SEGMENTS }, (_, index) => (
              <i key={index} className={index < lit ? styles.lit : undefined} />
            ))}
          </span>
        </div>
      </div>
      <div className={styles.card}>
        <h2 className={styles.label}>
          <Icon name="Clock" size={15} />
          Minutes learned
        </h2>
        <div className={styles.bottom}>
          <p className={`${styles.figure} tabular`}>
            {minutesDone}
            <small>of {minutes}</small>
          </p>
          <p className={styles.line}>{minutesDone < minutes ? `About ${minutes - minutesDone} minutes left in all` : "Every lesson is done"}</p>
        </div>
      </div>
      <div className={styles.card}>
        <h2 className={styles.label}>
          <Icon name="Check" size={15} />
          Topics finished
        </h2>
        <div className={styles.bottom}>
          <p className={`${styles.figure} tabular`}>
            {topicsDone.length}
            <small>of {topics.length}</small>
          </p>
          <p className={styles.line}>{topicsDone.length ? listOf(topicsDone.map((topic) => topic.title)) : "None yet"}</p>
        </div>
      </div>
      <div className={styles.card}>
        <h2 className={styles.label}>
          <Icon name="PlayerPlay" size={15} />
          Next lesson
        </h2>
        <div className={styles.bottom}>
          {next ? (
            <>
              <p className={styles.next}>{next.title}</p>
              <p className={`${styles.line} tabular`}>
                {next.topic} · {next.minutes} min
              </p>
              <Link href={next.href} className={`${button.accent} ${styles.go}`}>
                Continue
              </Link>
            </>
          ) : (
            <p className={styles.next}>Every lesson is done</p>
          )}
        </div>
      </div>
    </section>
  );
}
