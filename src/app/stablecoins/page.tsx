import { Coins01Icon } from "@hugeicons/core-free-icons";
import Image from "next/image";
import Link from "next/link";
import { Suspense } from "react";
import table from "@/components/dashboard/DataTable.module.css";
import { PowerChips } from "@/components/dashboard/IssuerPowers";
import { Panel } from "@/components/dashboard/Panel";
import { DashboardSkeleton } from "@/components/dashboard/Skeleton";
import { PageHeader } from "@/components/shell/PageHeader";
import { formatPrice, formatUsd } from "@/lib/format";
import { getStablecoinSummaries } from "@/server/stablecoins";

async function StablecoinTable() {
  const stablecoins = await getStablecoinSummaries();

  return (
    <Panel icon={Coins01Icon} title="Largest stablecoins">
      <div className={`${table.wrap} scroll-list`}>
        <table className={table.table}>
          <thead>
            <tr>
              <th scope="col">Stablecoin</th>
              <th scope="col">Price</th>
              <th scope="col">Market cap</th>
              <th scope="col">Chains</th>
              <th scope="col" className={table.left}>
                Issuer powers on Solana
              </th>
            </tr>
          </thead>
          <tbody>
            {stablecoins.map((coin) => (
              <tr key={coin.id}>
                <td>
                  <div className={table.token}>
                    <Image className={table.logo} src={coin.imageUrl} alt="" width={32} height={32} />
                    <div>
                      <Link href={`/stablecoins/${coin.id}`} className={`${table.name} ${table.rowLink}`}>
                        {coin.name}
                      </Link>
                      <span className={table.symbol}>{coin.symbol}</span>
                    </div>
                  </div>
                </td>
                <td>{coin.priceUsd === null ? <span className={table.muted}>No fresh price</span> : formatPrice(coin.priceUsd)}</td>
                <td>{coin.marketCapUsd === null ? <span className={table.muted}>Unknown</span> : formatUsd(coin.marketCapUsd)}</td>
                <td>{Object.keys(coin.addressByChain).length}</td>
                <td className={table.left}>
                  {coin.powersOnSolana ? (
                    <PowerChips powers={coin.powersOnSolana} />
                  ) : (
                    <span className={table.muted}>Not on Solana</span>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Panel>
  );
}

export default function StablecoinsPage() {
  return (
    <>
      <PageHeader title="Stablecoins" context="Top 30" />
      <Suspense fallback={<DashboardSkeleton />}>
        <StablecoinTable />
      </Suspense>
    </>
  );
}
