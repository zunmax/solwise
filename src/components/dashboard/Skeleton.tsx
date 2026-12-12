import styles from "./Skeleton.module.css";

/** Holds the size of the page's status strip, stat row and first panel while data loads. */
export function DashboardSkeleton({ strip = false, stats = false }: { strip?: boolean; stats?: boolean }) {
  return (
    <div className={styles.wrap} aria-busy="true" aria-label="Loading">
      {strip && <div className={styles.strip} />}
      {stats && (
        <div className={styles.stats}>
          <div className={styles.card} />
          <div className={styles.card} />
          <div className={styles.card} />
        </div>
      )}
      <div className={styles.panel} />
    </div>
  );
}
