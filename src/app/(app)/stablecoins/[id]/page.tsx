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
import { LINE_CHART_HEIGHT, LINE_CHART_PHONE_HEIGHT, STAT_CARD_HEIGHT, tableHeight } from "@/components/loading/blockHeights";
import { LoadBlock } from "@/components/loading/LoadBlock";
import { BlockSkeleton, StatsSkeleton } from "@/components/loading/Skeletons";
import { StageTrace } from "@/components/loading/StageTrace";
import { StageProvider, type Stage } from "@/components/loading/Stages";
import { PageHeader } from "@/components/shell/PageHeader";
import { niceTicks } from "@/lib/chartScale";
import { formatPrice, formatUsd } from "@/lib/format";
import { getFreshPrices } from "@/server/coingecko/prices";
import { findStablecoin, getPowersByChain, getStablecoinHistory, getVenueSummary } from "@/server/stablecoins";

const STAGES: Stage[] = [
  { id: "history", label: "Price history", source: "CoinGecko price charts" },
  { id: "venues", label: "Venues", source: "CoinGecko tickers" },
  { id: "powers", label: "Issuer powers", source: "Solana and EVM contracts" },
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
    about: "How much of this coin could be sold on all usable exchanges before the price falls 2%.",
    method: "The 2% sell depth of every usable market added together.",
  },
  history: { about: "The price over the last 30 days. Move along the chart to read any point." },
  powers: {
    about: "What the issuer can do on each chain: freeze tokens, take them back, pause transfers or mint more.",
    method:
      "Solana tokens are read from the chain. On Ethereum-style chains, Solwise reads the contract's code and looks for functions like blacklist, pause and mint. \"Unknown\" means none was found or the chain could not be read, not \"no\". \"Not checked\" marks chains Solwise cannot read yet.",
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
    <StageProvider key={coin.id} stages={STAGES}>
      <PageHeader title={coin.name}>
        <StageTrace />
      </PageHeader>
      <div className={grid.stats}>
        <LoadBlock stage="history" height={STAT_CARD_HEIGHT} load={Promise.all([history, priceNow])}>
          {([points, price]) => {
            const prices = points.map((point) => point.priceUsd);
            return (
              <StatCard
                icon="CurrencyDollarBulk"
                title="Price"
                info={INFO.price}
                value={price === null ? undefined : formatPrice(price)}
                unit="now"
                empty="No fresh price"
                sentence={
                  prices.length
                    ? `Over 30 days it traded between ${formatPrice(Math.min(...prices))} and ${formatPrice(Math.max(...prices))}.`
                    : "CoinGecko has no price history for it yet."
                }
              />
            );
          }}
        </LoadBlock>
        <LoadBlock stage="venues" height={STAT_CARD_HEIGHT} load={venues}>
          {(summary) => (
            <StatCard
              icon="ArrowsExchangeBulk"
              title="Venue prices"
              info={INFO.venues}
              value={summary.venues ? `${formatPrice(summary.venues.lowUsd)}–${formatPrice(summary.venues.highUsd)}` : undefined}
              tag={summary.venues ? { label: `${summary.venues.count} ${summary.venues.count === 1 ? "market" : "markets"}`, tone: "neutral" } : undefined}
              empty="No usable markets"
              sentence={
                summary.venues
                  ? "Its lowest and highest dollar price across exchanges right now. A wide gap means some markets are stressed."
                  : "No exchange market quoting it in dollars passed the checks."
              }
            />
          )}
        </LoadBlock>
        <LoadBlock stage="venues" height={STAT_CARD_HEIGHT} load={venues}>
          {(summary) => (
            <StatCard
              icon="ReceiptDollarBulk"
              title="Sell depth"
              info={INFO.depth}
              value={summary.sellDepthUsd === null ? undefined : formatUsd(summary.sellDepthUsd)}
              unit="sellable"
              empty="No usable market"
              sentence={`${summary.sellDepthUsd === null ? "No exchange market passed the checks, so sell depth could not be measured." : "How much could be sold on all usable exchanges before the price falls 2%."} Market cap: ${coin.marketCapUsd === null ? "unknown" : formatUsd(coin.marketCapUsd)}.`}
            />
          )}
        </LoadBlock>
      </div>
      <Panel icon="ChartLineBulk" title="Price, last 30 days" info={INFO.history}>
        <LoadBlock stage="history" height={LINE_CHART_HEIGHT} phoneHeight={LINE_CHART_PHONE_HEIGHT} load={history}>
          {(points) => {
            if (points.length < 2) return <EmptyState icon="ChartLineBulk">Not enough price history yet</EmptyState>;
            const prices = points.map((point) => point.priceUsd);
            return (
              <LineChart
                description={`${coin.name} price over the last 30 days`}
                points={points.map((point) => ({ time: point.time, value: point.priceUsd }))}
                ticks={niceTicks(Math.min(...prices), Math.max(...prices)).map((value) => ({ value, label: formatPrice(value) }))}
              />
            );
          }}
        </LoadBlock>
      </Panel>
      <Panel icon="LayoutGridBulk" title="Issuer powers by chain" info={INFO.powers}>
        <LoadBlock stage="powers" height={tableHeight(8.5, 60)} load={powersByChain}>
          {(entries) => (
            <PowersMatrix
              firstColumn="Chain"
              rows={entries.map((entry) => ({ key: entry.chain, name: entry.chain, address: entry.address, powers: entry.powers }))}
            />
          )}
        </LoadBlock>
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
          <StatsSkeleton />
          <BlockSkeleton height={480} />
        </>
      }
    >
      <StablecoinDetail params={params} />
    </Suspense>
  );
}
