import { isAddress } from "@solana/kit";
import type { Metadata } from "next";
import { Suspense, type ComponentProps } from "react";
import { LineChart } from "@/components/charts/LineChart";
import { RankedBars } from "@/components/charts/RankedBars";
import { EmptyState } from "@/components/dashboard/EmptyState";
import { FactList } from "@/components/dashboard/FactList";
import { EventList, TradeList } from "@/components/dashboard/MarketLists";
import grid from "@/components/dashboard/PageGrid.module.css";
import { Panel } from "@/components/dashboard/Panel";
import { SafetyBreakdown } from "@/components/dashboard/SafetyBreakdown";
import { StatCard } from "@/components/dashboard/StatCard";
import { SwapFlow } from "@/components/token/SwapFlow";
import {
  LINE_CHART_HEIGHT,
  LINE_CHART_PHONE_HEIGHT,
  NEWS_LIST_HEIGHT,
  RANKED_BARS_HEIGHT,
  STAT_CARD_HEIGHT,
  SWAP_FLOW_HEIGHT,
  TRADE_LIST_HEIGHT,
} from "@/components/loading/blockHeights";
import { LoadBlock } from "@/components/loading/LoadBlock";
import { BlockSkeleton } from "@/components/loading/Skeletons";
import { StageTrace } from "@/components/loading/StageTrace";
import { StageProvider, type Stage } from "@/components/loading/Stages";
import { AddressBar } from "@/components/shell/AddressBar";
import { AddressEntry } from "@/components/shell/AddressEntry";
import { PageHeader } from "@/components/shell/PageHeader";
import { niceTicks } from "@/lib/chartScale";
import { formatAmount, formatPercent, formatPrice, formatUsd, listWords, shortAddress } from "@/lib/format";
import { scoreSafety, type Safety } from "@/lib/safety";
import { orNull } from "@/server/dataFailure";
import { getCoinDetails } from "@/server/coingecko/coinDetails";
import { getCoinEvents } from "@/server/coingecko/insights";
import { getHolderHistory, getTokenPriceHistory, getTopHolders } from "@/server/coingecko/onchainTokens";
import { getLargeTrades, getSwapFlow, largeTradeFloor } from "@/server/coingecko/tokenActivity";
import { getSafetyInputs } from "@/server/earn/tokenRisk";
import { overRequestLimit } from "@/server/requestLimit";
import { peakFacts, tokenFacts } from "./facts";
import { findToken } from "./findToken";
import { INFO } from "./info";
import { weighAgainst } from "./weighAgainst";
import { WeighPanel } from "./WeighPanel";

export const metadata: Metadata = { title: "Token check" };

const STAGES: Stage[] = [
  { id: "safety", label: "Safety score", source: "CoinGecko markets, pools and prices; Solana mint account" },
  { id: "price", label: "Price history", source: "CoinGecko onchain candles and coin page" },
  { id: "trades", label: "Trades", source: "CoinGecko onchain pools and trades" },
  { id: "holders", label: "Holders", source: "CoinGecko top holders and holder history" },
  { id: "events", label: "Events", source: "CoinGecko coin insights" },
];

const WEIGH_STAGE: Stage = { id: "weigh", label: "Second token", source: "CoinGecko onchain token info and markets; Solana mint account" };

const TOP_HOLDERS = 10;
/** The facts list and the safety breakdown hold five to seven rows of about 64px; their loaders keep the smallest. */
const FACTS_HEIGHT = 5 * 64;
/** The 10 largest wallets holding more than this share of supply means a few sellers can sink the price. */
const TOP10_WARNING = 50;

const gtTone = (score: number) => (score >= 70 ? "good" : score >= 40 ? "warn" : "bad");

/** The address form under the page title, for every state before a token is found. */
function TokenEntry(props: Omit<ComponentProps<typeof AddressEntry>, "destination">) {
  return (
    <>
      <PageHeader title="Token check" />
      <AddressEntry destination="token" {...props} />
    </>
  );
}

