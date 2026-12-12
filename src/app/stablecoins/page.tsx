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
import type { Metadata } from "next";
import { Suspense } from "react";
import { BarChart } from "@/components/charts/BarChart";
import { CopyAddress } from "@/components/dashboard/CopyAddress";
import { EmptyState } from "@/components/dashboard/EmptyState";
import table from "@/components/dashboard/DataTable.module.css";
import { Change } from "@/components/dashboard/Change";
import type { Info } from "@/components/dashboard/InfoButton";
import { PowersMatrix } from "@/components/dashboard/IssuerPowers";
import grid from "@/components/dashboard/PageGrid.module.css";
import { Panel } from "@/components/dashboard/Panel";
import { StatCard } from "@/components/dashboard/StatCard";
import { BlockSkeleton } from "@/components/loading/Skeletons";
import { StageMarker, StagePanel } from "@/components/loading/StagePanel";
import { StageBar, StageProvider, type Stage } from "@/components/loading/Stages";
import { PageHeader } from "@/components/shell/PageHeader";
import { niceTicks } from "@/lib/chartScale";
import { formatPercent, formatPrice, formatUsd } from "@/lib/format";
import { getStablecoins, type Stablecoin } from "@/server/coingecko/listings";
import { getFreshPrices } from "@/server/coingecko/prices";
import { section } from "@/server/apiResponse";
import { getSolanaPowersByCoin, getSolanaSupplyByCoin } from "@/server/stablecoins";
import type { TokenPowers } from "@/server/tokenPowers/types";

export const metadata: Metadata = { title: "Stablecoins" };

const STAGES: Stage[] = [
  { id: "list", label: "Stablecoins", source: "CoinGecko markets" },
  { id: "prices", label: "Prices", source: "CoinGecko prices" },
  { id: "solana", label: "Solana supply", source: "CoinGecko onchain tokens" },
  { id: "powers", label: "Issuer powers", source: "Solana mint accounts" },
];
const CHART_COINS = 15;

const POWERS_METHOD =
  "Read straight from each token's mint account on Solana. \"Unknown\" means the chain could not confirm either way, which is not the same as \"no\".";

const SOLANA_SUPPLY_METHOD = "The supply of each coin's Solana mint times its onchain price, so tokens on other chains are not counted.";

const INFO = {
  supply: {
    about: "The combined market value of the 30 largest stablecoins across every chain, how much of it is on Solana, and the biggest coin's share.",
    method: SOLANA_SUPPLY_METHOD,
  },
  freeze: {
    about: "How many of these stablecoins' issuers can freeze the tokens in your wallet on Solana, so you cannot move them.",
    method: POWERS_METHOD,
  },
  takeBack: {
    about: "How many issuers can take tokens out of any wallet (a permanent delegate) or pause all transfers on Solana.",
    method: POWERS_METHOD,
  },
  table: {
    about:
      "The 30 largest stablecoins by market value, with live price, 24-hour change, how much of each is on Solana, how many chains each lives on, and its Solana mint address to copy.",
    method: `Prices older than 15 minutes are hidden, so a stale price never shows as current. Not every stablecoin targets $1: EURC follows the euro. ${SOLANA_SUPPLY_METHOD}`,
  },
  onSolana: {
    about: "The stablecoins with the most value on Solana.",
    method: SOLANA_SUPPLY_METHOD,
  },
  powers: {
    about: "What each issuer can do to tokens held on Solana: freeze them, take them back, pause transfers, or mint more.",
    method: POWERS_METHOD,
  },
} satisfies Record<string, Info>;

function countPowers(powers: Record<string, TokenPowers>, power: keyof TokenPowers, answer: "yes" | "unknown") {
  return Object.values(powers).filter((entry) => entry[power] === answer).length;
}

type PriceTableProps = {
  stablecoins: Stablecoin[];
  prices: Awaited<ReturnType<typeof getFreshPrices>>;
  solanaSupply: Record<string, number | null>;
};

