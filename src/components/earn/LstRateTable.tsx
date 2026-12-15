import { Change } from "@/components/dashboard/Change";
import { CopyAddress } from "@/components/dashboard/CopyAddress";
import table from "@/components/dashboard/DataTable.module.css";
import { Missing } from "@/components/dashboard/Missing";
import { formatRatio } from "@/lib/format";
import type { LstRate } from "@/server/hylo/state";

const rate = (value: number | null) => (value === null ? <Missing>Unknown</Missing> : formatRatio(value, "SOL"));

/** Each LST valued by Hylo, by its stake pool and by the market. A gap means Hylo values the collateral wrongly. */
export function LstRateTable({ lsts }: { lsts: LstRate[] }) {
  return (
    <div className={`${table.wrap} scroll-list`} tabIndex={0}>
      <table className={table.table}>
        <thead>
          <tr>
            <th scope="col">LST</th>
            <th scope="col">Hylo&apos;s rate</th>
            <th scope="col">Stake pool rate</th>
            <th scope="col">Market rate</th>
            <th scope="col">Hylo vs stake pool</th>
          </tr>
        </thead>
        <tbody>
          {lsts.map((lst) => (
            <tr key={lst.mint}>
              <td>
                <span className={table.name}>{lst.symbol}</span>
                <span className={table.symbol}>
                  SOL pool collateral
                  <CopyAddress address={lst.mint} label={`${lst.symbol} mint address`} />
                </span>
              </td>
              <td>{formatRatio(lst.hyloRate, "SOL")}</td>
              <td>{rate(lst.stakePoolRate)}</td>
              <td>{rate(lst.marketRate)}</td>
              <td>{lst.stakePoolRate === null ? <Missing>Unknown</Missing> : <Change value={(lst.hyloRate / lst.stakePoolRate - 1) * 100} />}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
