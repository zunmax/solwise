import type { ReactNode } from "react";
import styles from "./Badge.module.css";

export type Tone = "brand" | "good" | "warn" | "bad" | "neutral";

export function Badge({ tone, children }: { tone: Tone; children: ReactNode }) {
  return (
    <span className={`${styles.badge} ${styles[tone]} tabular`}>
      <span className={styles.text}>{children}</span>
    </span>
  );
}
