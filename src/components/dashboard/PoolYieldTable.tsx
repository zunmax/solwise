import { formatPercent, formatUsd } from "@/lib/format";
import type { PoolYield } from "@/server/lp/poolYields";
import { Badge } from "./Badge";
import { CopyAddress } from "./CopyAddress";
import table from "./DataTable.module.css";

/** Pools ranked by the fees they paid their liquidity providers, highest first. Rows arrive sorted. */
export function PoolYieldTable({ pools }: { pools: PoolYield[] }) {
  return (
    <div className={`${table.wrap} scroll-list`} tabIndex={0}>
      <table className={table.table}>
        <thead>
          <tr>
            <th scope="col">Pool</th>
            <th scope="col">Fee APR</th>
            <th scope="col">Fee</th>
            <th scope="col">To LPs</th>
            <th scope="col">Reserve</th>
            <th scope="col">Avg daily volume</th>
            <th scope="col">Daily turnover</th>
          </tr>
        </thead>
        <tbody>
          {pools.map((pool) => (
            <tr key={pool.address}>
              <td>
                <span className={table.name}>{pool.name}</span>
                <span className={table.symbol}>
                  {pool.fee.kind}
                  <CopyAddress address={pool.address} label={`${pool.name} pool address`} />
                </span>
              </td>
              <td>
                <span className={table.cellWithBadge}>
                  {pool.fee.feeIsMinimum && <Badge tone="neutral">At least</Badge>}
                  <strong>{formatPercent(pool.feeApr)}</strong>
                </span>
              </td>
              <td>{formatPercent(pool.fee.feeRate * 100)}</td>
              <td>{formatPercent(pool.fee.lpShare * 100)}</td>
              <td>{formatUsd(pool.reserveUsd)}</td>
              <td>{formatUsd(pool.avgVolumeUsd)}</td>
              <td>{pool.turnover.toFixed(2)}×</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
