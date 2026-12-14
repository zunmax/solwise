import type { Safety } from "@/lib/safety";
import { ScoreFill } from "./ScoreFill";
import styles from "./SafetyBreakdown.module.css";

const colorOf = (score: number) => (score >= 70 ? "--good-fill" : score >= 40 ? "--warn-fill" : "--bad-fill");

/** Each part of the safety score: a square filled to its score, its weight, the CoinGecko figure behind it and what it means. */
export function SafetyBreakdown({ safety }: { safety: Safety }) {
  return (
    <ul className={styles.list}>
      {safety.parts.map((part) => {
        const score = part.score === null ? null : Math.round(part.score);
        return (
          <li key={part.key} className={styles.part}>
            <span className={styles.square} role="img" aria-label={score === null ? "Left out of the score" : `Scores ${score} out of 100`}>
              {score !== null && <ScoreFill score={score} color={colorOf(score)} />}
              <b className={`${styles.number} ${score === null ? styles.leftOut : ""} tabular`}>{score ?? "Left out"}</b>
            </span>
            <div className={styles.body}>
              <div className={styles.head}>
                <span className={styles.label}>{part.label}</span>
                <span className={`${styles.weight} tabular`}>Weight {part.weight}</span>
              </div>
              <p className={styles.sentence}>
                <strong>{part.value}.</strong> {part.sentence}
              </p>
            </div>
          </li>
        );
      })}
    </ul>
  );
}
