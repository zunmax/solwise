import { Term } from "@/components/learn/Term";
import type { PoolOutcome } from "@/lib/lpPlan";
import { formatPercent, formatUsd } from "@/lib/format";
import { Badge } from "./Badge";
import { CopyAddress } from "./CopyAddress";
import table from "./DataTable.module.css";

export type LpRow = PoolOutcome & {
  address: string;
  name: string;
  kind: string;
  feeRate: number | null;
  lpShare: number | null;
  reserveUsd: number;
  windowDays: number;
};

function SignedUsd({ value }: { value: number | null }) {
  if (value === null) return <span className={table.muted}>Unknown</span>;
  return <span className={value >= 0 ? table.up : table.down}>{(value >= 0 ? "+" : "") + formatUsd(value)}</span>;
}

/** One row per pool of the pair, with the estimate for the chosen deposit and range. */
export function LpTable({ rows }: { rows: LpRow[] }) {
  return (
    <div className={`${table.wrap} scroll-list`} tabIndex={0}>
      <table className={table.table}>
        <thead>
          <tr>
            <th scope="col">Pool</th>
            <th scope="col">
              <Term id="swapFee">Fee</Term>
            </th>
            <th scope="col">
              <Term id="toLps">To LPs</Term>
            </th>
            <th scope="col">
              <Term id="reserve">Reserve</Term>
            </th>
            <th scope="col">Avg daily volume</th>
            <th scope="col">
              <Term id="inRange">In range</Term>
            </th>
            <th scope="col">
              <Term id="feesEarned">Fees earned</Term>
            </th>
            <th scope="col">
              <Term id="impermanentLoss">Impermanent loss</Term>
            </th>
            <th scope="col">
              <Term id="net">Net</Term>
            </th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.address}>
              <td>
                <span className={table.name}>{row.name}</span>
                <span className={table.symbol}>
                  {row.kind}
                  <CopyAddress address={row.address} label={`${row.kind} pool address`} />
                </span>
              </td>
              <td>{row.feeRate === null ? <span className={table.muted}>Unknown</span> : formatPercent(row.feeRate * 100)}</td>
              <td>{row.lpShare === null ? <span className={table.muted}>Unknown</span> : formatPercent(row.lpShare * 100)}</td>
              <td>{formatUsd(row.reserveUsd)}</td>
              <td>{formatUsd(row.avgDailyVolumeUsd)}</td>
              <td>
                {row.daysInRange === null ? (
                  <Badge tone="neutral">Full range</Badge>
                ) : (
                  <Badge tone={row.daysInRange === row.windowDays ? "good" : row.daysInRange > row.windowDays / 2 ? "warn" : "bad"}>
                    {row.daysInRange} of {row.windowDays} days
                  </Badge>
                )}
              </td>
              <td>
                <SignedUsd value={row.feesUsd} />
              </td>
              <td>
                <SignedUsd value={row.impermanentLossUsd} />
              </td>
              <td>
                <strong>
                  <SignedUsd value={row.netUsd} />
                </strong>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
