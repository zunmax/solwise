import Link from "next/link";
import { Badge } from "@/components/dashboard/Badge";
import table from "@/components/dashboard/DataTable.module.css";
import { Term } from "@/components/learn/Term";
import { formatPercent, formatUsd } from "@/lib/format";
import { DAYS_PER_YEAR } from "@/lib/units";
import { isTightExit, rankingYield } from "@/lib/yieldFinder";
import type { ScoredOpportunity } from "@/server/earn/opportunities";
import { platformOf } from "@/server/earn/platforms";
import type { Exit, Fee, Opportunity } from "@/server/earn/types";
import styles from "./OpportunityTable.module.css";

const APPLIES: Record<Fee["applies"], string> = {
  yield: "of yield",
  year: "a year",
  deposit: "to enter",
  withdraw: "to exit",
  swap: "per swap, paid by traders",
};

export const describeFee = (fee: Fee) =>
  `${fee.label} ${formatPercent(fee.percent)} ${APPLIES[fee.applies]}${fee.note ? `, ${fee.note}` : ""}`;

/** The headline yield and what is in it on the first line; what it is based on, or what price moves cost, on the second. */
function YieldCell({ row }: { row: Opportunity }) {
  const headline = rankingYield(row);
  const part =
    row.stakingApy !== undefined
      ? `incl. ${formatPercent(row.stakingApy)} staking`
      : row.rewardsApy !== null && row.rewardsApy > 0
        ? `incl. ${formatPercent(row.rewardsApy)} incentives`
        : null;
  return (
    <span className={styles.stack}>
      <span>
        <strong>{headline === null ? "No figure" : formatPercent(headline)}</strong>
        {row.apyUncertainty !== undefined && <span className={table.muted}> ±{row.apyUncertainty.toFixed(2)}</span>}
        {part && <span className={table.muted}> {part}</span>}
      </span>
      {row.priceMoveLoss !== undefined ? (
        <span className={styles.loss}>Price moves −{formatPercent(row.priceMoveLoss)} a year</span>
      ) : (
        <span className={table.muted}>{row.apy7d !== null && row.apy !== null ? `7-day average, now ${formatPercent(row.apy)}` : row.apyBasis}</span>
      )}
    </span>
  );
}

function ExitCell({ exit }: { exit: Exit }) {
  if (exit.kind === "pool") {
    return (
      <span className={styles.stack}>
        Any time
        <span className={table.muted}>Remove liquidity</span>
      </span>
    );
  }
  if (exit.kind === "sell") {
    return exit.liquidityUsd === null ? (
      <span className={table.muted}>No pool to sell into</span>
    ) : (
      <span className={styles.stack}>
        {formatUsd(exit.liquidityUsd)}
        <span className={table.muted}>to sell into</span>
      </span>
    );
  }
  const queued = exit.queuedUsd !== null && exit.queuedUsd > 0 ? `${formatUsd(exit.queuedUsd)} queued` : null;
  return (
    <span className={styles.stack}>
      <span className={table.cellWithBadge}>
        {isTightExit(exit) && <Badge tone="warn">Tight</Badge>}
        {exit.availableUsd !== null ? (
          formatUsd(exit.availableUsd)
        ) : (
          /** A vault reports no utilization, as it withdraws through the markets it lends into; a market without a price is unknown. */
          <span className={table.muted}>{exit.utilization === null ? "Via its markets" : "Unknown"}</span>
        )}
      </span>
      <span className={table.muted}>
        {queued ??
          (exit.utilization !== null
            ? `${exit.availableUsd !== null ? "free, " : ""}${formatPercent(exit.utilization)} lent out`
            : exit.availableUsd !== null
              ? "free to withdraw"
              : "no queue")}
      </span>
    </span>
  );
}

const ONGOING = new Set<Fee["applies"]>(["yield", "year", "swap"]);
const SHORT: Record<Fee["applies"], string> = { yield: "of yield", year: "a year", swap: "swap fee", deposit: "in", withdraw: "out" };

/** Lowest to highest of the given fees, such as "0.10%" or "0.10–0.38%". */
function range(fees: Fee[]): string {
  const percents = fees.map((fee) => fee.percent);
  const low = Math.min(...percents);
  const high = Math.max(...percents);
  return low === high ? formatPercent(low) : `${formatPercent(low)}–${formatPercent(high)}`;
}

