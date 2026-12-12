import styles from "./Spinner.module.css";

/** A turning ring that shows work is still going on. Decorative: the text beside it says what is loading. */
export function Spinner({ size = 16 }: { size?: number }) {
  return <span className={styles.spinner} style={{ width: size, height: size }} aria-hidden="true" />;
}
