import Link from "next/link";
import table from "@/components/dashboard/DataTable.module.css";
import { Term } from "@/components/learn/Term";
import { formatAmount, formatPercent, formatUsd } from "@/lib/format";
import { rankingYield } from "@/lib/yieldFinder";
import type { IdleSuggestion } from "@/server/earn/idle";

/** One row per idle holding, largest first, with the best Safe option of the same exposure. Rows arrive sorted. */
export function IdleTable({ suggestions }: { suggestions: IdleSuggestion[] }) {
  return (
    <div className={`${table.wrap} scroll-list`} tabIndex={0}>
      <table className={table.table}>
        <thead>
          <tr>
            <th scope="col">Token</th>
            <th scope="col">Value</th>
            <th scope="col" className={table.left}>
              Best Safe option
            </th>
            <th scope="col">
              <Term id="yield">Yield</Term>
            </th>
            <th scope="col">A year</th>
          </tr>
        </thead>
        <tbody>
          {suggestions.map(({ holding, exposure, option, partlyRead, yearlyUsd }) => (
            <tr key={holding.mint}>
              <td>
                <span className={table.name}>{holding.symbol}</span>
                <span className={table.symbol}>{formatAmount(holding.amount)}</span>
              </td>
              <td>{formatUsd(holding.valueUsd!)}</td>
              <td className={table.left}>
                {option ? (
                  <>
                    <Link className={table.name} href={`/earn/${exposure}/${option.id}`}>
                      {option.name}
                    </Link>
                    <span className={`${table.symbol} ${table.detail}`} title={option.platform}>
                      {option.platform}
                    </span>
                  </>
                ) : (
                  <span className={table.muted}>{partlyRead ? "Some yields could not be read" : "None passes the Safe rule"}</span>
                )}
              </td>
              <td>{option ? formatPercent(rankingYield(option)!) : <span className={table.muted}>No figure</span>}</td>
              <td>{yearlyUsd === null ? <span className={table.muted}>No figure</span> : formatUsd(yearlyUsd)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
