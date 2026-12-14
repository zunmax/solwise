import type { IconName } from "@/components/icons/Icon";

/** A topic as the Learn page's client components need it: names, minutes and links only, so the lessons' content stays on the server. */
export type TopicSummary = {
  id: string;
  title: string;
  blurb: string;
  icon: IconName;
  href: string;
  /** Each lesson's `key` is "topic/lesson", the key this browser saves a finished lesson under. */
  lessons: { key: string; title: string; minutes: number; href: string }[];
};

/** The first lesson, in course order, that this browser has not marked done, with its topic; null once every lesson is done. */
export function nextLesson(topics: TopicSummary[], done: Set<string>) {
  for (const topic of topics) {
    const lesson = topic.lessons.find((item) => !done.has(item.key));
    if (lesson) return { ...lesson, topic };
  }
  return null;
}
