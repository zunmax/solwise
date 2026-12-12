import type { Safety } from "@/lib/safety";
import styles from "./SafetyBreakdown.module.css";

const toneOf = (score: number) => (score >= 70 ? styles.good : score >= 40 ? styles.warn : styles.bad);

/** Each part of the safety score: its weight, the CoinGecko figure behind it, its score and what it means. */
export function SafetyBreakdown({ safety }: { safety: Safety }) {
  return (
    <ul className={styles.list}>
      {safety.parts.map((part) => (
        <li key={part.key} className={styles.part}>
          <div className={styles.head}>
            <span className={styles.label}>{part.label}</span>
            <span className={styles.weight}>Weight {part.weight}</span>
            <span className={`${styles.score} tabular`}>{part.score === null ? "Left out" : `${Math.round(part.score)} / 100`}</span>
          </div>
          <div className={styles.track} aria-hidden="true">
            {part.score !== null && <span className={`${styles.fill} ${toneOf(part.score)}`} style={{ width: `${part.score}%` }} />}
          </div>
          <p className={styles.sentence}>
            <strong>{part.value}.</strong> {part.sentence}
          </p>
        </li>
      ))}
    </ul>
  );
}
