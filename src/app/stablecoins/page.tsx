import {
  ChartColumnIcon,
  Coins01Icon,
  DollarCircleIcon,
  GridViewIcon,
  Shield01Icon,
  SquareLock01Icon,
} from "@hugeicons/core-free-icons";
import Image from "next/image";
import Link from "next/link";
import { Suspense } from "react";
import { BarChart } from "@/components/charts/BarChart";
import table from "@/components/dashboard/DataTable.module.css";
import { PowersMatrix } from "@/components/dashboard/IssuerPowers";
import grid from "@/components/dashboard/PageGrid.module.css";
import { Panel } from "@/components/dashboard/Panel";
import { StatCard } from "@/components/dashboard/StatCard";
import { BlockSkeleton } from "@/components/loading/Skeletons";
import { StagePanel } from "@/components/loading/StagePanel";
import { StageBar, StageProvider, type Stage } from "@/components/loading/Stages";
import { PageHeader } from "@/components/shell/PageHeader";
import { niceTicks } from "@/lib/chartScale";
import { formatPercent, formatPrice, formatUsd } from "@/lib/format";
import { getStablecoins, type Stablecoin } from "@/server/coingecko/listings";
import { getFreshPrices } from "@/server/coingecko/prices";
import { getSolanaPowersByCoin } from "@/server/stablecoins";
import type { TokenPowers } from "@/server/tokenPowers/types";

const STAGES: Stage[] = [
  { id: "list", label: "Stablecoins", source: "CoinGecko /coins/markets" },
  { id: "prices", label: "Prices", source: "CoinGecko /simple/price" },
  { id: "powers", label: "Issuer powers", source: "Solana mint accounts" },
];
const CHART_COINS = 15;

function countPowers(powers: Record<string, TokenPowers>, power: keyof TokenPowers, answer: "yes" | "unknown") {
  return Object.values(powers).filter((entry) => entry[power] === answer).length;
}

