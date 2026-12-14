import Link from "next/link";
import type { CSSProperties } from "react";
import { Icon } from "@/components/icons/Icon";
import type { TopicSummary } from "./topicSummary";
import styles from "./TopicCard.module.css";

type Props = {
  topic: TopicSummary;
  /** The card's place in the grid, which staggers its entrance. */
  order: number;
  done: number;
  /** True for the topic that holds the next lesson. */
  current: boolean;
  /** False until this browser's saved lessons are read; the status and bar stay hidden until then. */
  ready: boolean;
};

/** A topic on the Learn page: its icon, what it teaches, its size and status, and a bar along its foot that fills as lessons are done. */
export function TopicCard({ topic, order, done, current, ready }: Props) {
  const total = topic.lessons.length;
  const all = done === total;
  const minutes = topic.lessons.reduce((sum, lesson) => sum + lesson.minutes, 0);
  const status = done === 0 ? "Not started" : all ? "All done" : `${done} of ${total} done`;
  const className = [styles.card, all ? styles.full : "", current ? styles.current : ""].filter(Boolean).join(" ");
  return (
    <Link
      href={topic.href}
      className={className}
      style={{ "--order": order, "--done": `${(done / total) * 100}%` } as CSSProperties}
      data-ready={ready ? "" : undefined}
    >
      <span className={styles.icon}>
        <Icon name={all ? "Check" : topic.icon} size={26} />
      </span>
      <span className={styles.title}>{topic.title}</span>
      <span className={styles.blurb}>{topic.blurb}</span>
      <span className={`${styles.foot} tabular`}>
        <span>
          {total} lessons · {minutes} min
        </span>
        <span className={styles.status}>{status}</span>
      </span>
      <span className={styles.edge} aria-hidden="true" />
    </Link>
  );
}
