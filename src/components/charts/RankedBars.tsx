import styles from "./RankedBars.module.css";

export type RankedRow = { id: string; label: string; detail?: string; value: number; display: string };

type Props = {
  /** Read by screen readers in place of the bars. */
  description: string;
  /** Column headings, such as "Venue" and "Open interest". */
  labelHeading: string;
  valueHeading: string;
  rows: RankedRow[];
};

/** Loopo's ranked list: each row is its own bar, its pale fill as wide as its share of the largest value. */
export function RankedBars({ description, labelHeading, valueHeading, rows }: Props) {
  const sorted = [...rows].sort((a, b) => b.value - a.value);
  const largest = Math.max(...sorted.map((row) => row.value), 0);
  return (
    <figure className={styles.ranked} aria-label={description}>
      <div className={styles.headings} aria-hidden="true">
        <span>{labelHeading}</span>
        <span>{valueHeading}</span>
      </div>
      <ol className={`${styles.list} scroll-list`} tabIndex={0}>
        {sorted.map((row, index) => (
          <li key={row.id} className={styles.row}>
            <span
              className={index === 0 ? `${styles.fill} ${styles.top}` : styles.fill}
              style={{ width: `${largest > 0 ? (row.value / largest) * 100 : 0}%` }}
            />
            <span className={styles.label}>
              {row.label}
              {row.detail && <span className={styles.detail}>{row.detail}</span>}
            </span>
            <span className={`${styles.value} tabular`}>{row.display}</span>
          </li>
        ))}
      </ol>
    </figure>
  );
}
