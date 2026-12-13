"use client";

import Link from "next/link";
import { Icon } from "@/components/icons/Icon";
import { useLearnPrefs } from "./learnPrefs";
import styles from "./LessonSteps.module.css";

type Step = { key: string; href: string; title: string };

/** The topic's lessons beside the one being read, with a tick on each lesson marked done. */
export function LessonSteps({ topicTitle, topicHref, current, lessons }: { topicTitle: string; topicHref: string; current: string; lessons: Step[] }) {
  const prefs = useLearnPrefs();
  return (
    <nav className={styles.card} aria-label={`Lessons in ${topicTitle}`}>
      <Link href={topicHref} className={styles.topic}>
        {topicTitle}
        <Icon name="ChevronRight" size={14} />
      </Link>
      <ol className={styles.list}>
        {lessons.map((lesson, index) => {
          const done = Boolean(prefs?.lessonsDone.includes(lesson.key));
          const here = lesson.key === current;
          return (
            <li key={lesson.key}>
              <Link href={lesson.href} className={here ? `${styles.step} ${styles.here}` : styles.step} aria-current={here ? "page" : undefined}>
                <span className={done ? `${styles.mark} ${styles.done}` : styles.mark}>{done ? <Icon name="Check" size={13} /> : index + 1}</span>
                {lesson.title}
              </Link>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
