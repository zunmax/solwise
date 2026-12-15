import { formatAmount, formatPercent } from "@/lib/format";
import type { SwapWindow } from "@/server/coingecko/tokenActivity";
import styles from "./SwapFlow.module.css";

/** One row per window: a bar split between buys and sells, with each count and its share beneath. */
export function SwapFlow({ windows }: { windows: SwapWindow[] }) {
  return (
    <ul className={styles.list}>
      {windows.map(({ hours, buys, sells }) => {
        const total = buys + sells;
        const buyShare = total ? (buys / total) * 100 : 0;
        return (
          <li key={hours} className={styles.window}>
            <div className={styles.head}>
              <span className={styles.label}>Last {hours} hours</span>
              <span className={`${styles.total} tabular`}>{total ? `${formatAmount(total)} ${total === 1 ? "swap" : "swaps"}` : "No swaps"}</span>
            </div>
            <div className={styles.bar} role="img" aria-label={`${formatAmount(buys)} buys and ${formatAmount(sells)} sells`}>
              {buys > 0 && <span className={styles.buys} style={{ flexGrow: buys }} />}
              {sells > 0 && <span className={styles.sells} style={{ flexGrow: sells }} />}
            </div>
            <div className={`${styles.legend} tabular`} aria-hidden="true">
              <span className={styles.buyText}>
                {formatAmount(buys)} buys{total > 0 && ` · ${formatPercent(buyShare)}`}
              </span>
              <span className={styles.sellText}>
                {formatAmount(sells)} sells{total > 0 && ` · ${formatPercent(100 - buyShare)}`}
              </span>
            </div>
          </li>
        );
      })}
    </ul>
  );
}
