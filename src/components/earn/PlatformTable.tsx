import Image from "next/image";
import { Change } from "@/components/dashboard/Change";
import table from "@/components/dashboard/DataTable.module.css";
import { Missing } from "@/components/dashboard/Missing";
import { Term } from "@/components/learn/Term";
import { formatUsd } from "@/lib/format";
import type { CoinDetails } from "@/server/coingecko/coinDetails";

type PlatformRow = { name: string; note?: string; token: CoinDetails | null };


/** How large each platform is and how its token is valued, from CoinGecko. */
export function PlatformTable({ rows }: { rows: PlatformRow[] }) {
  return (
    <div className={`${table.wrap} scroll-list`} tabIndex={0}>
      <table className={table.table}>
        <thead>
          <tr>
            <th scope="col">Platform</th>
            <th scope="col">
              <Term id="tvl">TVL</Term>
            </th>
            <th scope="col">
              <Term id="marketCap">Market cap</Term>
            </th>
            <th scope="col">Market cap ÷ TVL</th>
            <th scope="col">Token 24h</th>
          </tr>
        </thead>
        <tbody>
          {rows.map(({ name, note, token }) => (
            <tr key={name}>
              <td>
                <span className={table.token}>
                  {token ? (
                    <Image className={table.logo} src={token.imageUrl} alt="" width={32} height={32} />
                  ) : (
                    <span className={table.avatar} aria-hidden="true">
                      {name.slice(0, 1)}
                    </span>
                  )}
                  <span>
                    <span className={table.name}>{name}</span>
                    <span className={`${table.symbol} ${table.detail}`} title={note ?? token?.symbol}>
                      {note ?? token?.symbol}
                    </span>
                  </span>
                </span>
              </td>
              <td>{token?.tvlUsd ? formatUsd(token.tvlUsd) : <Missing>None</Missing>}</td>
              <td>{token?.marketCapUsd ? formatUsd(token.marketCapUsd) : <Missing>None</Missing>}</td>
              <td>{token?.marketCapToTvl ? token.marketCapToTvl.toFixed(2) : <Missing>None</Missing>}</td>
              <td>
                <Change value={token?.change24h ?? null} />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
