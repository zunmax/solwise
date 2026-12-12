import {
  ChartLineData01Icon,
  DollarCircleIcon,
  Exchange01Icon,
  GridViewIcon,
  Money03Icon,
} from "@hugeicons/core-free-icons";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { LineChart } from "@/components/charts/LineChart";
import { EmptyState } from "@/components/dashboard/EmptyState";
import type { Info } from "@/components/dashboard/InfoButton";
import { PowersMatrix } from "@/components/dashboard/IssuerPowers";
import grid from "@/components/dashboard/PageGrid.module.css";
import { Panel } from "@/components/dashboard/Panel";
import { StatCard } from "@/components/dashboard/StatCard";
import { LoadingBar } from "@/components/loading/LoadingBar";
import { BlockSkeleton, StatsSkeleton } from "@/components/loading/Skeletons";
import { StagePanel } from "@/components/loading/StagePanel";
import { StageBar, StageProvider, type Stage } from "@/components/loading/Stages";
import { PageHeader } from "@/components/shell/PageHeader";
import { niceTicks } from "@/lib/chartScale";
import { formatPrice, formatUsd } from "@/lib/format";
import { getFreshPrices } from "@/server/coingecko/prices";
import { findStablecoin, getPowersByChain, getStablecoinHistory, getVenueSummary } from "@/server/stablecoins";

const STAGES: Stage[] = [
  { id: "history", label: "Price history", source: "CoinGecko /coins/{id}/market_chart" },
  { id: "venues", label: "Venues", source: "CoinGecko /coins/{id}/tickers" },
  { id: "powers", label: "Issuer powers", source: "Solana and EVM contracts, read onchain" },
];

const INFO = {
  price: {
    about: "The price now and its highest and lowest point over 30 days. A dollar stablecoin far from $1 has lost its peg; not every stablecoin targets $1.",
    method: "The current price is hidden when its last update is older than 15 minutes.",
  },
  venues: {
    about: "The lowest and highest price this coin trades at right now across exchanges quoting it in dollars. A wide gap means some markets are stressed.",
    method: "Markets marked stale or abnormal, with a spread over 2%, or with volume far above their order book are left out.",
  },
  depth: {
    about: "How much of this coin could be sold across all usable exchanges before the price falls 2%. Compare it with the market cap to see how hard a big exit would be.",
    method: "The 2% sell depth of every usable market added together.",
  },
  history: { about: "The price over the last 30 days. Move along the chart to read any point." },
  powers: {
    about: "What the issuer can do to tokens on each chain where this coin has a contract: freeze them, take them back, pause transfers, or mint more. Copy any contract address to check it yourself.",
    method:
      "Solana mints are read from the chain. On Ethereum-style chains, including Tron, Solwise reads the contract's code, follows any proxy to the code that runs, and looks for the issuer's functions, such as blacklist, destroying blacklisted funds, pause and mint. Contracts name these functions differently, so \"Unknown\" means none Solwise knows was found, not \"no\". \"Not checked\" marks chains Solwise cannot read yet, such as TON, Aptos and Stellar, and \"No contract\" an address with no contract behind it.",
  },
} satisfies Record<string, Info>;

export async function generateMetadata({ params }: PageProps<"/stablecoins/[id]">): Promise<Metadata> {
  const coin = await findStablecoin((await params).id);
  return { title: coin?.name ?? "Stablecoin" };
}

