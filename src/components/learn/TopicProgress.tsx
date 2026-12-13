"use client";

import { useLearnPrefs } from "./learnPrefs";
import styles from "./TopicProgress.module.css";

/** How many of a topic's lessons this browser has marked done, as words and a bar. */
export function TopicProgress({ lessonKeys }: { lessonKeys: string[] }) {
  const prefs = useLearnPrefs();
  const done = prefs ? lessonKeys.filter((key) => prefs.lessonsDone.includes(key)).length : 0;
  const label = done === 0 ? "Not started" : done === lessonKeys.length ? "All done" : `${done} of ${lessonKeys.length} done`;
  return (
    <span className={styles.progress}>
      <span className={styles.bar} aria-hidden="true">
        <span className={styles.fill} style={{ width: `${(done / lessonKeys.length) * 100}%` }} />
      </span>
      <span className={styles.label}>{label}</span>
    </span>
  );
}
