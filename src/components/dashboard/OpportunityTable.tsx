import Link from "next/link";
import { formatPercent, formatUsd } from "@/lib/format";
import { isTightExit } from "@/lib/yieldFinder";
import { rankingYield, type ScoredOpportunity } from "@/server/earn/opportunities";
import { platformOf } from "@/server/earn/platforms";
import type { Exit, Fee, Opportunity } from "@/server/earn/types";
import { Badge } from "./Badge";
import table from "./DataTable.module.css";
import styles from "./OpportunityTable.module.css";

const APPLIES: Record<Fee["applies"], string> = {
  yield: "of yield",
  year: "a year",
  deposit: "to enter",
  withdraw: "to exit",
  swap: "per swap, paid by traders",
};
const TAKEN_FROM_YIELD = new Set<Fee["applies"]>(["yield", "year"]);

export const describeFee = (fee: Fee) =>
  `${fee.label} ${formatPercent(fee.percent)} ${APPLIES[fee.applies]}${fee.note ? `, ${fee.note}` : ""}`;

/** The headline yield, what it is based on, and how much of it is paid in reward tokens. */
export function YieldCell({ row }: { row: Opportunity }) {
  const headline = rankingYield(row);
  return (
    <span className={styles.stack}>
      <strong>
        {headline === null ? "No figure" : formatPercent(headline)}
        {row.apyUncertainty !== undefined && <span className={table.muted}> ±{row.apyUncertainty.toFixed(2)}</span>}
      </strong>
      <span className={table.muted}>
        {row.apy7d !== null && row.apy !== null ? `Average over 7 days, now ${formatPercent(row.apy)}` : row.apyBasis}
      </span>
      {row.stakingApy !== undefined && <span className={table.muted}>Includes {formatPercent(row.stakingApy)} staking yield</span>}
      {row.priceMoveLoss !== undefined && (
        <span className={styles.loss}>Price moves cost about {formatPercent(row.priceMoveLoss)} a year at full range</span>
      )}
      {row.rewardsApy !== null && row.rewardsApy > 0 && (
        <span className={table.muted}>Includes {formatPercent(row.rewardsApy)} from incentives</span>
      )}
    </span>
  );
}

export function ExitCell({ exit }: { exit: Exit }) {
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
  const tight = isTightExit(exit);
  return (
    <span className={styles.stack}>
      <span className={table.cellWithBadge}>
        {exit.availableUsd === null ? <span className={table.muted}>Through its markets</span> : formatUsd(exit.availableUsd)}
        {tight && <Badge tone="warn">Tight</Badge>}
      </span>
      {exit.availableUsd !== null && <span className={table.muted}>can leave now</span>}
      {exit.utilization !== null && <span className={table.muted}>{formatPercent(exit.utilization)} lent out</span>}
      {exit.queuedUsd !== null && exit.queuedUsd > 0 && <span className={table.muted}>{formatUsd(exit.queuedUsd)} waiting to withdraw</span>}
    </span>
  );
}

function FeeCell({ fees }: { fees: Fee[] | null }) {
  if (fees === null) return <span className={table.muted}>Not read</span>;
  if (!fees.length) return <>No fees</>;
  return (
    <span className={styles.stack}>
      {fees.map((fee) => (
        <span key={fee.label}>
          {formatPercent(fee.percent)}{" "}
          <span className={table.muted}>{TAKEN_FROM_YIELD.has(fee.applies) || fee.applies === "swap" ? APPLIES[fee.applies] : fee.label}</span>
        </span>
      ))}
      {fees.some((fee) => TAKEN_FROM_YIELD.has(fee.applies)) && (
        <span className={table.muted}>
          {fees.every((fee) => TAKEN_FROM_YIELD.has(fee.applies) || fee.applies === "swap") ? "Already taken from the yield" : "Ongoing ones already taken from the yield"}
        </span>
      )}
    </span>
  );
}

function SafetyCell({ row }: { row: ScoredOpportunity }) {
  const { safety } = row;
  return (
    <span className={styles.stack}>
      <span className={table.cellWithBadge}>
        {safety.score !== null && <strong>{safety.score}%</strong>}
        <Badge tone={safety.band.tone}>{safety.band.label}</Badge>
      </span>
      {safety.cap && <span className={styles.cap}>{safety.cap}</span>}
      {row.scoredBy && <span className={table.muted}>By {row.scoredBy}</span>}
      {row.marketExposed && <span className={table.muted}>Price moves not scored</span>}
    </span>
  );
}

/** What CoinGecko says about a platform: its total value locked, and how long its own token has traded. */
export type PlatformFacts = { tvlUsd: number | null; tokenAgeDays: number | null };

type Props = {
  rows: ScoredOpportunity[];
  /** By the CoinGecko id of the platform's token. */
  platforms: Record<string, PlatformFacts>;
};

const DAYS_PER_YEAR = 365;

/** "Jupiter $1.75B TVL, token listed 2.1 years", naming the platform so its TVL is not read as the option's size. */
function platformLine(platform: string, platforms: Record<string, PlatformFacts>): string | null {
  const entry = platformOf(platform);
  const facts = entry ? platforms[entry.coinId] : undefined;
  if (!entry || !facts) return null;
  const parts = [
    facts.tvlUsd === null ? null : `${entry.name} ${formatUsd(facts.tvlUsd)} TVL`,
    facts.tokenAgeDays === null ? null : `token listed ${(facts.tokenAgeDays / DAYS_PER_YEAR).toFixed(1)} years`,
  ].filter(Boolean);
  return parts.length ? parts.join(", ") : null;
}

/** Options with one exposure, highest yield first. Each links to its detail page. Rows arrive sorted. */
export function OpportunityTable({ rows, platforms }: Props) {
  return (
    <div className={`${table.wrap} scroll-list`} tabIndex={0}>
      <table className={table.table}>
        <thead>
          <tr>
            <th scope="col">Option</th>
            <th scope="col">Yield</th>
            <th scope="col">Safety</th>
            <th scope="col">Exit</th>
            <th scope="col">Fees</th>
            <th scope="col">Size</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => {
            const facts = platformLine(row.platform, platforms);
            return (
              <tr key={row.id}>
                <td>
                  <Link className={table.name} href={`/earn/${row.exposure}/${row.id}`}>
                    {row.name}
                  </Link>
                  <span className={table.symbol}>
                    {row.platform}
                    {row.isolatedMarket && " (isolated)"}
                  </span>
                  {facts && <span className={table.symbol}>{facts}</span>}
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
