import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { LessonPath } from "@/components/learn/LessonPath";
import { BlockSkeleton } from "@/components/loading/Skeletons";
import { TOPIC_ICON } from "@/components/learn/topicIcons";
import { PageHeader } from "@/components/shell/PageHeader";
import { TOPICS, findTopic, lessonKey } from "@/lib/learn/lessons";
import styles from "../learn.module.css";

export function generateStaticParams() {
  return TOPICS.map((topic) => ({ topic: topic.id }));
}

export async function generateMetadata({ params }: PageProps<"/learn/[topic]">): Promise<Metadata> {
  return { title: findTopic((await params).topic)?.title ?? "Learn" };
}

export default function TopicPage({ params }: PageProps<"/learn/[topic]">) {
  return (
    <Suspense fallback={<BlockSkeleton height={520} />}>
      <TopicPath params={params} />
    </Suspense>
  );
}

async function TopicPath({ params }: Pick<PageProps<"/learn/[topic]">, "params">) {
  const topic = findTopic((await params).topic);
  if (!topic) notFound();
  return (
    <>
      <PageHeader title={topic.title} />
      <div className={styles.intro}>
        <p>{topic.blurb}</p>
      </div>
      <LessonPath
        icon={TOPIC_ICON[topic.id]}
        lessons={topic.lessons.map((lesson) => ({
          key: lessonKey(topic.id, lesson.id),
          href: `/learn/${topic.id}/${lesson.id}`,
          title: lesson.title,
          minutes: lesson.minutes,
          summary: lesson.summary,
          section: lesson.section.label,
        }))}
      />
    </>
  );
}
