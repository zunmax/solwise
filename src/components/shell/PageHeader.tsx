import type { ReactNode } from "react";
import { WalletSearch } from "./WalletSearch";
import styles from "./PageHeader.module.css";

/** `context` is the pill after the slash, such as the open wallet or coin. */
export function PageHeader({ title, context }: { title: string; context?: ReactNode }) {
  return (
    <header className={styles.header}>
      <div className={styles.titleRow}>
        <h1 className={styles.title}>{title}</h1>
        {context && (
          <>
            <span className={styles.slash} aria-hidden="true">
              /
            </span>
            <span className={styles.context}>{context}</span>
          </>
        )}
      </div>
      <WalletSearch />
    </header>
  );
}
