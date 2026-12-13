import type { Metadata } from "next";
import Link from "next/link";
import type { ReactNode } from "react";
import { Icon } from "@/components/icons/Icon";
import { LearnSettings } from "@/components/learn/LearnSettings";
import { TOPIC_ICON } from "@/components/learn/topicIcons";
import { TopicProgress } from "@/components/learn/TopicProgress";
import { PageHeader } from "@/components/shell/PageHeader";
import { LEARN_MINUTES, LESSON_COUNT, TOPICS, lessonKey } from "@/lib/learn/lessons";
import styles from "./learn.module.css";

export const metadata: Metadata = { title: "Learn" };

/** Each tile's drawing: shapes only, never a figure, so nothing on this page goes out of date. */
const ART: Record<string, ReactNode> = {
  earn: (
    <span className={styles.bars}>
      {[30, 42, 60, 100].map((height) => (
        <i key={height} style={{ height: `${height}%` }} />
      ))}
    </span>
  ),
  pools: (
    <span className={styles.pool}>
      <i />
      <i />
    </span>
  ),
  trade: (
    <span className={styles.sides}>
      <span className={styles.long}>
        <Icon name="TrendingUpBulk" size={16} />
        Long
      </span>
      <span className={styles.short}>
        <Icon name="TrendingDownBulk" size={16} />
        Short
      </span>
    </span>
  ),
  borrow: (
    <span className={styles.health}>
      <span className={styles.zones}>
        <i />
        <i />
        <i />
      </span>
      <span className={styles.marker} />
    </span>
  ),
  stablecoins: (
    <span className={styles.locks}>
      {Array.from({ length: 8 }, (_, index) => (
        <i key={index} className={index === 7 ? styles.unlocked : undefined}>
          <Icon name={index === 7 ? "Check" : "LockBulk"} size={13} />
        </i>
      ))}
    </span>
  ),
  market: (
    <span className={styles.gauge}>
      <i />
    </span>
  ),
  wallet: (
    <span className={styles.tokens}>
      {[78, 54, 32].map((width) => (
        <i key={width} style={{ width: `${width}%` }} />
      ))}
    </span>
  ),
};

/** The large tile comes first and the wide ones fill each row, so the grid has no gaps on a wide screen. */
const SHAPE: Record<string, string> = { earn: styles.big, pools: styles.wide, borrow: styles.wide };

export default function LearnPage() {
  return (
    <>
      <PageHeader title="Learn" />
      <div className={styles.intro}>
        <p>
          Pick a topic. Each lesson tells a short comic story, lets you try the idea yourself, then checks it with a quiz and a practice
          problem, so you know what every number means before you use it.
        </p>
        <span className={styles.total}>
          <Icon name="Clock" size={14} />
          {LESSON_COUNT} lessons, about {LEARN_MINUTES} minutes in all
        </span>
      </div>
      <LearnSettings />
      <div className={styles.bento}>
        {TOPICS.map((topic) => (
          <Link key={topic.id} href={`/learn/${topic.id}`} className={`${styles.tile} ${SHAPE[topic.id] ?? ""}`}>
            <span className={styles.kicker}>
              <Icon name={TOPIC_ICON[topic.id]} size={15} />
              {topic.lessons.length} lessons · {topic.lessons.reduce((sum, lesson) => sum + lesson.minutes, 0)} min
            </span>
            <span className={styles.tileTitle}>{topic.title}</span>
            <span className={styles.blurb}>{topic.blurb}</span>
            <TopicProgress lessonKeys={topic.lessons.map((lesson) => lessonKey(topic.id, lesson.id))} />
            <span className={styles.arrow} aria-hidden="true">
              <Icon name="ChevronRight" size={16} />
            </span>
            <span className={styles.art} aria-hidden="true">
              {ART[topic.id]}
            </span>
          </Link>
        ))}
      </div>
    </>
  );
}
