import { Elapsed } from "./Elapsed";
import { Spinner } from "./Spinner";
import styles from "./Stages.module.css";

/** The step bar's look while a page is still preparing its steps, so the page shows it is working from the first moment. */
export function LoadingBar({ label }: { label: string }) {
  return (
    <div className={styles.bar}>
      <ol className={styles.steps} aria-label="Loading steps">
        <li className={`${styles.step} ${styles.current}`}>
          <span className={styles.marker}>
            <Spinner size={14} />
          </span>
          {label}
        </li>
      </ol>
      <p className={`${styles.now} tabular`} aria-live="polite">
        Loading {label.toLowerCase()}
        <Elapsed />
      </p>
    </div>
  );
}
