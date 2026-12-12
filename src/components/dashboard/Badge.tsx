import type { ReactNode } from "react";
import { changeDirection } from "@/lib/format";
import styles from "./Badge.module.css";

export type Tone = "brand" | "good" | "warn" | "bad" | "neutral";

const DIRECTION_TONE = { up: "good", down: "bad", flat: "neutral" } as const;

/** Badge tone for a percent change: a change that prints as 0.00% is neutral, not red or green. */
export const changeTone = (percent: number): Tone => DIRECTION_TONE[changeDirection(percent)];

export function Badge({ tone, children }: { tone: Tone; children: ReactNode }) {
  return (
    <span className={`${styles.badge} ${styles[tone]} tabular`}>
      <span className={styles.text}>{children}</span>
    </span>
  );
}
