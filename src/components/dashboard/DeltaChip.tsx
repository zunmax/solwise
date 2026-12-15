import { changeDirection, formatPercent } from "@/lib/format";
import styles from "./DeltaChip.module.css";

const DIRECTION_WORD = { up: "Up", down: "Down", flat: "Unchanged" } as const;

/** A percent change as a soft pill with a triangle: green up, red down, grey when it prints as 0.00%. */
export function DeltaChip({ value }: { value: number }) {
  const direction = changeDirection(value);
  return (
    <span className={`${styles.chip} ${styles[direction]} tabular`}>
      {direction !== "flat" && (
        <svg className={styles.triangle} width="8" height="8" viewBox="0 0 8 8" aria-hidden="true">
          <path d="M4 1.2 L7.2 6.4 H0.8 Z" fill="currentColor" />
        </svg>
      )}
      {/** The triangle alone carries the direction on screen, so screen readers get it as a word. */}
      <span className="sr-only">{DIRECTION_WORD[direction]} </span>
      {formatPercent(Math.abs(value))}
    </span>
  );
}
