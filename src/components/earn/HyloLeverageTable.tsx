import { Change } from "@/components/dashboard/Change";
import { CopyAddress } from "@/components/dashboard/CopyAddress";
import table from "@/components/dashboard/DataTable.module.css";
import { Missing } from "@/components/dashboard/Missing";
import { formatAmount, formatPrice } from "@/lib/format";
import type { HyloPoolRow } from "./HyloPoolTable";

/** One row per leveraged token: its leverage, the collateral behind each token, and what the market pays for it. */
export function HyloLeverageTable({ rows }: { rows: HyloPoolRow[] }) {
  return (
    <div className={`${table.wrap} scroll-list`} tabIndex={0}>
      <table className={table.table}>
        <thead>
          <tr>
            <th scope="col">Token</th>
            <th scope="col">Leverage</th>
            <th scope="col">Backing per token</th>
            <th scope="col">Market price</th>
            <th scope="col">Market vs backing</th>
            <th scope="col">Supply</th>
          </tr>
        </thead>
        <tbody>
          {rows.map(({ pool, health }) => {
            const backing = health && health.xNavUsd > 0 ? health.xNavUsd : null;
            return (
              <tr key={pool.xMint}>
                <td>
                  <span className={table.name}>{pool.xSymbol}</span>
                  <span className={table.symbol}>
                    {pool.collateralSymbol} pool
                    <CopyAddress address={pool.xMint} label={`${pool.xSymbol} mint address`} />
                  </span>
                </td>
                <td>{health?.leverage ? `${health.leverage.toFixed(2)}×` : <Missing>None left</Missing>}</td>
                <td>{backing === null ? <Missing>Nothing</Missing> : formatPrice(backing)}</td>
                <td>{pool.xPriceUsd === null ? <Missing>No price</Missing> : formatPrice(pool.xPriceUsd)}</td>
                <td>
                  {backing === null || pool.xPriceUsd === null ? (
                    <Missing>Unknown</Missing>
                  ) : (
                    <Change value={(pool.xPriceUsd / backing - 1) * 100} />
                  )}
                </td>
                <td>{formatAmount(pool.xSupply)}</td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
