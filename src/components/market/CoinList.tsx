import Link from "next/link";
import { Badge } from "@/components/dashboard/Badge";
import { DeltaChip } from "@/components/dashboard/DeltaChip";
import { EmptyState } from "@/components/dashboard/EmptyState";
import { TokenLogo } from "@/components/dashboard/TokenLogo";
import { formatPrice } from "@/lib/format";
import styles from "./CoinList.module.css";

/** `imageUrl` null shows a plain mark with the symbol's first letter; `priceUsd` null shows "No price"; `href` makes the row a link. */
export type CoinRow = {
  id: string;
  symbol: string;
  name: string;
  imageUrl: string | null;
  priceUsd: number | null;
  change24h: number | null;
  note?: string;
  href?: string;
};

/** A short ranked list of coins with price and 24h change. Scrolls inside its card past eight rows. */
export function CoinList({ coins }: { coins: CoinRow[] }) {
  if (!coins.length) return <EmptyState icon="CurrencyDollarBulk">No coins to show right now</EmptyState>;
  return (
    <ol className={`${styles.list} scroll-list`} tabIndex={0}>
      {coins.map((coin, index) => {
        const cells = (
          <>
            <span className={`${styles.rank} tabular`}>{index + 1}</span>
            <TokenLogo src={coin.imageUrl} symbol={coin.symbol} size={32} letters={1} className={styles.logo} markClassName={`${styles.logo} ${styles.mark}`} />
            <span className={styles.names}>
              <span className={styles.symbol}>{coin.symbol}</span>
              <span className={styles.name}>{coin.note ?? coin.name}</span>
            </span>
            <span className={`${styles.price} tabular`}>{coin.priceUsd === null ? "No price" : formatPrice(coin.priceUsd)}</span>
            {coin.change24h === null ? <Badge tone="neutral">None</Badge> : <DeltaChip value={coin.change24h} />}
          </>
        );
        return (
          <li key={coin.id}>
            {coin.href ? (
              <Link href={coin.href} className={`${styles.row} ${styles.link}`}>
                {cells}
              </Link>
            ) : (
              <span className={styles.row}>{cells}</span>
            )}
          </li>
        );
      })}
    </ol>
  );
}
