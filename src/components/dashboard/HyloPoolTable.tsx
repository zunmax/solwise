import type { PoolHealth } from "@/lib/hyloPool";
import { formatAmount, formatPercent, formatUsd } from "@/lib/format";
import type { HyloPool } from "@/server/hylo/state";
import { Badge } from "./Badge";
import { CopyAddress } from "./CopyAddress";
import table from "./DataTable.module.css";

export type HyloPoolRow = { pool: HyloPool; health: PoolHealth | null };

const Missing = ({ children }: { children: string }) => <span className={table.muted}>{children}</span>;

/** One row per collateral pool: how well its hyUSD is backed and how far the collateral can fall. */
export function HyloPoolTable({ rows }: { rows: HyloPoolRow[] }) {
  return (
    <div className={`${table.wrap} scroll-list`} tabIndex={0}>
      <table className={table.table}>
        <thead>
          <tr>
            <th scope="col">Collateral</th>
            <th scope="col">Collateral value</th>
            <th scope="col">hyUSD issued</th>
            <th scope="col">Collateral ratio</th>
            <th scope="col">Drop to selling</th>
            <th scope="col">Drop to under-backed</th>
            <th scope="col">Drawdown</th>
          </tr>
        </thead>
        <tbody>
          {rows.map(({ pool, health }) => (
            <tr key={pool.collateralMint}>
              <td>
                <span className={table.name}>{pool.collateralSymbol}</span>
                <span className={table.symbol}>
                  {formatAmount(pool.collateralAmount)} {pool.collateralSymbol}
                  <CopyAddress address={pool.collateralMint} label={`${pool.collateralSymbol} mint address`} />
                  {pool.paused && <Badge tone="bad">Paused</Badge>}
                </span>
              </td>
              <td>{health ? formatUsd(health.tvlUsd) : <Missing>No price</Missing>}</td>
              <td>{formatUsd(pool.hyUsd)}</td>
              <td>
                {health ? (
                  <span className={table.cellWithBadge}>
                    <Badge tone={health.zone.tone}>{health.zone.label}</Badge>
                    <strong>{formatPercent(health.collateralRatio * 100)}</strong>
                  </span>
                ) : (
                  <Missing>Unknown</Missing>
                )}
              </td>
              <td>{health ? formatPercent(health.dropToSell) : <Missing>Unknown</Missing>}</td>
              <td>{health ? formatPercent(health.dropToUnderBacked) : <Missing>Unknown</Missing>}</td>
              <td>{pool.drawdown > 0 ? formatUsd(pool.drawdown) : <Missing>None</Missing>}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