async function TokenCheck({ searchParams }: Pick<PageProps<"/token">, "searchParams">) {
  const { mint, vs } = await searchParams;
  if (typeof mint !== "string" || !mint) {
    return (
      <TokenEntry
        icon="ShieldBulk"
        title="Check a Solana token"
        text="Paste a Solana token's address and I will show whether it can be frozen, whether more can be made, who holds it and how safe it scores."
      />
    );
  }
  if (!isAddress(mint)) return <TokenEntry icon="AlertTriangleBulk" title="This is not a Solana address" tone="warn" />;
  if (await overRequestLimit()) return <TokenEntry icon="AlertTriangleBulk" title="Too many checks. Wait a minute and try again" tone="warn" />;

  const token = await findToken(mint);
  if (token.status !== "found") {
    return token.status === "untracked" ? (
      <TokenEntry icon="AlertTriangleBulk" title="CoinGecko does not track this token" tone="warn" />
    ) : (
      <TokenEntry
        icon="AlertTriangleBulk"
        title="Token data is unavailable right now"
        text="CoinGecko did not answer this time, so I cannot tell what it knows about this token. Try again in a minute."
        tone="warn"
      />
    );
  }
  const { info, market } = token;
  const name = info?.name ?? market!.name;
  const symbol = info?.symbol ?? market!.symbol;
  const inputs = getSafetyInputs([mint]).then((byMint) => byMint[mint]);
  const safety = inputs.then((found): Safety => scoreSafety(found, null));
  const topHolders = getTopHolders(mint, TOP_HOLDERS);
  const holderHistory = getHolderHistory(mint);
  const shares = info?.holderShares ?? null;
  const coinId = info?.coinId ?? market?.coinId ?? null;
  const priceHistory = orNull(getTokenPriceHistory(mint));
  const coin = coinId ? orNull(getCoinDetails([coinId]).then((byId) => byId[coinId])) : Promise.resolve(null);
  const swapFlow = orNull(getSwapFlow(mint));
  /** The size floor comes from the day's volume, so without the swap flow the large trades cannot be chosen fairly. */
  const largeTrades = swapFlow.then(async (flow) => {
    if (!flow) return null;
    const floorUsd = largeTradeFloor(flow.volume24hUsd);
    const trades = await orNull(getLargeTrades(mint, floorUsd));
    return trades && { floorUsd, trades };
  });
  const events = coinId ? orNull(getCoinEvents(coinId)) : Promise.resolve(null);
  /** With no coin id, either CoinGecko does not list the token or its record could not be read; the text says which. */
  const unlisted = (what: string) => (token.infoFailed ? "Its CoinGecko record could not be read right now" : `CoinGecko does not list it, so it has no ${what}`);

  const other = typeof vs === "string" && vs && vs !== mint ? vs : null;
  const comparison = other && isAddress(other) ? weighAgainst({ symbol, info, inputs }, other) : null;

  return (
    <StageProvider key={`${mint}:${other ?? ""}`} stages={comparison ? [...STAGES, WEIGH_STAGE] : STAGES}>
      <PageHeader title={`${name} (${symbol})`}>
        <StageTrace />
      </PageHeader>
      <AddressBar label="Token check" address={mint} copyLabel={`${symbol} mint`} destination="token" logo={{ imageUrl: info?.imageUrl ?? null, symbol }} />
      <div className={grid.stats}>
        <LoadBlock stage="safety" height={STAT_CARD_HEIGHT} load={safety}>
          {(score) => (
            <StatCard
              icon="ShieldBulk"
              title="Solwise safety"
              info={INFO.safety}
              value={score.score === null ? undefined : `${score.score}%`}
              tag={{ label: score.band.label, tone: score.band.tone }}
              empty="Not scored"
              sentence={
                score.score === null
                  ? "Too few figures could be read to score it. The parts that were read are below."
                  : `Scored from ${listWords(score.parts.filter((part) => part.score !== null).map((part) => part.label.toLowerCase()))}. The breakdown is below.`
              }
            />
          )}
        </LoadBlock>
        <StatCard
          icon="WalletBulk"
          title="Holders"
          info={INFO.holders}
          value={info?.holders == null ? undefined : formatAmount(info.holders)}
          unit="wallets"
          tag={shares ? { label: `Top 10 hold ${formatPercent(shares.top10)}`, tone: shares.top10 > TOP10_WARNING ? "warn" : "good" } : undefined}
          empty={token.infoFailed ? "Unavailable" : "Not counted"}
          sentence={
            shares
              ? `The 10 largest wallets hold ${formatPercent(shares.top10)} of the supply; the next 30 hold ${formatPercent(shares.next10 + shares.next20)}.`
              : token.infoFailed
                ? "CoinGecko's holder count could not be read right now."
                : "CoinGecko has not counted how the supply is spread."
          }
        />
        <StatCard
          icon="CurrencyDollarBulk"
          title="Price"
          info={INFO.price}
          value={market?.priceUsd == null ? undefined : formatPrice(market.priceUsd)}
          tag={info?.gtScore == null ? undefined : { label: `GT score ${Math.round(info.gtScore)}`, tone: gtTone(info.gtScore) }}
          empty="No price"
          sentence={market?.fdvUsd ? `All of it is worth ${formatUsd(market.fdvUsd)} at this price.` : "What all of it is worth is not known."}
        />
      </div>
      <div className={grid.pair}>
        <Panel icon="ShieldBulk" title="The plain facts" info={INFO.facts}>
          <LoadBlock waitsFor="safety" height={FACTS_HEIGHT} fit="grow" load={inputs}>
            {(found) => <FactList facts={tokenFacts(info, found.powers, token.infoFailed)} />}
          </LoadBlock>
        </Panel>
        <Panel icon="ListBulk" title="Safety breakdown" info={INFO.breakdown}>
          <LoadBlock waitsFor="safety" height={FACTS_HEIGHT} fit="grow" load={safety}>
            {(score) => <SafetyBreakdown safety={score} />}
          </LoadBlock>
        </Panel>
      </div>
      <div className={grid.pair}>
        <Panel icon="ChartLineBulk" title="Price, last 30 days" info={INFO.chart}>
          <LoadBlock stage="price" height={LINE_CHART_HEIGHT} phoneHeight={LINE_CHART_PHONE_HEIGHT} fit="fill" load={priceHistory}>
            {(points) => {
              if (!points) return <EmptyState icon="AlertTriangleBulk">Its price history is unavailable right now</EmptyState>;
              if (points.length < 2) return <EmptyState icon="ChartLineBulk">No price history for it yet</EmptyState>;
              const prices = points.map((point) => point.value);
              return (
                <LineChart
                  description={`${symbol}'s closing price in dollars each day over the last 30 days`}
                  points={points}
                  ticks={niceTicks(Math.min(...prices), Math.max(...prices)).map((value) => ({ value, label: formatPrice(value) }))}
                />
              );
            }}
          </LoadBlock>
        </Panel>
        <Panel icon="ArrowsExchangeBulk" title="Large trades, last 7 days" info={INFO.trades}>
          <LoadBlock stage="trades" height={TRADE_LIST_HEIGHT} fit="fill" load={largeTrades}>
            {(found) =>
              found ? (
                <TradeList trades={found.trades} symbol={symbol} floorUsd={found.floorUsd} />
              ) : (
                <EmptyState icon="AlertTriangleBulk">Its trades are unavailable right now</EmptyState>
              )
            }
          </LoadBlock>
        </Panel>
      </div>
      <div className={grid.pair}>
        <Panel icon="CrownBulk" title="From its peak" info={INFO.peak}>
          <LoadBlock waitsFor="price" height={SWAP_FLOW_HEIGHT} fit="fill" load={coin}>
            {(details) => {
              const facts = details ? peakFacts(details) : [];
              if (facts.length) return <FactList facts={facts} />;
              if (coinId && details === null) return <EmptyState icon="AlertTriangleBulk">Its price record is unavailable right now</EmptyState>;
              return (
                <EmptyState icon="CrownBulk">{coinId ? "CoinGecko has no price record for it" : unlisted("price record")}</EmptyState>
              );
            }}
          </LoadBlock>
        </Panel>
        <Panel icon="ScaleBulk" title="Buys and sells" info={INFO.flow}>
          <LoadBlock waitsFor="trades" height={SWAP_FLOW_HEIGHT} fit="fill" load={swapFlow}>
            {(flow) =>
              !flow ? (
                <EmptyState icon="AlertTriangleBulk">Its swaps are unavailable right now</EmptyState>
              ) : flow.pools ? (
                <SwapFlow windows={flow.windows} />
              ) : (
                <EmptyState icon="ScaleBulk">No listed pool trades it</EmptyState>
              )
            }
          </LoadBlock>
        </Panel>
      </div>
      <div className={grid.pair}>
        <Panel icon="WalletBulk" title="Largest holders" info={INFO.top}>
          <LoadBlock stage="holders" height={RANKED_BARS_HEIGHT} fit="fill" load={orNull(topHolders)}>
            {(holders) =>
              holders === null ? (
                <EmptyState icon="AlertTriangleBulk">Its holders are unavailable right now</EmptyState>
              ) : holders.length ? (
                <RankedBars
                  description={`The ${holders.length} largest holders of ${symbol} by share of supply`}
                  labelHeading="Wallet"
                  valueHeading="Share"
                  rows={holders.map((holder) => ({
                    id: holder.address,
                    label: holder.label ?? shortAddress(holder.address),
                    detail: holder.valueUsd === null ? undefined : formatUsd(holder.valueUsd),
                    value: holder.share,
                    display: formatPercent(holder.share),
                  }))}
                />
              ) : (
                <EmptyState icon="WalletBulk">CoinGecko lists no holders for it yet</EmptyState>
              )
            }
          </LoadBlock>
        </Panel>
        <Panel icon="ChartLineBulk" title="Holders, last 30 days" info={INFO.history}>
          <LoadBlock waitsFor="holders" height={LINE_CHART_HEIGHT} phoneHeight={LINE_CHART_PHONE_HEIGHT} fit="fill" load={orNull(holderHistory)}>
            {(points) => {
              if (!points) return <EmptyState icon="AlertTriangleBulk">Its holder history is unavailable right now</EmptyState>;
              if (points.length < 2) return <EmptyState icon="ChartLineBulk">No holder history yet</EmptyState>;
              const counts = points.map((point) => point.value);
              return (
                <LineChart
                  description={`Wallets holding ${symbol} each day over the last 30 days`}
                  unit="wallets"
                  points={points}
                  ticks={niceTicks(Math.min(...counts), Math.max(...counts)).map((value) => ({ value, label: formatAmount(value) }))}
                />
              );
            }}
          </LoadBlock>
        </Panel>
      </div>
      <Panel icon="NewsBulk" title="Recent events" info={INFO.events}>
        <LoadBlock stage="events" height={NEWS_LIST_HEIGHT} load={events}>
          {(found) => <EventList events={found ?? []} empty={!coinId ? unlisted("events") : found ? "No events for it yet" : "Its events are unavailable right now"} />}
        </LoadBlock>
      </Panel>
      <WeighPanel mint={mint} symbol={symbol} other={other} sameToken={vs === mint} comparison={comparison} />
    </StageProvider>
  );
}

export default function TokenPage({ searchParams }: PageProps<"/token">) {
  return (
    <Suspense
      fallback={
        <>
          <PageHeader title="Token check" />
          <BlockSkeleton height={380} />
        </>
      }
    >
      <TokenCheck searchParams={searchParams} />
    </Suspense>
  );
}