/** Ongoing fees on the first line; entry and exit fees, or that the ongoing ones are already in the yield, on the second. */
function FeeCell({ fees }: { fees: Fee[] | null }) {
  if (fees === null) return <span className={table.muted}>Not read</span>;
  if (!fees.length) return <>No fees</>;
  const ongoing = fees.filter((fee) => ONGOING.has(fee.applies));
  const entry = fees.filter((fee) => fee.applies === "deposit");
  const exit = fees.filter((fee) => fee.applies === "withdraw");
  const moves = [entry.length ? `in ${range(entry)}` : null, exit.length ? `out ${range(exit)}` : null].filter(Boolean).join(", ");
  const first = ongoing.length ? ongoing.map((fee) => `${formatPercent(fee.percent)} ${SHORT[fee.applies]}`).join(", ") : moves;
  const second = ongoing.length ? moves || (ongoing.some((fee) => fee.applies !== "swap") ? "already in the yield" : null) : null;
  return (
    <span className={styles.stack} title={fees.map(describeFee).join("\n")}>
      {first}
      {second && <span className={table.muted}>{second}</span>}
    </span>
  );
}

/** Score and band on the first line; the one note that matters most on the second: a cap, unscored price moves, or which token it rates. */
function SafetyCell({ row }: { row: ScoredOpportunity }) {
  const { safety } = row;
  const note = safety.cap ?? (row.marketExposed ? "Price moves not scored" : row.scoredBy ? `By ${row.scoredBy}` : null);
  return (
    <span className={styles.stack}>
      <span className={table.cellWithBadge}>
        {safety.score !== null && <strong>{safety.score}%</strong>}
        <Badge tone={safety.band.tone}>{safety.band.label}</Badge>
      </span>
      {note && (
        <span className={safety.cap ? styles.cap : table.muted} title={safety.cap ?? undefined}>
          {note}
        </span>
      )}
    </span>
  );
}

/** What CoinGecko says about a platform: its total value locked, and how long its own token has traded. */
type PlatformFacts = { tvlUsd: number | null; tokenAgeDays: number | null };

type Props = {
  rows: ScoredOpportunity[];
  /** By the CoinGecko id of the platform's token. */
  platforms: Record<string, PlatformFacts>;
};

/** "$962M TVL, token 2.6 yrs": the platform's TVL and how long its token has traded, so its TVL is not read as the option's size. */
function platformFacts(platform: string, platforms: Record<string, PlatformFacts>): string | null {
  const entry = platformOf(platform);
  const facts = entry ? platforms[entry.coinId] : undefined;
  if (!entry || !facts) return null;
  const parts = [
    facts.tvlUsd === null ? null : `${formatUsd(facts.tvlUsd)} TVL`,
    facts.tokenAgeDays === null ? null : `token ${(facts.tokenAgeDays / DAYS_PER_YEAR).toFixed(1)} yrs`,
  ].filter(Boolean);
  return parts.length ? parts.join(", ") : null;
}

/** Options with one exposure, highest yield first. Each links to its detail page. Rows arrive sorted, and every cell keeps to two lines. */
export function OpportunityTable({ rows, platforms }: Props) {
  return (
    <div className={`${table.wrap} scroll-list`} tabIndex={0}>
      <table className={table.table}>
        <thead>
          <tr>
            <th scope="col">Option</th>
            <th scope="col">
              <Term id="yield">Yield</Term>
            </th>
            <th scope="col">
              <Term id="safety">Safety</Term>
            </th>
            <th scope="col">
              <Term id="exit">Exit</Term>
            </th>
            <th scope="col">
              <Term id="fees">Fees</Term>
            </th>
            <th scope="col">
              <Term id="size">Size</Term>
            </th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => {
            const facts = platformFacts(row.platform, platforms);
            const platform = `${row.platform}${row.isolatedMarket ? " (isolated)" : ""}`;
            return (
              <tr key={row.id}>
                <td>
                  <Link className={table.name} href={`/earn/${row.exposure}/${row.id}`} title={row.name}>
                    {row.name}
                  </Link>
                  <span className={`${table.symbol} ${styles.platform}`} title={facts ? `${platform} · ${facts}` : platform}>
                    {platform}
                    {facts && ` · ${facts}`}
                  </span>
                </td>
                <td>
                  <YieldCell row={row} />
                </td>
                <td>
                  <SafetyCell row={row} />
                </td>
                <td>
                  <ExitCell exit={row.exit} />
                </td>
                <td>
                  <FeeCell fees={row.fees} />
                </td>
                <td>{row.sizeUsd === null ? <span className={table.muted}>Unknown</span> : formatUsd(row.sizeUsd)}</td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
