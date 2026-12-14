import type { ReactNode } from "react";
import styles from "./PlannerSentence.module.css";

/**
 * A section's settings written as one plain sentence, such as "If I put $10,000 into SOL / USDC pools…", with each
 * choice a `LinkSelect` or `AmountSelect` inside it. */
export function PlannerSentence({ children }: { children: ReactNode }) {
  return (
    <div className={styles.sentence}>
      {children}
    </div>
  );
}
