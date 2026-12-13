"use client";

import Link from "next/link";
import { Icon } from "@/components/icons/Icon";
import { updatePrefs, useLearnPrefs } from "./learnPrefs";
import styles from "./LessonActions.module.css";

const markDone = (key: string) =>
  updatePrefs((current) => ({ lessonsDone: current.lessonsDone.includes(key) ? current.lessonsDone : [...current.lessonsDone, key] }));

/** The lesson's foot: mark it done, then go on. Going on marks it done too. Without a next lesson it leads back to Learn. */
export function LessonActions({ lessonKey, next }: { lessonKey: string; next: { href: string; title: string } | null }) {
  const prefs = useLearnPrefs();
  const done = Boolean(prefs?.lessonsDone.includes(lessonKey));
  return (
    <div className={styles.actions}>
      <button
        type="button"
        aria-pressed={done}
        className={done ? `${styles.mark} ${styles.marked}` : styles.mark}
        onClick={() =>
          done ? updatePrefs((current) => ({ lessonsDone: current.lessonsDone.filter((key) => key !== lessonKey) })) : markDone(lessonKey)
        }
      >
        <Icon name="Check" size={16} />
        {done ? "Done" : "Mark as done"}
      </button>
      <Link href={next?.href ?? "/learn"} className={styles.next} onClick={() => markDone(lessonKey)}>
        <span className={styles.nextText}>
          <span className={styles.nextLabel}>{next ? "Next lesson" : "Topic finished"}</span>
          {next ? next.title : "Back to all topics"}
        </span>
        <Icon name="ChevronRight" size={18} />
      </Link>
    </div>
  );
}
