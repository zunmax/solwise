import styles from "./Skeletons.module.css";

/** Placeholder with the height of the content it stands for, so nothing jumps when data arrives. */
export function BlockSkeleton({ height }: { height: number }) {
  return <div className={styles.block} style={{ height }} aria-hidden="true" />;
}

export function StatsSkeleton() {
  return (
    <div className={styles.stats} aria-hidden="true">
      <div className={styles.card} />
      <div className={styles.card} />
      <div className={styles.card} />
    </div>
  );
}
