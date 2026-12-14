import type { Metadata } from "next";
import { Icon } from "@/components/icons/Icon";
import { LearnProgress } from "@/components/learn/LearnProgress";
import { LearnSettings } from "@/components/learn/LearnSettings";
import { TOPIC_ICON } from "@/components/learn/topicIcons";
import { TopicGrid } from "@/components/learn/TopicGrid";
import type { TopicSummary } from "@/components/learn/topicSummary";
import { PageHeader } from "@/components/shell/PageHeader";
import { LEARN_MINUTES, LESSON_COUNT, TOPICS, lessonKey } from "@/lib/learn/lessons";
import styles from "./learn.module.css";

export const metadata: Metadata = { title: "Learn" };

const SUMMARIES: TopicSummary[] = TOPICS.map((topic) => ({
  id: topic.id,
  title: topic.title,
  blurb: topic.blurb,
  icon: TOPIC_ICON[topic.id],
  href: `/learn/${topic.id}`,
  lessons: topic.lessons.map((lesson) => ({ key: lessonKey(topic.id, lesson.id), title: lesson.title, minutes: lesson.minutes, href: `/learn/${topic.id}/${lesson.id}` })),
}));

export default function LearnPage() {
  return (
    <>
      <PageHeader title="Learn">
        <span className={styles.total}>
          <Icon name="Clock" size={14} />
          {LESSON_COUNT} lessons, about {LEARN_MINUTES} minutes in all
        </span>
        <LearnSettings />
      </PageHeader>
      <p className={styles.intro}>
        Pick a topic. Each lesson tells a short comic story, lets you try the idea yourself, then checks it with a quiz and a practice problem,
        so you know what every number means before you use it.
      </p>
      <LearnProgress topics={SUMMARIES} />
      <TopicGrid topics={SUMMARIES} />
    </>
  );
}