function PriceTable({ stablecoins, prices }: { stablecoins: Stablecoin[]; prices: Awaited<ReturnType<typeof getFreshPrices>> }) {
  return (
    <div className={`${table.wrap} scroll-list`}>
      <table className={table.table}>
        <thead>
          <tr>
            <th scope="col">Stablecoin</th>
            <th scope="col">Price</th>
            <th scope="col">24h</th>
            <th scope="col">Market cap</th>
            <th scope="col">Chains</th>
          </tr>
        </thead>
        <tbody>
          {stablecoins.map((coin) => {
            const price = prices[coin.id];
            return (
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
                <td>{price ? formatPrice(price.usd) : <span className={table.muted}>No fresh price</span>}</td>
                <td>
                  {price?.change24h == null ? (
                    <span className={table.muted}>None</span>
                  ) : (
                    <span className={price.change24h >= 0 ? table.up : table.down}>{formatPercent(price.change24h, true)}</span>
                  )}
                </td>
                <td>{coin.marketCapUsd === null ? <span className={table.muted}>Unknown</span> : formatUsd(coin.marketCapUsd)}</td>
                <td>{Object.keys(coin.addressByChain).length}</td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

export default function StablecoinsPage() {
  const stablecoins = getStablecoins();
  const prices = stablecoins.then((list) => getFreshPrices(list.map((coin) => coin.id)));
  const powers = stablecoins.then(getSolanaPowersByCoin);
  const listWithPowers = Promise.all([stablecoins, powers]);

  return (
    <StageProvider stages={STAGES}>
      <PageHeader title="Stablecoins" />
      <StageBar />
      <div className={grid.stats}>
        <Suspense fallback={<BlockSkeleton height={176} />}>
          <StagePanel stage="list" load={stablecoins}>
            {(list) => {
              const total = list.reduce((sum, coin) => sum + (coin.marketCapUsd ?? 0), 0);
              return (
                <StatCard
                  icon={DollarCircleIcon}
                  title="Stablecoin supply"
                  note={`${list[0].symbol} share`}
                  badge={{ label: formatPercent(((list[0].marketCapUsd ?? 0) / total) * 100), tone: "brand" }}
                  metrics={[
                    { value: formatUsd(total), label: "Market cap" },
                    { value: String(list.length), label: "Coins" },
                  ]}
                />
              );
            }}
          </StagePanel>
        </Suspense>
        <Suspense fallback={<BlockSkeleton height={176} />}>
          <StagePanel stage="powers" load={powers}>
            {(byCoin) => (
              <StatCard
                icon={SquareLock01Icon}
                title="Freeze power"
                note="Issuers on Solana"
                badge={{ label: `${countPowers(byCoin, "canFreeze", "unknown")} unknown`, tone: "neutral" }}
                metrics={[
                  { value: String(countPowers(byCoin, "canFreeze", "yes")), label: "Can freeze" },
                  { value: String(Object.keys(byCoin).length), label: "On Solana" },
                ]}
              />
            )}
          </StagePanel>
        </Suspense>
        <Suspense fallback={<BlockSkeleton height={176} />}>
          <StagePanel stage="powers" load={powers}>
            {(byCoin) => (
              <StatCard
                icon={Shield01Icon}
                title="Take-back power"
                note="Issuers on Solana"
                badge={{ label: `${countPowers(byCoin, "canPause", "yes")} can pause`, tone: "warn" }}
                metrics={[
                  { value: String(countPowers(byCoin, "canTakeBack", "yes")), label: "Can take back" },
                  { value: String(Object.keys(byCoin).length), label: "On Solana" },
                ]}
              />
            )}
          </StagePanel>
        </Suspense>
      </div>
      <Panel icon={Coins01Icon} title="Largest stablecoins" source="CoinGecko /coins/markets, /simple/price">
        <Suspense fallback={<BlockSkeleton height={44 + 64 * 8.5} />}>
          <StagePanel stage="prices" load={Promise.all([stablecoins, prices])}>
            {([list, priceById]) => <PriceTable stablecoins={list} prices={priceById} />}
          </StagePanel>
        </Suspense>
      </Panel>
      <Panel icon={ChartColumnIcon} title="Chains per stablecoin" source="CoinGecko /coins/list">
        <Suspense fallback={<BlockSkeleton height={360} />}>
          <StagePanel stage="list" load={stablecoins}>
            {(list) => {
              const charted = list.slice(0, CHART_COINS).map((coin) => ({ ...coin, chains: Object.keys(coin.addressByChain).length }));
              return (
                <BarChart
                  description={`Number of chains each of the ${charted.length} largest stablecoins is issued on`}
                  ticks={niceTicks(0, Math.max(...charted.map((coin) => coin.chains))).map((value) => ({ value, label: String(value) }))}
                  bars={charted.map((coin) => ({
                    id: coin.id,
                    label: coin.symbol,
                    value: coin.chains,
                    tooltip: {
                      title: `${coin.chains} ${coin.chains === 1 ? "chain" : "chains"}`,
                      lines: [coin.name, coin.marketCapUsd === null ? "Market cap unknown" : `Market cap ${formatUsd(coin.marketCapUsd)}`],
                    },
                  }))}
                />
              );
            }}
          </StagePanel>
        </Suspense>
      </Panel>
      <Panel icon={GridViewIcon} title="Issuer powers on Solana" source="Solana mint accounts, read onchain">
        <Suspense fallback={<BlockSkeleton height={44 + 60 * 8.5} />}>
          <StagePanel stage="powers" load={listWithPowers}>
            {([list, byCoin]) => (
              <PowersMatrix
                firstColumn="Stablecoin"
                rows={list.flatMap((coin) =>
                  byCoin[coin.id] ? [{ key: coin.id, name: coin.symbol, detail: coin.name, powers: byCoin[coin.id] }] : [],
                )}
              />
            )}
          </StagePanel>
        </Suspense>
      </Panel>
    </StageProvider>
  );
}
