import Image from "next/image";
import { isReliable, isSteady, type FittedYield } from "@/lib/annualYield";
import { formatPercent, formatUsd } from "@/lib/format";
import type { YieldToken } from "@/server/staking/yieldTokens";
import { Badge, type Tone } from "./Badge";
import { CopyAddress } from "./CopyAddress";
import table from "./DataTable.module.css";

export type YieldTokenRow = {
  token: YieldToken;
  yield: FittedYield | null;
  price: string;
  /** The last column, named by the table's `lastColumn`. */
  last: { value: string; badge?: { label: string; tone: Tone } };
};

function YieldCell({ fitted }: { fitted: FittedYield | null }) {
  if (!fitted) return <span className={table.muted}>Not enough history</span>;
  if (!isSteady(fitted)) return <span className={table.muted}>Too noisy</span>;
  if (!isReliable(fitted)) return <span className={table.muted}>Price not rising</span>;
  return (
    <span className={table.cellWithBadge}>
      <strong>{formatPercent(fitted.apy)}</strong>
      <span className={table.muted}>±{fitted.uncertainty.toFixed(2)}</span>
    </span>
  );
}

/** Tokens that grow in value by themselves, highest measured yield first. Rows arrive sorted. */
export function YieldTokenTable({ rows, priceColumn, lastColumn }: { rows: YieldTokenRow[]; priceColumn: string; lastColumn: string }) {
  return (
    <div className={`${table.wrap} scroll-list`} tabIndex={0}>
      <table className={table.table}>
        <thead>
          <tr>
            <th scope="col">Token</th>
            <th scope="col">Yield, 90 days</th>
            <th scope="col">{priceColumn}</th>
            <th scope="col">Market cap</th>
            <th scope="col">{lastColumn}</th>
          </tr>
        </thead>
        <tbody>
          {rows.map(({ token, yield: fitted, price, last }) => (
            <tr key={token.id}>
              <td>
                <span className={table.token}>
                  <Image className={table.logo} src={token.imageUrl} alt="" width={32} height={32} />
                  <span>
                    <span className={table.name}>{token.name}</span>
                    <span className={table.symbol}>
                      {token.symbol}
                      <CopyAddress address={token.mint} label={`${token.symbol} mint address`} />
                    </span>
                  </span>
                </span>
              </td>
              <td>
                <YieldCell fitted={fitted} />
              </td>
              <td>{price}</td>
              <td>{token.marketCapUsd === null ? <span className={table.muted}>None</span> : formatUsd(token.marketCapUsd)}</td>
              <td>
                <span className={table.cellWithBadge}>
                  {last.badge && <Badge tone={last.badge.tone}>{last.badge.label}</Badge>}
                  {last.value}
                </span>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