async function StablecoinDetail({ params }: Pick<PageProps<"/stablecoins/[id]">, "params">) {
  const { id } = await params;
  const coin = await findStablecoin(id);
  if (!coin) notFound();

  const history = getStablecoinHistory(coin.id);
  const priceNow = getFreshPrices([coin.id]).then((prices) => prices[coin.id]?.usd ?? null);
  const venues = getVenueSummary(coin.id);
  const powersByChain = getPowersByChain(coin);

  return (
    <StageProvider stages={STAGES}>
      <PageHeader title={coin.name} />
      <StageBar />
      <div className={grid.stats}>
        <Suspense fallback={<BlockSkeleton height={176} />}>
          <StagePanel stage="history" load={Promise.all([history, priceNow])}>
            {([points, price]) => {
              const prices = points.map((point) => point.priceUsd);
              return (
                <StatCard
                  icon={DollarCircleIcon}
                  title="Price"
                  note="30-day high"
                  info={INFO.price}
                  badge={prices.length ? { label: formatPrice(Math.max(...prices)), tone: "brand" } : undefined}
                  metrics={[
                    { value: price === null ? "No fresh price" : formatPrice(price), label: "Now" },
                    { value: prices.length ? formatPrice(Math.min(...prices)) : "None", label: "30-day low" },
                  ]}
                />
              );
            }}
          </StagePanel>
        </Suspense>
        <Suspense fallback={<BlockSkeleton height={176} />}>
          <StagePanel stage="venues" load={venues}>
            {(summary) => (
              <StatCard
                icon={Exchange01Icon}
                title="Venue prices"
                note="Dollar-quoted markets"
                info={INFO.venues}
                badge={{ label: `${summary.venues?.count ?? 0} venues`, tone: "neutral" }}
                metrics={
                  summary.venues
                    ? [
                        { value: formatPrice(summary.venues.lowUsd), label: "Lowest" },
                        { value: formatPrice(summary.venues.highUsd), label: "Highest" },
                      ]
                    : [{ value: "None", label: "Usable markets" }]
                }
              />
            )}
          </StagePanel>
        </Suspense>
        <Suspense fallback={<BlockSkeleton height={176} />}>
          <StagePanel stage="venues" load={venues}>
            {(summary) => (
              <StatCard
                icon={Money03Icon}
                title="Sell depth"
                note="Sellable before a 2% drop"
                info={INFO.depth}
                metrics={[
                  { value: formatUsd(summary.sellDepthUsd), label: "All venues" },
                  { value: coin.marketCapUsd === null ? "Unknown" : formatUsd(coin.marketCapUsd), label: "Market cap" },
                ]}
              />
            )}
          </StagePanel>
        </Suspense>
      </div>
      <Panel icon={ChartLineData01Icon} title="Price, last 30 days" info={INFO.history}>
        <Suspense fallback={<BlockSkeleton height={406} />}>
          <StagePanel stage="history" load={history}>
            {(points) => {
              if (!points.length) return <EmptyState icon={ChartLineData01Icon}>No price history yet</EmptyState>;
              const prices = points.map((point) => point.priceUsd);
              return (
                <LineChart
                  description={`${coin.name} price over the last 30 days`}
                  points={points.map((point) => ({ time: point.time, value: point.priceUsd }))}
                  ticks={niceTicks(Math.min(...prices), Math.max(...prices)).map((value) => ({ value, label: formatPrice(value) }))}
                />
              );
            }}
          </StagePanel>
        </Suspense>
      </Panel>
      <Panel icon={GridViewIcon} title="Issuer powers by chain" info={INFO.powers}>
        <Suspense fallback={<BlockSkeleton height={44 + 60 * 8.5} />}>
          <StagePanel stage="powers" load={powersByChain}>
            {(entries) => (
              <PowersMatrix
                firstColumn="Chain"
                rows={entries.map((entry) => ({ key: entry.chain, name: entry.chain, address: entry.address, powers: entry.powers }))}
              />
            )}
          </StagePanel>
        </Suspense>
      </Panel>
    </StageProvider>
  );
}

export default function StablecoinPage({ params }: PageProps<"/stablecoins/[id]">) {
  return (
    <Suspense
      fallback={
        <>
          <PageHeader title="Stablecoin" />
          <LoadingBar label={STAGES[0].label} />
          <StatsSkeleton />
          <BlockSkeleton height={480} />
        </>
      }
    >
      <StablecoinDetail params={params} />
    </Suspense>
  );
}
