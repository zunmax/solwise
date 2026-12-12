import Link from "next/link";
import { formatPercent, formatUsd } from "@/lib/format";
import type { CoinDetails } from "@/server/coingecko/coinDetails";
import { rankingYield, type ScoredOpportunity } from "@/server/earn/opportunities";
import { platformCoinId } from "@/server/earn/platforms";
import type { Exit, Fee, Opportunity } from "@/server/earn/types";
import { Badge } from "./Badge";
import table from "./DataTable.module.css";
import styles from "./OpportunityTable.module.css";

const APPLIES: Record<Fee["applies"], string> = { yield: "of yield", year: "a year", swap: "per swap, paid by traders" };
/** Above this share lent out, withdrawals can wait for borrowers to repay. */
const TIGHT_UTILIZATION = 95;

export const describeFee = (fee: Fee) => `${fee.label} ${formatPercent(fee.percent)} ${APPLIES[fee.applies]}`;

/** The headline yield, what it is based on, and how much of it is paid in reward tokens. */
export function YieldCell({ row }: { row: Opportunity }) {
  const headline = rankingYield(row);
  return (
    <span className={styles.stack}>
      <strong>
        {headline === null ? "None" : formatPercent(headline)}
        {row.apyUncertainty !== undefined && <span className={table.muted}> ±{row.apyUncertainty.toFixed(2)}</span>}
      </strong>
      <span className={table.muted}>
        {row.apy7d !== null && row.apy !== null ? `Average over 7 days, now ${formatPercent(row.apy)}` : row.apyBasis}
      </span>
      {row.rewardsApy !== null && row.rewardsApy > 0 && (
        <span className={table.muted}>Includes {formatPercent(row.rewardsApy)} paid in reward tokens</span>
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
  const tight = (exit.utilization !== null && exit.utilization >= TIGHT_UTILIZATION) || (exit.queuedUsd ?? 0) > 0;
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
  if (!fees.length) return <>None</>;
  return (
    <span className={styles.stack}>
      {fees.map((fee) => (
        <span key={fee.label}>
          {formatPercent(fee.percent)} <span className={table.muted}>{APPLIES[fee.applies]}</span>
        </span>
      ))}
      {fees.some((fee) => fee.applies !== "swap") && <span className={table.muted}>Already taken from the yield</span>}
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

type Props = {
  rows: ScoredOpportunity[];
  /** CoinGecko details of the platforms' own tokens, by coin id, for each platform's total value locked. */
  platforms: Record<string, CoinDetails>;
};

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
            const coinId = platformCoinId(row.platform);
            const tvl = coinId === null ? null : (platforms[coinId]?.tvlUsd ?? null);
            return (
              <tr key={row.id}>
                <td>
                  <Link className={table.name} href={`/earn/${row.exposure}/${row.id}`}>
                    {row.name}
                  </Link>
                  <span className={table.symbol}>
                    {row.platform}
                    {tvl !== null && ` · ${formatUsd(tvl)} TVL`}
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
