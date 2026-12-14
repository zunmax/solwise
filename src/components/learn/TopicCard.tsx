"use client";

import Link from "next/link";
import { Icon, type IconName } from "@/components/icons/Icon";
import { useLearnPrefs } from "./learnPrefs";
import styles from "./TopicCard.module.css";

/** The ring's length: 2π × its 32px radius. */
const RING = 2 * Math.PI * 32;

type Props = {
  href: string;
  icon: IconName;
  title: string;
  blurb: string;
  minutes: number;
  /** The topic's lessons as "topic/lesson", the keys this browser saves a finished lesson under. */
  lessonKeys: string[];
};

/** A topic on the Learn hub: a ring that fills as its lessons are done, its size, how far this browser got and what it teaches. */
export function TopicCard({ href, icon, title, blurb, minutes, lessonKeys }: Props) {
  const prefs = useLearnPrefs();
  const done = prefs ? lessonKeys.filter((key) => prefs.lessonsDone.includes(key)).length : 0;
  const all = done === lessonKeys.length;
  const status = done === 0 ? "Not started" : all ? "All done" : `${done} of ${lessonKeys.length} done`;
  return (
    <Link href={href} className={`${styles.card} ${all ? styles.full : ""}`} data-ready={prefs ? "" : undefined}>
      <span className={styles.ring}>
        <svg viewBox="0 0 76 76" aria-hidden="true">
          <circle className={styles.track} cx="38" cy="38" r="32" />
          <circle
            className={styles.fill}
            cx="38"
            cy="38"
            r="32"
            strokeDasharray={RING}
            strokeDashoffset={RING * (1 - done / lessonKeys.length)}
            opacity={done ? 1 : 0}
          />
        </svg>
        <span className={styles.icon}>
          <Icon name={icon} size={22} />
        </span>
      </span>
      <span className={styles.text}>
        <span className={styles.title}>{title}</span>
        <span className={`${styles.meta} tabular`}>
          {lessonKeys.length} lessons · {minutes} min
        </span>
        <span className={`${styles.status} tabular`}>{status}</span>
      </span>
      <span className={styles.blurb}>{blurb}</span>
    </Link>
  );
}