function PriceTable({ stablecoins, prices, solanaSupply }: PriceTableProps) {
  return (
    <div className={`${table.wrap} scroll-list`}>
      <table className={table.table}>
        <thead>
          <tr>
            <th scope="col">Stablecoin</th>
            <th scope="col">Price</th>
            <th scope="col">24h</th>
            <th scope="col">Market cap</th>
            <th scope="col">On Solana</th>
            <th scope="col">Chains</th>
            <th scope="col">Solana mint</th>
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
                      <Link href={`/stablecoins/${coin.id}`} className={table.name}>
                        {coin.name}
                      </Link>
                      <span className={table.symbol}>{coin.symbol}</span>
                    </div>
                  </div>
                </td>
                <td>{price ? formatPrice(price.usd) : <span className={table.muted}>No fresh price</span>}</td>
                <td>
                  <Change value={price?.change24h ?? null} />
                </td>
                <td>{coin.marketCapUsd === null ? <span className={table.muted}>Unknown</span> : formatUsd(coin.marketCapUsd)}</td>
                <td>
                  {!coin.addressByChain.solana ? (
                    <span className={table.muted}>Not on Solana</span>
                  ) : solanaSupply[coin.id] == null ? (
                    <span className={table.muted}>Unknown</span>
                  ) : (
                    formatUsd(solanaSupply[coin.id]!)
                  )}
                </td>
                <td>{Object.keys(coin.addressByChain).length}</td>
                <td>
                  {coin.addressByChain.solana ? (
                    <CopyAddress address={coin.addressByChain.solana} label={`${coin.symbol} mint`} showAddress />
                  ) : (
                    <span className={table.muted}>Not on Solana</span>
                  )}
                </td>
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
  const solanaSupply = stablecoins.then(getSolanaSupplyByCoin);
  /** The price table shows Solana supply as one column, so it still loads when that read fails. */
  const tableSupply = section(solanaSupply.then((byCoin) => [byCoin])).then((result) => (result.status === "ok" ? result.items[0] : {}));
  const listWithPowers = Promise.all([stablecoins, powers]);

  return (
    <StageProvider stages={STAGES}>
      <PageHeader title="Stablecoins" />
      <StageBar />
      <Suspense fallback={null}>
        <StageMarker stage="list" load={stablecoins} />
      </Suspense>
      <div className={grid.stats}>
        <Suspense fallback={<BlockSkeleton height={176} />}>
          <StagePanel stage="solana" load={Promise.all([stablecoins, solanaSupply])}>
            {([list, onSolana]) => {
              const total = list.reduce((sum, coin) => sum + (coin.marketCapUsd ?? 0), 0);
              const solanaTotal = Object.values(onSolana).reduce<number>((sum, value) => sum + (value ?? 0), 0);
              return (
                <StatCard
                  icon={DollarCircleIcon}
                  title="Stablecoin supply"
                  note={list.length ? `${list[0].symbol} share` : "Largest stablecoins"}
                  info={INFO.supply}
                  badge={list.length && total ? { label: formatPercent(((list[0].marketCapUsd ?? 0) / total) * 100), tone: "brand" } : undefined}
                  metrics={
                    list.length
                      ? [
                          { value: formatUsd(total), label: "All chains" },
                          { value: formatUsd(solanaTotal), label: "On Solana" },
                        ]
                      : []
                  }
                  empty="No stablecoins listed right now"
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
                info={INFO.freeze}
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
                info={INFO.takeBack}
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
      <Panel icon={Coins01Icon} title="Largest stablecoins" info={INFO.table}>
        <Suspense fallback={<BlockSkeleton height={44 + 64 * 8.5} />}>
          <StagePanel stage="prices" load={Promise.all([stablecoins, prices, tableSupply])}>
            {([list, priceById, onSolana]) =>
              list.length ? (
                <PriceTable stablecoins={list} prices={priceById} solanaSupply={onSolana} />
              ) : (
                <EmptyState icon={Coins01Icon}>No stablecoins listed right now</EmptyState>
              )
            }
          </StagePanel>
        </Suspense>
      </Panel>
      <Panel icon={ChartColumnIcon} title="Largest on Solana" info={INFO.onSolana}>
        <Suspense fallback={<BlockSkeleton height={360} />}>
          <StagePanel stage="solana" load={Promise.all([stablecoins, solanaSupply])}>
            {([list, onSolana]) => {
              const charted = list
                .flatMap((coin) => (onSolana[coin.id] ? [{ ...coin, onSolana: onSolana[coin.id]! }] : []))
                .sort((a, b) => b.onSolana - a.onSolana)
                .slice(0, CHART_COINS);
              if (!charted.length) return <EmptyState icon={ChartColumnIcon}>No stablecoin value read on Solana</EmptyState>;
              return (
                <BarChart
                  description={`Value on Solana of the ${charted.length} stablecoins with the most there`}
                  ticks={niceTicks(0, charted[0].onSolana).map((value) => ({ value, label: formatUsd(value) }))}
                  bars={charted.map((coin) => ({
                    id: coin.id,
                    label: coin.symbol,
                    value: coin.onSolana,
                    tooltip: {
                      title: `${formatUsd(coin.onSolana)} on Solana`,
                      lines: [coin.name, coin.marketCapUsd === null ? "Market cap unknown" : `Market cap ${formatUsd(coin.marketCapUsd)} on all chains`],
                    },
                  }))}
                />
              );
            }}
          </StagePanel>
        </Suspense>
      </Panel>
      <Panel icon={GridViewIcon} title="Issuer powers on Solana" info={INFO.powers}>
        <Suspense fallback={<BlockSkeleton height={44 + 60 * 8.5} />}>
          <StagePanel stage="powers" load={listWithPowers}>
            {([list, byCoin]) => (
              <PowersMatrix
                firstColumn="Stablecoin"
                rows={list.flatMap((coin) =>
                  byCoin[coin.id]
                    ? [{ key: coin.id, name: coin.symbol, detail: coin.name, address: coin.addressByChain.solana, powers: byCoin[coin.id] }]
                    : [],
                )}
              />
            )}
          </StagePanel>
        </Suspense>
      </Panel>
    </StageProvider>
  );
}
