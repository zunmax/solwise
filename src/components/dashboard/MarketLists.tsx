import { GridViewIcon, News01Icon } from "@hugeicons/core-free-icons";
import { formatPercent, formatUsd } from "@/lib/format";
import type { NewsItem, Sector } from "@/server/coingecko/market";
import { Badge, changeTone } from "./Badge";
import { EmptyState } from "./EmptyState";
import styles from "./MarketLists.module.css";

export function SectorList({ sectors }: { sectors: Sector[] }) {
  if (!sectors.length) return <EmptyState icon={GridViewIcon}>No sectors to show right now</EmptyState>;
  return (
    <ol className={styles.list}>
      {sectors.map((sector) => (
        <li key={sector.id} className={styles.row}>
          <span className={styles.main}>
            <span className={styles.title}>{sector.name}</span>
            <span className={`${styles.meta} tabular`}>{formatUsd(sector.marketCapUsd)} market cap</span>
          </span>
          <Badge tone={changeTone(sector.change24h)}>{formatPercent(sector.change24h, true)}</Badge>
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
  if (!items.length) return <EmptyState icon={News01Icon}>No news yet</EmptyState>;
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
