import { Change } from "@/components/dashboard/Change";
import table from "@/components/dashboard/DataTable.module.css";
import { Term } from "@/components/learn/Term";
import { formatSignedPercent, formatUsd } from "@/lib/format";
import type { FundingRow } from "@/server/funding/rates";
import styles from "./FundingTable.module.css";

const formatRate = (value: number) => formatSignedPercent(value, 4);

/** Venues side by side on one funding period. The bar runs right for longs paying shorts and left for the reverse. */
export function FundingTable({ rows, periodHours }: { rows: FundingRow[]; periodHours: number }) {
  const widest = Math.max(...rows.map((row) => Math.abs(row.apr)), 1e-9);
  return (
    <div className={`${table.wrap} scroll-list`} tabIndex={0}>
      <table className={table.table}>
        <thead>
          <tr>
            <th scope="col">Venue</th>
            <th scope="col">Every</th>
            <th scope="col">Venue rate</th>
            <th scope="col">
              <Term id="funding">Per {periodHours}h</Term>
            </th>
            <th scope="col" className={styles.barHead}>
              Yearly
            </th>
            <th scope="col">
              <Term id="basis">Basis</Term>
            </th>
            <th scope="col">
              <Term id="openInterest">Open interest</Term>
            </th>
            <th scope="col">24h volume</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.key}>
              <td>
                <span className={table.name}>{row.venue}</span>
                <span className={table.symbol}>{row.symbol}</span>
              </td>
              <td>{row.intervalHours}h</td>
              <td>{formatRate(row.ratePerInterval)}</td>
              <td>{formatRate(row.ratePerPeriod)}</td>
              <td>
                <div className={styles.apr}>
                  <span className={styles.track} aria-hidden="true">
                    <span
                      className={row.apr >= 0 ? styles.positive : styles.negative}
                      style={{ width: `${(Math.abs(row.apr) / widest) * 50}%` }}
                    />
                  </span>
                  <Change value={row.apr} />
                </div>
              </td>
              <td>{row.basisPercent === null ? <span className={table.muted}>None</span> : formatRate(row.basisPercent)}</td>
              <td>{row.openInterestUsd === null ? <span className={table.muted}>Not reported</span> : formatUsd(row.openInterestUsd)}</td>
              <td>{row.volume24hUsd === null ? <span className={table.muted}>Not reported</span> : formatUsd(row.volume24hUsd)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
