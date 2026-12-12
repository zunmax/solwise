import { formatPercent, formatUsd } from "@/lib/format";
import type { PricedReserve } from "@/server/lending/rates";
import { Badge } from "./Badge";
import table from "./DataTable.module.css";

const Missing = ({ children }: { children: string }) => <span className={table.muted}>{children}</span>;

const percentOrMissing = (value: number | null, missing: string) =>
  value === null ? <Missing>{missing}</Missing> : formatPercent(value);

/** One row per platform and market for one token, best supply rate first. Marks the best place to lend and to borrow. */
export function LendingTable({ reserves }: { reserves: PricedReserve[] }) {
  const borrowable = reserves.filter((reserve) => reserve.borrowApy !== null);
  const cheapest = borrowable.length ? Math.min(...borrowable.map((reserve) => reserve.borrowApy!)) : null;
  const best = reserves[0]?.supplyApy ?? null;
  return (
    <div className={`${table.wrap} scroll-list`} tabIndex={0}>
      <table className={table.table}>
        <thead>
          <tr>
            <th scope="col">Platform</th>
            <th scope="col">Supply APY</th>
            <th scope="col">Borrow APY</th>
            <th scope="col">Utilization</th>
            <th scope="col">Max LTV</th>
            <th scope="col">Supplied</th>
            <th scope="col">Borrowed</th>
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
                  {best !== null && reserve.supplyApy === best && <Badge tone="brand">Best</Badge>}
                  {percentOrMissing(reserve.supplyApy, "Collateral only")}
                </span>
              </td>
              <td>
                <span className={table.cellWithBadge}>
                  {cheapest !== null && reserve.borrowApy === cheapest && <Badge tone="good">Cheapest</Badge>}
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
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
