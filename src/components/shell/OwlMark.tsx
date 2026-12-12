import styles from "./OwlMark.module.css";

/** Solwise's owl: ear tufts, two eyes and a check-mark beak, drawn in the text colour with brand-green pupils. */
export function OwlMark({ size }: { size: number }) {
  return (
    <svg className={styles.owl} width={size} height={size} viewBox="0 0 88 88" aria-hidden="true">
      <path d="M18 22 L24 10 L32 20 Z M70 22 L64 10 L56 20 Z" fill="currentColor" />
      <circle cx="30" cy="40" r="15" fill="none" stroke="currentColor" strokeWidth="6" />
      <circle cx="58" cy="40" r="15" fill="none" stroke="currentColor" strokeWidth="6" />
      <g className={styles.pupils}>
        <circle className={styles.pupil} cx="30" cy="40" r="6" />
        <circle className={styles.pupil} cx="58" cy="40" r="6" />
      </g>
      <path d="M37 62 L44 70 L56 56" fill="none" stroke="currentColor" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
