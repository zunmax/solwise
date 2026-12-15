"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";
import { Icon } from "@/components/icons/Icon";
import { updatePrefs } from "./learnPrefs";
import styles from "./LessonActions.module.css";

const markDone = (key: string) =>
  updatePrefs((current) => ({ lessonsDone: current.lessonsDone.includes(key) ? current.lessonsDone : [...current.lessonsDone, key] }));

type Props = {
  lessonKey: string;
  /** The lesson's topic, which the back button returns to. */
  back: { href: string; label: string };
  next: { href: string; title: string } | null;
};

/**
 * The lesson's foot: back to its topic on the left, the next lesson on the right. Reaching the foot saves the lesson as
 * done, so progress needs no button; going on saves it too. Without a next lesson it leads back to Learn. */
export function LessonActions({ lessonKey, back, next }: Props) {
  const foot = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        markDone(lessonKey);
        observer.disconnect();
      },
      { threshold: 0.6 },
    );
    observer.observe(foot.current!);
    return () => observer.disconnect();
  }, [lessonKey]);

  return (
    <div ref={foot} className={styles.foot}>
      <Link href={back.href} className={styles.back}>
        <Icon name="ArrowLeft" size={18} />
        Back to {back.label}
      </Link>
      <Link href={next?.href ?? "/learn"} className={styles.next} onClick={() => markDone(lessonKey)}>
        <span className={styles.nextText}>
          <span className={styles.nextLabel}>{next ? "Next lesson" : "Topic finished"}</span>
          {next ? next.title : "Back to all topics"}
        </span>
        <Icon name="ArrowRight" size={18} />
      </Link>
    </div>
  );
}
