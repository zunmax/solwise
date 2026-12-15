import { Change } from "@/components/dashboard/Change";
import { CopyAddress } from "@/components/dashboard/CopyAddress";
import table from "@/components/dashboard/DataTable.module.css";
import { Missing } from "@/components/dashboard/Missing";
import { formatDate, formatPercent, formatUsd } from "@/lib/format";
import type { FixedYieldMarket, UnderlyingCheck } from "@/server/fixedYield/exponent";


/** One row per fixed-yield market, highest fixed APY first, with CoinGecko's check on the underlying token. */
export function FixedYieldTable({ markets, checks }: { markets: FixedYieldMarket[]; checks: Record<string, UnderlyingCheck> }) {
  return (
    <div className={`${table.wrap} scroll-list`} tabIndex={0}>
      <table className={table.table}>
        <thead>
          <tr>
            <th scope="col">Market</th>
            <th scope="col">Fixed APY</th>
            <th scope="col">Underlying APY</th>
            <th scope="col">Premium</th>
            <th scope="col">Earned, 90 days</th>
            <th scope="col">Underlying 24h</th>
            <th scope="col">Matures</th>
            <th scope="col">PT price</th>
            <th scope="col">Liquidity</th>
          </tr>
        </thead>
        <tbody>
          {markets.map((market) => {
            const check = checks[market.vault];
            return (
              <tr key={market.vault}>
                <td>
                  <span className={table.name}>PT-{market.underlyingSymbol}</span>
                  <span className={table.symbol}>
                    {market.platform}
                    <CopyAddress address={market.ptMint} label={`PT-${market.underlyingSymbol} mint address`} />
                  </span>
                </td>
                <td>
                  <strong>{formatPercent(market.fixedApy)}</strong>
                </td>
                <td>{market.underlyingApy === null ? <Missing>Unknown</Missing> : formatPercent(market.underlyingApy)}</td>
                <td>{market.underlyingApy === null ? <Missing>Unknown</Missing> : <Change value={market.fixedApy - market.underlyingApy} />}</td>
                <td>{check?.realizedApy == null ? <Missing>Unknown</Missing> : formatPercent(check.realizedApy)}</td>
                <td>
                  <Change value={check?.change24h ?? null} />
                </td>
                <td>
                  <span className={table.name}>{formatDate(market.maturity)}</span>
                  <span className={table.symbol}>{market.daysLeft} days</span>
                </td>
                <td>
                  {market.ptPrice.toFixed(4)} {market.quoteSymbol}
                </td>
                <td>{formatUsd(market.liquidityUsd)}</td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
