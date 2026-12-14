"use client";

import { useLearnPrefs } from "./learnPrefs";
import { TopicCard } from "./TopicCard";
import { nextLesson, type TopicSummary } from "./topicSummary";
import styles from "./TopicGrid.module.css";

/** Every topic as a card, in course order, with the topic that holds the next lesson marked as the current one. */
export function TopicGrid({ topics }: { topics: TopicSummary[] }) {
  const prefs = useLearnPrefs();
  const done = new Set(prefs?.lessonsDone ?? []);
  const next = prefs ? nextLesson(topics, done) : null;
  return (
    <div className={styles.grid}>
      {topics.map((topic, order) => (
        <TopicCard
          key={topic.id}
          topic={topic}
          order={order}
          done={topic.lessons.filter((lesson) => done.has(lesson.key)).length}
          current={next?.topic.id === topic.id}
          ready={prefs !== null}
        />
      ))}
    </div>
  );
}
