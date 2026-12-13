import styles from "./StatusMark.module.css";

export type MarkState = "wait" | "run" | "done" | "failed";

/** An 18px status ring: dashed while waiting, a turning arc while running, a drawn check when done, a cross on failure. */
export function StatusMark({ state }: { state: MarkState }) {
  return (
    <span className={`${styles.mark} ${styles[state]}`} aria-hidden="true">
      <svg width="18" height="18" viewBox="0 0 20 20">
        <circle className={styles.ring} cx="10" cy="10" r="8" fill="none" strokeWidth="2" />
        {state === "done" && <path className={styles.check} d="M6.2 10.3l2.4 2.4l5-5" fill="none" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />}
        {state === "failed" && <path className={styles.cross} d="M7.2 7.2l5.6 5.6M12.8 7.2l-5.6 5.6" strokeWidth="2" strokeLinecap="round" />}
      </svg>
    </span>
  );
}
