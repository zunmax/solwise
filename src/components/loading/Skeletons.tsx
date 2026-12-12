import styles from "./Skeletons.module.css";

/** Placeholder with the height of the content it stands for, so nothing jumps when data arrives. */
export function BlockSkeleton({ height }: { height: number }) {
  return <div className={`${styles.block} ${styles.sweep}`} style={{ height }} aria-hidden="true" />;
}

/** Three stat cards in outline: icon, title and two figures, so the row reads as cards on their way. */
export function StatsSkeleton() {
  return (
    <div className={styles.stats} aria-hidden="true">
      {[0, 1, 2].map((card) => (
        <div key={card} className={`${styles.card} ${styles.sweep}`}>
          <div className={styles.head}>
            <span className={styles.icon} />
            <span className={styles.lines}>
              <span className={styles.line} style={{ width: "55%" }} />
              <span className={styles.line} style={{ width: "35%" }} />
            </span>
          </div>
          <div className={styles.figures}>
            <span className={styles.figure} />
            <span className={styles.figure} />
          </div>
        </div>
      ))}
    </div>
  );
}
