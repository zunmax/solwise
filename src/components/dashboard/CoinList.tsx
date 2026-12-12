import { Coins01Icon } from "@hugeicons/core-free-icons";
import Image from "next/image";
import { formatPercent, formatPrice } from "@/lib/format";
import { Badge, changeTone } from "./Badge";
import styles from "./CoinList.module.css";
import { EmptyState } from "./EmptyState";

export type CoinRow = { id: string; symbol: string; name: string; imageUrl: string; priceUsd: number; change24h: number | null; note?: string };

/** A short ranked list of coins with price and 24h change. Scrolls inside its card past eight rows. */
export function CoinList({ coins }: { coins: CoinRow[] }) {
  if (!coins.length) return <EmptyState icon={Coins01Icon}>No coins to show right now</EmptyState>;
  return (
    <ol className={`${styles.list} scroll-list`} tabIndex={0}>
      {coins.map((coin, index) => (
        <li key={coin.id} className={styles.row}>
          <span className={`${styles.rank} tabular`}>{index + 1}</span>
          <Image className={styles.logo} src={coin.imageUrl} alt="" width={32} height={32} />
          <span className={styles.names}>
            <span className={styles.symbol}>{coin.symbol}</span>
            <span className={styles.name}>{coin.note ?? coin.name}</span>
          </span>
          <span className={`${styles.price} tabular`}>{formatPrice(coin.priceUsd)}</span>
          {coin.change24h === null ? (
            <Badge tone="neutral">None</Badge>
          ) : (
            <Badge tone={changeTone(coin.change24h)}>{formatPercent(coin.change24h, true)}</Badge>
          )}
        </li>
      ))}
    </ol>
  );
}
