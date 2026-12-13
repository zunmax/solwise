import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { Icon } from "@/components/icons/Icon";
import { ComicStrip } from "@/components/learn/ComicStrip";
import { HintLadder } from "@/components/learn/HintLadder";
import { LessonActions } from "@/components/learn/LessonActions";
import { LessonQuiz } from "@/components/learn/LessonQuiz";
import { Playground } from "@/components/learn/playground/Playground";
import { LessonSteps } from "@/components/learn/LessonSteps";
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
      <PageHeader title={lesson.title} />
      <div className={styles.lesson}>
        <article className={styles.article}>
          <p className={styles.meta}>
            <span>
              <Icon name={TOPIC_ICON[topic.id]} size={14} />
              {topic.title}
            </span>
            <span>
              Lesson {index + 1} of {topic.lessons.length}
            </span>
            <span>
              <Icon name="Clock" size={14} />
              {lesson.minutes} min
            </span>
          </p>
          <p className={styles.summary}>{lesson.summary}</p>
          {/* Each part is keyed by the lesson, so moving to the next lesson starts it fresh. */}
          <section className={styles.part}>
            <h2 className={styles.partTitle}>
              <span className={styles.partNumber}>1</span>
              The story
            </h2>
            <ComicStrip key={key} panels={lesson.panels} />
          </section>
          <section className={styles.part}>
            <h2 className={styles.partTitle}>
              <span className={styles.partNumber}>2</span>
              Try it yourself
            </h2>
            <Playground key={key} spec={lesson.playground} />
          </section>
          <section className={styles.part}>
            <h2 className={styles.partTitle}>
              <span className={styles.partNumber}>3</span>
              Quick quiz
            </h2>
            <LessonQuiz key={key} questions={lesson.quiz} />
          </section>
          <section className={styles.part}>
            <h2 className={styles.partTitle}>
              <span className={styles.partNumber}>4</span>
              Practice with hints
            </h2>
            <HintLadder key={key} practice={lesson.practice} />
          </section>
          <section className={styles.words}>
            <h2 className={styles.sectionTitle}>Words in this lesson</h2>
            <dl>
              {lesson.terms.map((id) => (
                <div key={id} className={styles.word}>
                  <dt>{TERMS[id].label}</dt>
                  <dd>{TERMS[id].short}</dd>
                </div>
              ))}
            </dl>
          </section>
          <div className={styles.see}>
            <span>See it with today&apos;s numbers.</span>
            <Link href={lesson.section.href} className={styles.seeLink}>
              Open {lesson.section.label}
              <Icon name="ChevronRight" size={14} />
            </Link>
          </div>
          <LessonActions
            lessonKey={key}
            next={next ? { href: `/learn/${topic.id}/${next.id}`, title: next.title } : null}
          />
        </article>
        <aside className={styles.rail}>
          <LessonSteps
            topicTitle={topic.title}
            topicHref={`/learn/${topic.id}`}
            current={key}
            lessons={topic.lessons.map((item) => ({ key: lessonKey(topic.id, item.id), href: `/learn/${topic.id}/${item.id}`, title: item.title }))}
          />
        </aside>
      </div>
    </>
  );
}
