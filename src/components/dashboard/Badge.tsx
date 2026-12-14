import type { ReactNode } from "react";
import styles from "./Badge.module.css";

export type Tone = "brand" | "good" | "warn" | "bad" | "neutral";

export function Badge({ tone, square = false, children }: { tone: Tone; square?: boolean; children: ReactNode }) {
  return (
    <span className={`${styles.badge} ${styles[tone]} ${square ? styles.square : ""} tabular`}>
      <span className={styles.text}>{children}</span>
    </span>
  );
}
