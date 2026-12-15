import type { Lean } from "@/lib/weigh";
import styles from "./BalanceBeam.module.css";

/** A small balance beam that tips toward the option a point favours: that side sinks, as the heavier pan would. The
words beside it say the same thing, so the drawing is hidden from screen readers. */
export function BalanceBeam({ lean }: { lean: Lean }) {
  return (
    <svg className={styles.balance} viewBox="0 0 80 40" aria-hidden="true">
      <path className={styles.stand} d="M34 38 L40 26 L46 38 Z" />
      {/** A negative angle turns the beam anticlockwise on screen, so the left end sinks. */}
      <g className={styles.beam} style={{ transform: `rotate(${lean * 10}deg)` }}>
        <path d="M10 22 L70 22" />
        <path className={lean === -1 ? styles.heavy : styles.pan} d="M4 22 a6 4 0 0 0 12 0" />
        <path className={lean === 1 ? styles.heavy : styles.pan} d="M64 22 a6 4 0 0 0 12 0" />
      </g>
    </svg>
  );
}
