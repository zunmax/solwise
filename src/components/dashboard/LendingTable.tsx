import { Term } from "@/components/learn/Term";
import { formatPercent, formatUsd } from "@/lib/format";
import type { AssetRates } from "@/server/lending/rates";
import { Badge } from "./Badge";
import table from "./DataTable.module.css";

const Missing = ({ children }: { children: string }) => <span className={table.muted}>{children}</span>;

const percentOrMissing = (value: number | null, missing: string) =>
  value === null ? <Missing>{missing}</Missing> : formatPercent(value);

/** One row per platform and market for one token, best supply rate first. Marks the best place to lend and to borrow. */
export function LendingTable({ rates }: { rates: AssetRates }) {
  const { reserves, bestLend, cheapestBorrow } = rates;
  return (
    <div className={`${table.wrap} scroll-list`} tabIndex={0}>
      <table className={table.table}>
        <thead>
          <tr>
            <th scope="col">Platform</th>
            <th scope="col">
              <Term id="yield">Supply APY</Term>
            </th>
            <th scope="col">Borrow APY</th>
            <th scope="col">
              <Term id="utilization">Utilization</Term>
            </th>
            <th scope="col">
              <Term id="maxLtv">Max LTV</Term>
            </th>
            <th scope="col">Supplied</th>
            <th scope="col">Borrowed</th>
            <th scope="col">Can withdraw now</th>
          </tr>
        </thead>
        <tbody>
          {reserves.map((reserve) => (
            <tr key={`${reserve.protocol}-${reserve.market}`}>
              <td>
                <span className={table.name}>{reserve.protocol}</span>
                <span className={table.symbol}>{reserve.market} market</span>
              </td>
              <td>
                <span className={table.cellWithBadge}>
                  {reserve === bestLend && <Badge tone="brand">Best</Badge>}
                  {percentOrMissing(reserve.supplyApy, "Collateral only")}
                </span>
              </td>
              <td>
                <span className={table.cellWithBadge}>
                  {reserve === cheapestBorrow && <Badge tone="good">Cheapest</Badge>}
                  {percentOrMissing(reserve.borrowApy, "Not borrowable")}
                </span>
              </td>
              <td>{percentOrMissing(reserve.utilization, "Unknown")}</td>
              <td>{reserve.maxLtv ? formatPercent(reserve.maxLtv * 100) : <Missing>Not collateral</Missing>}</td>
              <td>{reserve.suppliedUsd === null ? <Missing>No price</Missing> : formatUsd(reserve.suppliedUsd)}</td>
              <td>
                {reserve.borrowApy === null ? (
                  <Missing>None</Missing>
                ) : reserve.borrowedUsd === null ? (
                  <Missing>Unknown</Missing>
                ) : (
                  formatUsd(reserve.borrowedUsd)
                )}
              </td>
              <td>{reserve.availableUsd === null ? <Missing>Unknown</Missing> : formatUsd(reserve.availableUsd)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
