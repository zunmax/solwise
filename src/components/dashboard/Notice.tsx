import { Alert02Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import type { ReactNode } from "react";
import styles from "./Notice.module.css";

/** A warning across the page, for a state the reader must know before reading the numbers below it. */
export function Notice({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className={styles.notice} role="status">
      <span className={styles.icon}>
        <HugeiconsIcon icon={Alert02Icon} size={22} strokeWidth={1.8} />
      </span>
      <div>
        <h2 className={styles.title}>{title}</h2>
        <p className={styles.text}>{children}</p>
      </div>
    </section>
  );
}
