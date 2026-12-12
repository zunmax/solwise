import Link from "next/link";
import { formatPercent, formatUsd } from "@/lib/format";
import type { ScoredOpportunity } from "@/server/earn/opportunities";
import type { Fee } from "@/server/earn/types";
import { Badge } from "./Badge";
import table from "./DataTable.module.css";
import styles from "./OpportunityTable.module.css";

const APPLIES: Record<Fee["applies"], string> = { yield: "of yield", year: "a year", swap: "per swap" };

export const describeFee = (fee: Fee) => `${fee.label} ${formatPercent(fee.percent)} ${APPLIES[fee.applies]}`;

function FeeCell({ fees }: { fees: Fee[] | null }) {
  if (fees === null) return <span className={table.muted}>Not read</span>;
  if (!fees.length) return <>None</>;
  return (
    <span className={styles.fees}>
      {fees.map((fee) => (
        <span key={fee.label}>
          {formatPercent(fee.percent)} <span className={table.muted}>{APPLIES[fee.applies]}</span>
        </span>
      ))}
    </span>
  );
}

function SafetyCell({ row }: { row: ScoredOpportunity }) {
  const { safety } = row;
  return (
    <span className={styles.safety}>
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

/** Options with one exposure, highest APY first. Each links to its detail page. Rows arrive sorted. */
export function OpportunityTable({ rows }: { rows: ScoredOpportunity[] }) {
  return (
    <div className={`${table.wrap} scroll-list`} tabIndex={0}>
      <table className={table.table}>
        <thead>
          <tr>
            <th scope="col">Option</th>
            <th scope="col">APY</th>
            <th scope="col">Safety</th>
            <th scope="col">Fees</th>
            <th scope="col">Size</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.id}>
              <td>
                <Link className={table.name} href={`/earn/${row.exposure}/${row.id}`}>
                  {row.name}
                </Link>
                <span className={table.symbol}>{row.platform}</span>
              </td>
              <td>
                <span className={styles.apy}>
                  <strong>
                    {row.apy === null ? "None" : formatPercent(row.apy)}
                    {row.apyUncertainty !== undefined && <span className={table.muted}> ±{row.apyUncertainty.toFixed(2)}</span>}
                  </strong>
                  <span className={table.muted}>{row.apyBasis}</span>
                </span>
              </td>
              <td>
                <SafetyCell row={row} />
              </td>
              <td>
                <FeeCell fees={row.fees} />
              </td>
              <td>{row.sizeUsd === null ? <span className={table.muted}>Unknown</span> : formatUsd(row.sizeUsd)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
