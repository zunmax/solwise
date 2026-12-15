import Link from "next/link";
import table from "@/components/dashboard/DataTable.module.css";
import { EmptyState } from "@/components/dashboard/EmptyState";
import { SignedUsd } from "@/components/dashboard/SignedUsd";
import { formatPrice, formatUsd } from "@/lib/format";
import type { WalletPnl } from "@/server/coingecko/walletPnl";

const total = (token: WalletPnl["tokens"][number]) => Math.abs(token.realizedUsd) + Math.abs(token.unrealizedUsd ?? 0);

/** The wallet's totals first, then each token it traded, biggest gain or loss first. A token opens its Token check. */
export function PnlTable({ pnl }: { pnl: WalletPnl }) {
  if (!pnl.tokens.length) return <EmptyState icon="ReceiptDollarBulk">No trades found for this wallet on Solana</EmptyState>;
  const tokens = [...pnl.tokens].sort((a, b) => total(b) - total(a));
  return (
    <div className={`${table.wrap} scroll-list`} tabIndex={0}>
      <table className={table.table}>
        <thead>
          <tr>
            <th scope="col">Token</th>
            <th scope="col">Average buy</th>
            <th scope="col">Bought</th>
            <th scope="col">Sold</th>
            <th scope="col">Made on sales</th>
            <th scope="col">On what is held</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>
              <span className={table.name}>All tokens</span>
              <span className={table.symbol}>{pnl.tokens.length} traded</span>
            </td>
            <td />
            <td>{formatUsd(pnl.tokens.reduce((sum, token) => sum + token.boughtUsd, 0))}</td>
            <td>{formatUsd(pnl.tokens.reduce((sum, token) => sum + token.soldUsd, 0))}</td>
            <td>
              <SignedUsd value={pnl.realizedUsd} />
            </td>
            <td>
              <SignedUsd value={pnl.unrealizedUsd} />
            </td>
          </tr>
          {tokens.map((token) => (
            <tr key={token.mint}>
              <td>
                <Link className={table.name} href={`/token?mint=${token.mint}`}>
                  {token.symbol}
                </Link>
                <span className={`${table.symbol} ${table.detail}`} title={token.name}>
                  {token.name}
                </span>
              </td>
              <td>{token.averageBuyUsd === null || token.boughtUsd === 0 ? <span className={table.muted}>None bought</span> : formatPrice(token.averageBuyUsd)}</td>
              <td>{formatUsd(token.boughtUsd)}</td>
              <td>{formatUsd(token.soldUsd)}</td>
              <td>
                <SignedUsd value={token.realizedUsd} />
              </td>
              <td>
                <SignedUsd value={token.unrealizedUsd} missing="Not held" />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
