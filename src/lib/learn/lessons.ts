import { BORROW } from "./topics/borrow";
import { EARN } from "./topics/earn";
import { MARKET } from "./topics/market";
import { POOLS } from "./topics/pools";
import { STABLECOINS } from "./topics/stablecoins";
import { TRADE } from "./topics/trade";
import { WALLET } from "./topics/wallet";
import type { Topic } from "./types";

export const TOPICS: Topic[] = [EARN, POOLS, TRADE, BORROW, STABLECOINS, MARKET, WALLET];

export const lessonKey = (topicId: string, lessonId: string) => `${topicId}/${lessonId}`;

export const findTopic = (topicId: string) => TOPICS.find((topic) => topic.id === topicId);

export function findLesson(topicId: string, lessonId: string) {
  const topic = findTopic(topicId);
  const index = topic ? topic.lessons.findIndex((lesson) => lesson.id === lessonId) : -1;
  return topic && index >= 0 ? { topic, lesson: topic.lessons[index], index } : null;
}

export const LESSON_COUNT = TOPICS.reduce((sum, topic) => sum + topic.lessons.length, 0);
export const LEARN_MINUTES = TOPICS.reduce((sum, topic) => sum + topic.lessons.reduce((total, lesson) => total + lesson.minutes, 0), 0);
