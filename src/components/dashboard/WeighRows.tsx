import type { Point } from "@/lib/weigh";
import { BalanceBeam } from "./BalanceBeam";
import styles from "./WeighRows.module.css";

/** Two options point by point: each row shows both figures, a beam that tips toward the side the point favours, and why. */
export function WeighRows({ leftName, rightName, points }: { leftName: string; rightName: string; points: Point[] }) {
  return (
    <div className={styles.rows}>
      <div className={styles.names} aria-hidden="true">
        <span />
        <b title={leftName}>{leftName}</b>
        <span />
        <b title={rightName}>{rightName}</b>
      </div>
      {points.map((point) => (
        <section key={point.id} className={styles.row} aria-label={point.label}>
          <h3 className={styles.label}>{point.label}</h3>
          <p className={`${styles.value} ${point.lean === -1 ? styles.favoured : ""} tabular`} title={point.left}>
            <span className={styles.side}>{leftName}: </span>
            {point.left}
          </p>
          <BalanceBeam lean={point.lean} />
          <p className={`${styles.value} ${styles.right} ${point.lean === 1 ? styles.favoured : ""} tabular`} title={point.right}>
            <span className={styles.side}>{rightName}: </span>
            {point.right}
          </p>
          <p className={styles.why}>{point.why}</p>
        </section>
      ))}
    </div>
  );
}
