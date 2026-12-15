import type { Tone } from "@/lib/tone";
import { Badge } from "./Badge";
import styles from "./ActivityList.module.css";

export type ActivityRow = { id: string; title: string; meta: string; badge?: { label: string; tone: Tone } };

/** Things that happened, one 64px row each: what happened, then when and with whom, and an optional figure on the right. */
export function ActivityList({ rows }: { rows: ActivityRow[] }) {
  return (
    <ol className={`${styles.list} scroll-list`} tabIndex={0}>
      {rows.map((row) => (
        <li key={row.id} className={styles.row}>
          <span className={styles.main}>
            <span className={`${styles.title} tabular`}>{row.title}</span>
            <span className={styles.meta}>{row.meta}</span>
          </span>
          {row.badge && <Badge tone={row.badge.tone}>{row.badge.label}</Badge>}
        </li>
      ))}
    </ol>
  );
}
