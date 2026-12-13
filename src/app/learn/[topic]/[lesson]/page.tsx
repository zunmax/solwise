import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { Icon } from "@/components/icons/Icon";
import { LessonActions } from "@/components/learn/LessonActions";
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
          <div className={styles.body}>
            {lesson.body.map((paragraph) => (
              <p key={paragraph}>{paragraph}</p>
            ))}
          </div>
          <section className={styles.example}>
            <h2 className={styles.exampleTitle}>
              <Icon name="BulbBulk" size={16} />
              Example: {lesson.example.title}
            </h2>
            <ol>
              {lesson.example.lines.map((line) => (
                <li key={line}>{line}</li>
              ))}
            </ol>
          </section>
          <section className={styles.body}>
            <h2 className={styles.sectionTitle}>What if…</h2>
            <dl className={styles.cases}>
              {lesson.cases.map((item) => (
                <div key={item.when} className={styles.case}>
                  <dt>{item.when}</dt>
                  <dd>{item.then}</dd>
                </div>
              ))}
            </dl>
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
            lessonKey={lessonKey(topic.id, lesson.id)}
            next={next ? { href: `/learn/${topic.id}/${next.id}`, title: next.title } : null}
          />
        </article>
        <aside className={styles.rail}>
          <LessonSteps
            topicTitle={topic.title}
            topicHref={`/learn/${topic.id}`}
            current={lessonKey(topic.id, lesson.id)}
            lessons={topic.lessons.map((item) => ({ key: lessonKey(topic.id, item.id), href: `/learn/${topic.id}/${item.id}`, title: item.title }))}
          />
        </aside>
      </div>
    </>
  );
}
