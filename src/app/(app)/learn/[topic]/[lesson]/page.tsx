import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { Icon } from "@/components/icons/Icon";
import { BackLink } from "@/components/learn/BackLink";
import { ComicStrip } from "@/components/learn/ComicStrip";
import { HintLadder } from "@/components/learn/HintLadder";
import { LessonActions } from "@/components/learn/LessonActions";
import { LessonQuiz } from "@/components/learn/LessonQuiz";
import { Playground } from "@/components/learn/playground/Playground";
import { TOPIC_ICON } from "@/components/learn/topicIcons";
import { BlockSkeleton } from "@/components/loading/Skeletons";
import { PageHeader } from "@/components/shell/PageHeader";
import { TOPICS, findLesson, lessonKey } from "@/lib/learn/lessons";
import { TERMS } from "@/lib/learn/terms";
import styles from "../../learn.module.css";

export function generateStaticParams() {
  return TOPICS.flatMap((topic) => topic.lessons.map((lesson) => ({ topic: topic.id, lesson: lesson.id })));
}

export async function generateMetadata({ params }: PageProps<"/learn/[topic]/[lesson]">): Promise<Metadata> {
  const { topic, lesson } = await params;
  return { title: findLesson(topic, lesson)?.lesson.title ?? "Learn" };
}

export default function LessonPage({ params }: PageProps<"/learn/[topic]/[lesson]">) {
  return (
    <Suspense fallback={<BlockSkeleton height={640} />}>
      <LessonContent params={params} />
    </Suspense>
  );
}

async function LessonContent({ params }: Pick<PageProps<"/learn/[topic]/[lesson]">, "params">) {
  const { topic: topicId, lesson: lessonId } = await params;
  const found = findLesson(topicId, lessonId);
  if (!found) notFound();
  const { topic, lesson, index } = found;
  const next = topic.lessons[index + 1];
  const key = lessonKey(topic.id, lesson.id);

  return (
    <>
      <BackLink href={`/learn/${topic.id}`} label={topic.title} />
      <PageHeader title={lesson.title} />
      <p className={styles.meta}>
        <span>
          <Icon name={TOPIC_ICON[topic.id]} size={14} />
          Lesson {index + 1} of {topic.lessons.length}
        </span>
        <span>
          <Icon name="Clock" size={14} />
          {lesson.minutes} min
        </span>
        <Link href={lesson.section.href}>
          <Icon name="ChartLineBulk" size={14} />
          Used in {lesson.section.label}
        </Link>
      </p>
      {/** Each part is keyed by the lesson, so moving to the next lesson starts it fresh. */}
      <div className={styles.bento}>
        <div className={`${styles.tile} ${styles.keep}`}>
          <span className={styles.keepLabel}>The one thing to keep</span>
          <p className={styles.keepText}>{lesson.summary}</p>
        </div>
        <section className={styles.tile}>
          <h2 className={styles.tileTitle}>
            <Icon name="BookBulk" size={18} />
            The story
          </h2>
          <ComicStrip key={key} panels={lesson.panels} />
        </section>
        <section className={styles.tile}>
          <h2 className={styles.tileTitle}>
            <Icon name="PlayerPlay" size={18} />
            Try it yourself
          </h2>
          <Playground key={key} spec={lesson.playground} />
        </section>
        <section className={styles.tile}>
          <h2 className={styles.tileTitle}>
            <Icon name="BulbBulk" size={18} />
            Quick quiz
          </h2>
          <LessonQuiz key={key} questions={lesson.quiz} />
        </section>
        <section className={styles.tile}>
          <h2 className={styles.tileTitle}>
            <Icon name="ListBulk" size={18} />
            Practice with hints
          </h2>
          <HintLadder key={key} practice={lesson.practice} />
        </section>
        <section className={styles.tile}>
          <h2 className={styles.tileTitle}>
            <Icon name="BookBulk" size={18} />
            Words in this lesson
          </h2>
          <dl className={styles.words}>
            {lesson.terms.map((id) => (
              <div key={id} className={styles.word}>
                <dt>{TERMS[id].label}</dt>
                <dd>{TERMS[id].short}</dd>
              </div>
            ))}
          </dl>
        </section>
        <LessonActions
          lessonKey={key}
          back={{ href: `/learn/${topic.id}`, label: topic.title }}
          next={next ? { href: `/learn/${topic.id}/${next.id}`, title: next.title } : null}
        />
      </div>
    </>
  );
}
