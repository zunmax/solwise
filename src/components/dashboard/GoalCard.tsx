import Link from "next/link";
import { Icon, type IconName } from "@/components/icons/Icon";
import styles from "./GoalCard.module.css";

type Props = {
  icon: IconName;
  /** "I want to" for something to do, "I want to know" for a question. */
  kicker: string;
  title: string;
  /** What the goal means, in plain words for someone new to it. */
  explain: string;
  value: string;
  /** Short words after the number, such as "a year". */
  unit?: string;
  note: string;
  /** Colours the number red, for a loss or a negative rate. */
  negative?: boolean;
  href: string;
  action: string;
};

/** One thing a reader may want to do or know, with a plain explanation, today's number and a way into the section. */
export function GoalCard({ icon, kicker, title, explain, value, unit, note, negative = false, href, action }: Props) {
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
      <p className={negative ? `${styles.value} ${styles.negative} tabular` : `${styles.value} tabular`}>
        {value}
        {unit && <span className={styles.unit}>{unit}</span>}
      </p>
      <p className={styles.note}>{note}</p>
      <Link href={href} className={styles.action}>
        {action}
        <Icon name="ChevronRight" size={14} />
      </Link>
    </article>
  );
}
