"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import { Icon, type IconName } from "@/components/icons/Icon";
import { Owl, OWL_BODY } from "@/components/landing/Owl";
import { useLearnPrefs } from "./learnPrefs";
import { nextLesson, type TopicSummary } from "./topicSummary";
import styles from "./LearnProgress.module.css";

/** The lessons-done bar is drawn as this many segments, whatever the number of lessons. */
const SEGMENTS = 14;

/** "A", "A and B", "A, B and C". */
const listOf = (names: string[]) => (names.length < 2 ? (names[0] ?? "") : `${names.slice(0, -1).join(", ")} and ${names[names.length - 1]}`);

/**
 * This browser's progress through every lesson: the next lesson on a dark green card with Sol, beside three rows for
 * lessons done, minutes learned and topics finished. The text that depends on saved lessons fades in once they are
 * read, so it never shows a false zero or the wrong next lesson first. */
export function LearnProgress({ topics }: { topics: TopicSummary[] }) {
  const prefs = useLearnPrefs();
  const done = new Set(prefs?.lessonsDone ?? []);
  const lessons = topics.flatMap((topic) => topic.lessons);
  const finished = lessons.filter((lesson) => done.has(lesson.key));
  const minutes = lessons.reduce((sum, lesson) => sum + lesson.minutes, 0);
  const minutesDone = finished.reduce((sum, lesson) => sum + lesson.minutes, 0);
  const topicsDone = topics.filter((topic) => topic.lessons.every((lesson) => done.has(lesson.key)));
  const next = nextLesson(topics, done);
  const lit = Math.round((finished.length / lessons.length) * SEGMENTS);

  return (
    <section className={styles.row} aria-label="Your progress" data-ready={prefs ? "" : undefined}>
      <div className={styles.hero}>
        <div className={styles.heroText}>
          {next ? (
            <>
              <p className={styles.kicker}>{finished.length ? "Continue where you left off" : "Your first lesson"}</p>
              <h2 className={styles.next}>{next.title}</h2>
              <p className={`${styles.nextLine} tabular`}>
                {next.topic.title} · {next.minutes} min
              </p>
              <Link href={next.href} className={styles.go}>
                {finished.length ? "Continue" : "Start"}
                <Icon name="ArrowRight" size={16} />
              </Link>
            </>
          ) : (
            <>
              <p className={styles.kicker}>All done</p>
              <h2 className={styles.next}>Every lesson is done</h2>
              <p className={styles.nextLine}>Open any topic below to read a lesson again.</p>
            </>
          )}
        </div>
        <span className={styles.owl}>
          <Owl body={OWL_BODY.sol} />
        </span>
      </div>
      <dl className={styles.stats}>
        <Stat icon="BookBulk" label="Lessons done" value={finished.length} total={lessons.length}>
          <span className={styles.segments} aria-hidden="true">
            {Array.from({ length: SEGMENTS }, (_, index) => (
              <i key={index} className={index < lit ? styles.lit : undefined} />
            ))}
          </span>
        </Stat>
        <Stat icon="Clock" label="Minutes learned" value={minutesDone} total={minutes}>
          {minutesDone < minutes ? `About ${minutes - minutesDone} minutes left in all` : "Every lesson is done"}
        </Stat>
        <Stat icon="CrownBulk" label="Topics finished" value={topicsDone.length} total={topics.length}>
          {topicsDone.length ? listOf(topicsDone.map((topic) => topic.title)) : "None yet"}
        </Stat>
      </dl>
    </section>
  );
}

function Stat({ icon, label, value, total, children }: { icon: IconName; label: string; value: number; total: number; children: ReactNode }) {
  return (
    <div className={styles.stat}>
      <span className={styles.icon}>
        <Icon name={icon} size={20} />
      </span>
      <dt className={styles.label}>{label}</dt>
      <dd className={`${styles.figure} tabular`}>
        {value}
        <small>/{total}</small>
      </dd>
      <dd className={`${styles.detail} tabular`}>{children}</dd>
    </div>
  );
}
