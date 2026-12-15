import { formatAmount, formatDate, formatUsd, shortAddress } from "@/lib/format";
import type { CoinEvent } from "@/server/coingecko/insights";
import type { NewsItem, Sector } from "@/server/coingecko/market";
import type { LargeTrade } from "@/server/coingecko/tokenActivity";
import { Badge } from "./Badge";
import { DeltaChip } from "./DeltaChip";
import { EmptyState } from "./EmptyState";
import styles from "./MarketLists.module.css";

export function SectorList({ sectors, empty }: { sectors: Sector[]; empty: string }) {
  if (!sectors.length) return <EmptyState icon="LayoutGridBulk">{empty}</EmptyState>;
  return (
    <ol className={styles.list}>
      {sectors.map((sector) => (
        <li key={sector.id} className={styles.row}>
          <span className={styles.main}>
            <span className={styles.title}>{sector.name}</span>
            <span className={`${styles.meta} tabular`}>{formatUsd(sector.marketCapUsd)} market cap</span>
          </span>
          <DeltaChip value={sector.change24h} />
        </li>
      ))}
    </ol>
  );
}

const postedFormat = new Intl.DateTimeFormat("en-US", {
  month: "short",
  day: "numeric",
  hour: "numeric",
  minute: "2-digit",
  timeZone: "UTC",
  timeZoneName: "short",
});

/** Each headline links to its publisher, which owns the article. */
export function NewsList({ items }: { items: NewsItem[] }) {
  if (!items.length) return <EmptyState icon="NewsBulk">No news yet</EmptyState>;
  return (
    <ol className={`${styles.list} ${styles.news} scroll-list`} tabIndex={0}>
      {items.map((item) => (
        <li key={item.url} className={styles.row}>
          <a className={styles.main} href={item.url} target="_blank" rel="noopener noreferrer">
            <span className={styles.headline} title={item.title}>
              {item.title}
            </span>
            <span className={styles.meta}>
              {item.source} · {postedFormat.format(new Date(item.postedAt))}
            </span>
          </a>
        </li>
      ))}
    </ol>
  );
}

/**
 * CoinGecko's notes on a coin carry no link, so each row is its headline and date, with the full note on hover. `about`
 * names what a note concerns when the list mixes several. */
export function EventList({ events, empty }: { events: (CoinEvent & { about?: string })[]; empty: string }) {
  if (!events.length) return <EmptyState icon="NewsBulk">{empty}</EmptyState>;
  return (
    <ol className={`${styles.list} ${styles.news} scroll-list`} tabIndex={0}>
      {events.map((event) => (
        <li key={`${event.postedAt}:${event.title}`} className={styles.row} title={event.summary}>
          <span className={styles.main}>
            <span className={styles.headline}>{event.title}</span>
            <span className={styles.meta}>{event.about ? `${event.about} · ${formatDate(event.postedAt)}` : formatDate(event.postedAt)}</span>
          </span>
        </li>
      ))}
    </ol>
  );
}

type TradeListProps = { trades: LargeTrade[]; symbol: string; floorUsd: number };

/**
 * Swaps of one token worth at least `floorUsd`, newest first: what was bought or sold, when and by which wallet, and
 * its dollar value. */
export function TradeList({ trades, symbol, floorUsd }: TradeListProps) {
  const floor = formatUsd(floorUsd);
  if (!trades.length) return <EmptyState icon="ArrowsExchangeBulk">No swaps of {floor} or more in the last 7 days</EmptyState>;
  return (
    <figure className={styles.tradeBlock} aria-label={`Swaps of ${symbol} worth ${floor} or more in the last 7 days`}>
      <div className={styles.headings} aria-hidden="true">
        <span>Swaps of {floor} or more</span>
        <span>Value</span>
      </div>
      <ol className={`${styles.list} ${styles.trades} scroll-list`} tabIndex={0}>
        {trades.map((trade) => (
          <li key={trade.id} className={styles.row}>
            <span className={styles.main}>
              <span className={`${styles.title} tabular`}>
                {trade.side === "buy" ? "Bought" : "Sold"} {formatAmount(trade.amount >= 1000 ? Math.round(trade.amount) : trade.amount)} {symbol}
              </span>
              <span className={styles.meta}>
                {postedFormat.format(new Date(trade.time))} · {shortAddress(trade.wallet)}
              </span>
            </span>
            <Badge tone={trade.side === "buy" ? "good" : "bad"}>{formatUsd(trade.valueUsd)}</Badge>
          </li>
        ))}
      </ol>
    </figure>
  );
}
