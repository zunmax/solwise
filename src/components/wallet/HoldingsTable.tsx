import { Badge } from "@/components/dashboard/Badge";
import { Change } from "@/components/dashboard/Change";
import { CopyAddress } from "@/components/dashboard/CopyAddress";
import table from "@/components/dashboard/DataTable.module.css";
import { EmptyState } from "@/components/dashboard/EmptyState";
import { PowerChips } from "@/components/dashboard/IssuerPowers";
import { TokenLogo } from "@/components/dashboard/TokenLogo";
import { Term } from "@/components/learn/Term";
import { formatAmount, formatPercent, formatPrice, formatUsd } from "@/lib/format";
import type { Holding } from "@/server/holdings";

function TokenCell({ holding }: { holding: Holding }) {
  return (
    <div className={table.token}>
      <TokenLogo src={holding.imageUrl} symbol={holding.symbol} size={32} letters={2} className={table.logo} markClassName={table.avatar} />
      <div>
        <span className={table.name}>{holding.name}</span>
        <span className={table.symbol}>
          {holding.isLookalike && <Badge tone="bad">Lookalike</Badge>}
          {holding.symbol}
          {/** Only native SOL has no powers; its "mint" is the system program, which is not worth copying. */}
          {holding.powers && <CopyAddress address={holding.mint} label={`${holding.symbol} mint`} />}
        </span>
      </div>
    </div>
  );
}

export function HoldingsTable({ holdings }: { holdings: Holding[] }) {
  return (
    <div className={`${table.wrap} scroll-list`} tabIndex={0}>
      <table className={table.table}>
        <thead>
          <tr>
            <th scope="col">Token</th>
            <th scope="col">Amount</th>
            <th scope="col">Price</th>
            <th scope="col">Value</th>
            <th scope="col">24h</th>
            <th scope="col" className={table.left}>
              Issuer powers
            </th>
          </tr>
        </thead>
        <tbody>
          {holdings.map((holding) => (
            <tr key={holding.mint}>
              <td>
                <TokenCell holding={holding} />
              </td>
              <td>{formatAmount(holding.amount)}</td>
              <td>{holding.priceUsd === null ? <span className={table.muted}>No price</span> : formatPrice(holding.priceUsd)}</td>
              <td>
                {holding.isLookalike ? (
                  <span className={table.muted}>Left out</span>
                ) : holding.valueUsd === null ? (
                  <span className={table.muted}>Unknown</span>
                ) : (
                  formatUsd(holding.valueUsd)
                )}
              </td>
              <td>
                <Change value={holding.change24h} />
              </td>
              <td className={table.left}>
                <PowerChips powers={holding.powers} />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

/** Holdings whose sell depth was looked up, with the share that could be sold before the price falls 2%. */
export function ExitTable({ holdings, sellable }: { holdings: Holding[]; sellable: Record<string, number> }) {
  const checked = holdings.filter((holding) => holding.mint in sellable && holding.valueUsd);
  if (!checked.length) {
    const worthChecking = holdings.some((holding) => !holding.isLookalike && (holding.valueUsd ?? 0) >= 1);
    return (
      <EmptyState icon={worthChecking ? "AlertTriangleBulk" : "ArrowsExchangeBulk"}>
        {worthChecking ? "Sell depth could not be measured for its tokens right now" : "No holdings worth $1 or more to check"}
      </EmptyState>
    );
  }
  return (
    <div className={`${table.wrap} scroll-list`} tabIndex={0}>
      <table className={table.table}>
        <thead>
          <tr>
            <th scope="col">Token</th>
            <th scope="col">Value</th>
            <th scope="col">
              <Term id="exitValue">Sellable within 2%</Term>
            </th>
            <th scope="col">Share sellable</th>
          </tr>
        </thead>
        <tbody>
          {checked.map((holding) => {
            const share = (sellable[holding.mint] / holding.valueUsd!) * 100;
            return (
              <tr key={holding.mint}>
                <td>
                  <TokenCell holding={holding} />
                </td>
                <td>{formatUsd(holding.valueUsd!)}</td>
                <td>{formatUsd(sellable[holding.mint])}</td>
                <td>
                  <Badge tone={share >= 99.5 ? "good" : share >= 50 ? "warn" : "bad"}>{formatPercent(share)}</Badge>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
