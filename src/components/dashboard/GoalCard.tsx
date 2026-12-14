import Link from "next/link";
import type { ReactNode } from "react";
import { Icon, type IconName } from "@/components/icons/Icon";
import styles from "./GoalCard.module.css";

type Props = {
  icon: IconName;
  /** "I want to" for something to do, "I want to know" for a question. */
  kicker: string;
  title: string;
  /** What the goal means, in plain words for someone new to it. */
  explain: string;
  href: string;
  action: string;
  /**
   * Today's figure as a `GoalFigure`, in a fixed-height slot. Left out, the card is the shape its loader takes, the same
   * size as the card with its figure. */
  children?: ReactNode;
};

/** One thing a reader may want to do or know, with a plain explanation, today's number and a way into the section. */
export function GoalCard({ icon, kicker, title, explain, href, action, children }: Props) {
  return (
    <article className={styles.card}>
      <header className={styles.head}>
        <span className={styles.kicker}>{kicker}</span>
        <span className={styles.icon}>
          <Icon name={icon} size={18} />
        </span>
      </header>
      <h2 className={styles.title}>{title}</h2>
      <p className={styles.explain}>{explain}</p>
      <div className={styles.figure}>{children}</div>
      <Link href={href} className={styles.action}>
        {action}
        <Icon name="ChevronRight" size={14} />
      </Link>
    </article>
  );
}

/** The goal's figure: the number, the words after it, and a note of two lines at most. */
export function GoalFigure({ value, unit, note, negative = false }: { value: string; unit?: string; note: string; negative?: boolean }) {
  return (
    <div className={styles.figureBody}>
      <p className={negative ? `${styles.value} ${styles.negative} tabular` : `${styles.value} tabular`}>
        {value}
        {unit && <span className={styles.unit}>{unit}</span>}
      </p>
      <p className={styles.note}>{note}</p>
    </div>
  );
}
