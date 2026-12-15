import { isAddress } from "@solana/kit";
import type { Metadata } from "next";
import { Suspense } from "react";
import { LineChart } from "@/components/charts/LineChart";
import { RankedBars } from "@/components/charts/RankedBars";
import { CopyAddress } from "@/components/dashboard/CopyAddress";
import { EmptyState } from "@/components/dashboard/EmptyState";
import { FactList, type Fact } from "@/components/dashboard/FactList";
import type { Info } from "@/components/dashboard/InfoButton";
import { EventList, TradeList } from "@/components/dashboard/MarketLists";
import grid from "@/components/dashboard/PageGrid.module.css";
import { Panel } from "@/components/dashboard/Panel";
import { SafetyBreakdown } from "@/components/dashboard/SafetyBreakdown";
import { StatCard } from "@/components/dashboard/StatCard";
import { SwapFlow } from "@/components/dashboard/SwapFlow";
import { WeighRows } from "@/components/dashboard/WeighRows";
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
import { AddressEntry } from "@/components/shell/AddressEntry";
import { AddressSearch } from "@/components/shell/AddressSearch";
import { PageHeader } from "@/components/shell/PageHeader";
import { niceTicks } from "@/lib/chartScale";
import { formatAmount, formatDate, formatPercent, formatPrice, formatUsd, shortAddress } from "@/lib/format";
import { scoreSafety, type Safety, type SafetyInputs } from "@/lib/safety";
import { weighTokens, type WeighedToken } from "@/lib/weigh";
import { orNull, settled } from "@/server/dataFailure";
import { getCoinDetails, type CoinDetails } from "@/server/coingecko/coinDetails";
import { getCoinEvents } from "@/server/coingecko/insights";
import {
  getHolderHistory,
  getOnchainTokens,
  getTokenInfo,
  getTokenPriceHistory,
  getTopHolders,
  type OnchainToken,
  type TokenInfo,
} from "@/server/coingecko/onchainTokens";
import { getLargeTrades, getSwapFlow, LARGE_TRADE_FLOOR_RANGE_USD, largeTradeFloor } from "@/server/coingecko/tokenActivity";
import { getSafetyInputs } from "@/server/earn/tokenRisk";
import { overRequestLimit } from "@/server/requestLimit";
import type { TokenPowers } from "@/server/tokenPowers/types";
import styles from "./token.module.css";

export const metadata: Metadata = { title: "Token check" };

const STAGES: Stage[] = [
  { id: "safety", label: "Safety score", source: "CoinGecko markets, pools and prices; Solana mint account" },
  { id: "price", label: "Price history", source: "CoinGecko onchain candles and coin page" },
  { id: "trades", label: "Trades", source: "CoinGecko onchain pools and trades" },
  { id: "holders", label: "Holders", source: "CoinGecko top holders and holder history" },
  { id: "events", label: "Events", source: "CoinGecko coin insights" },
];

const WEIGH_STAGE: Stage = { id: "weigh", label: "Second token", source: "CoinGecko onchain token info and markets; Solana mint account" };
/** The header band and seven point rows of the token comparison. */
const WEIGH_HEIGHT = 44 + 7 * 84;

/** A token as Weigh up compares it, from its GeckoTerminal info and Solwise's safety inputs. */
function weighed(symbol: string, info: TokenInfo | null, inputs: SafetyInputs): WeighedToken {
  return {
    symbol,
    safetyScore: scoreSafety(inputs, null).score,
    holders: info?.holders ?? null,
    top10Share: info?.holderShares?.top10 ?? null,
    gtScore: info?.gtScore ?? null,
    exitLiquidityUsd: inputs.exitLiquidityUsd,
    canFreeze: inputs.powers?.canFreeze ?? null,
    canMint: inputs.powers?.canMint ?? null,
  };
}

const TOP_HOLDERS = 10;
/** The facts list and the safety breakdown hold five to seven rows of about 64px; their loaders keep the smallest. */
const FACTS_HEIGHT = 5 * 64;
/** A launch wallet holding more than this share can move the price on its own when it sells. */
const DEVELOPER_SHARE_WARNING = 10;
/** The 10 largest wallets holding more than this share of supply means a few sellers can sink the price. */
const TOP10_WARNING = 50;

const INFO = {
  safety: {
    about: "Solwise's own safety score for this token, the same one the yield finder gives the tokens it lists.",
    method:
      "Built from how steady its price was, how much of it can be sold, its size and age, how many people hold it, and whether its issuer can freeze or take tokens. Parts with no figure are left out.",
  },
  holders: { about: "How many wallets hold the token, and how much of the supply the largest ones hold.", method: "From CoinGecko's onchain token data. The shares count every wallet, exchanges and treasuries too." },
  price: { about: "The token's price from its most liquid pool, what all of it is worth, and GeckoTerminal's own score from 0 to 100." },
  facts: {
    about: "Plain yes-or-no checks: whether the issuer can freeze, make more or take back tokens, whether it can be sold, and how it launched.",
    method: "Issuer powers are read from the token's mint account on Solana. The honeypot check, launchpad progress and launch wallet's share come from GeckoTerminal.",
  },
  breakdown: { about: "Each part of Solwise's safety score and the figure behind it." },
  chart: { about: "Its closing price in dollars each day over the last 30 days, from CoinGecko's onchain pools. The last point is today's and still moving." },
  trades: {
    about: "Each swap of the token worth at least the amount shown over the last 7 days, newest first, with the wallet that made it.",
    method: `The amount is 1% of a day's trading across its pools, kept between ${formatUsd(LARGE_TRADE_FLOOR_RANGE_USD[0])} and ${formatUsd(LARGE_TRADE_FLOOR_RANGE_USD[1])}. CoinGecko lists up to 300 swaps and leaves out the ones it marks as unusual.`,
  },
  peak: {
    about: "Its highest and lowest prices on record, and how much of its full supply trades today.",
    method: "From CoinGecko's coin page. The share that trades is its market cap divided by its fully diluted value: the worth of every token that will ever exist.",
  },
  flow: {
    about: "How many swaps bought the token and how many sold it over the last 6 and 24 hours.",
    method:
      "Counted across its busiest pools whose other token CoinGecko lists. Counts say how often, not how much: one large sell can outweigh many small buys, so read them beside the large trades.",
  },
  events: { about: "Short notes CoinGecko writes about the token, such as an exploit, a launch or a large price move, each with its date." },
  top: { about: "The 10 wallets holding the most of this token, by share of the supply. A label marks a known wallet, such as an exchange." },
  history: { about: "How many wallets held the token each day over the last 30 days. A steady climb means more people are buying in." },
  weigh: {
    about: "Paste a second token's address to set the two side by side, point by point. Each beam tips toward the token that point favours; the points are not added up.",
    method: "Amounts within 10% of each other count as level. Issuer powers count only when the chain confirms them.",
  },
} satisfies Record<string, Info>;

const powerFact = (label: string, answer: TokenPowers[keyof TokenPowers] | undefined, yes: string, no: string, yesTone: Fact["tone"]): Fact =>
  answer === "yes"
    ? { label, value: "Yes", tone: yesTone, sentence: yes }
    : answer === "no"
      ? { label, value: "No", tone: "good", sentence: no }
      : { label, value: "Not known", tone: "neutral", sentence: "Solana's mint account could not confirm this either way." };

function tokenFacts(info: TokenInfo | null, powers: TokenPowers | null): Fact[] {
  const facts: Fact[] = [
    powerFact("Can it be frozen?", powers?.canFreeze, "The issuer can freeze it in any wallet, so you could be stopped from moving it.", "No one can freeze it in your wallet.", "bad"),
    powerFact("Can more be made?", powers?.canMint, "The issuer can make more, which can water down what you hold.", "No more can ever be made.", "warn"),
    powerFact("Can it be taken back?", powers?.canTakeBack, "The issuer can move or burn it in any wallet.", "No one can take it out of your wallet.", "bad"),
    info?.honeypot === true
      ? { label: "Can it be sold?", value: "No", tone: "bad", sentence: "GeckoTerminal found that it cannot be sold once bought: a honeypot." }
      : info?.honeypot === false
        ? { label: "Can it be sold?", value: "Yes", tone: "good", sentence: "GeckoTerminal's honeypot check found it can be sold." }
        : { label: "Can it be sold?", value: "Not checked", tone: "neutral", sentence: "GeckoTerminal has not run its honeypot check on it." },
    info?.verified
      ? { label: "Details verified?", value: "Yes", tone: "good", sentence: "GeckoTerminal checked its name, logo and links." }
      : { label: "Details verified?", value: "No", tone: "neutral", sentence: "Its name, logo and links are not checked, so they could copy another token's." },
  ];
  if (info?.launchpadProgress != null) {
    facts.push(
      info.launchpadProgress >= 100
        ? { label: "Launchpad", value: "Graduated", tone: "good", sentence: "It started on a launchpad and now trades in an open pool." }
        : { label: "Launchpad", value: `${formatPercent(info.launchpadProgress)} done`, tone: "warn", sentence: "It is still on a launchpad's bonding curve, with no open pool yet." },
    );
  }
  if (info?.developerShare != null) {
    facts.push({
      label: "Launch wallet holds",
      value: formatPercent(info.developerShare),
      tone: info.developerShare > DEVELOPER_SHARE_WARNING ? "warn" : "good",
      sentence:
        info.developerShare > DEVELOPER_SHARE_WARNING
          ? "The wallet that launched it still holds a large share and could sell it at once."
          : "The wallet that launched it holds only a small share.",
    });
  }
  return facts;
}

/** Below this share of its full supply trading, the tokens still to come weigh on the price. */
const LOW_CIRCULATING_SHARE = 50;
/** From this share on, nearly all of it already trades. */
const HIGH_CIRCULATING_SHARE = 90;

/** "34.5% above it" for a small rise, "12.3 times it" for a large one. */
const aboveLow = (changePercent: number) =>
  changePercent < 100 ? `${formatPercent(changePercent)} above it` : `${formatAmount(Math.round(changePercent / 10 + 10) / 10)} times it`;

function peakFacts({ allTimeHigh: high, allTimeLow: low, circulatingShare: share }: CoinDetails): Fact[] {
  const facts: Fact[] = [];
  if (high) {
    facts.push({
      label: "All-time high",
      value: formatPrice(high.priceUsd),
      tone: "neutral",
      sentence: `Reached on ${formatDate(high.time)}. ${high.changePercent > -1 ? "Today's price is at or near it." : `Today's price is ${formatPercent(-high.changePercent)} below it.`}`,
    });
  }
  if (low) {
    facts.push({
      label: "All-time low",
      value: formatPrice(low.priceUsd),
      tone: "neutral",
      sentence: `Reached on ${formatDate(low.time)}. ${low.changePercent < 1 ? "Today's price is at or near it." : `Today's price is ${aboveLow(low.changePercent)}.`}`,
    });
  }
  if (share !== null) {
    facts.push(
      share < LOW_CIRCULATING_SHARE
        ? {
            label: "Supply trading today",
            value: formatPercent(share),
            tone: "warn",
            sentence: "Most of it is not trading yet. As those tokens are released and sold, they can push the price down.",
          }
        : share >= HIGH_CIRCULATING_SHARE
          ? { label: "Supply trading today", value: formatPercent(share), tone: "good", sentence: "Nearly all of it already trades, so few new tokens are left to come." }
          : {
              label: "Supply trading today",
              value: formatPercent(share),
              tone: "neutral",
              sentence: "The rest is still to be released, and new tokens reaching the market can push the price down.",
            },
    );
  }
  return facts;
}

/** "a, b and c". */
const listWords = (words: string[]) => (words.length < 2 ? words.join("") : `${words.slice(0, -1).join(", ")} and ${words[words.length - 1]}`);

const gtTone =(score: number) => (score >= 70 ? "good" : score >= 40 ? "warn" : "bad");

function SearchBox() {
  return (
    <div className={styles.search}>
      <AddressSearch destination="token" />
    </div>
  );
}

type FoundToken = { status: "found"; info: TokenInfo | null; market: OnchainToken | null } | { status: "untracked" | "unavailable" };

/** CoinGecko's two records of a token. "untracked" only when both answered with nothing; a failed read is "unavailable". */
async function findToken(mint: string): Promise<FoundToken> {
  const [info, market] = await Promise.all([
    settled(getTokenInfo(mint)),
    settled(getOnchainTokens([mint]).then((tokens) => tokens[mint] ?? null)),
  ]);
  const found = { info: info.status === "ok" ? info.value : null, market: market.status === "ok" ? market.value : null };
  if (found.info || found.market) return { status: "found", ...found };
  return { status: info.status === "ok" && market.status === "ok" ? "untracked" : "unavailable" };
}

async function TokenCheck({ searchParams }: Pick<PageProps<"/token">, "searchParams">) {
  const { mint, vs } = await searchParams;
  if (typeof mint !== "string" || !mint) {
    return (
      <>
        <PageHeader title="Token check" />
        <AddressEntry
          icon="ShieldBulk"
          title="Check a Solana token"
          destination="token"
          text="Paste a Solana token's address and I will show whether it can be frozen, whether more can be made, who holds it and how safe it scores."
        />
      </>
    );
  }
  if (!isAddress(mint)) {
    return (
      <>
        <PageHeader title="Token check" />
        <AddressEntry icon="AlertTriangleBulk" title="This is not a Solana address" destination="token" tone="warn" />
      </>
    );
  }
  if (await overRequestLimit()) {
    return (
      <>
        <PageHeader title="Token check" />
        <AddressEntry icon="AlertTriangleBulk" title="Too many checks. Wait a minute and try again" destination="token" tone="warn" />
      </>
    );
  }

  const token = await findToken(mint);
  if (token.status !== "found") {
    return (
      <>
        <PageHeader title="Token check" />
        {token.status === "untracked" ? (
          <AddressEntry icon="AlertTriangleBulk" title="CoinGecko does not track this token" destination="token" tone="warn" />
        ) : (
          <AddressEntry
            icon="AlertTriangleBulk"
            title="Token data is unavailable right now"
            text="CoinGecko did not answer this time, so I cannot tell what it knows about this token. Try again in a minute."
            destination="token"
            tone="warn"
          />
        )}
      </>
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
  const largeTrades = swapFlow.then(async (flow) => {
    const floorUsd = largeTradeFloor(flow?.volume24hUsd ?? 0);
    const trades = await orNull(getLargeTrades(mint, floorUsd));
    return trades && { floorUsd, trades };
  });
  const events = coinId ? orNull(getCoinEvents(coinId)) : Promise.resolve(null);

  const other = typeof vs === "string" && vs && vs !== mint ? vs : null;
  const comparison =
    other && isAddress(other)
      ? Promise.all([inputs, getSafetyInputs([other]).then((byMint) => byMint[other]), findToken(other)]).then(([own, theirs, found]) => {
          if (found.status !== "found") return found.status;
          const otherSymbol = found.info?.symbol ?? found.market!.symbol;
          return { otherSymbol, points: weighTokens(weighed(symbol, info, own), weighed(otherSymbol, found.info, theirs)) };
        })
      : null;

  return (
    <StageProvider key={`${mint}:${other ?? ""}`} stages={comparison ? [...STAGES, WEIGH_STAGE] : STAGES}>
      <PageHeader title={`${name} (${symbol})`}>
        <StageTrace />
      </PageHeader>
      <p className={styles.subtitle}>
        Token check
        <CopyAddress address={mint} label={`${symbol} mint`} showAddress />
      </p>
      <SearchBox />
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
          empty="Not counted"
          sentence={
            shares
              ? `The 10 largest wallets hold ${formatPercent(shares.top10)} of the supply; the next 30 hold ${formatPercent(shares.next10 + shares.next20)}.`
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
          sentence={market?.marketCapUsd ? `All of it is worth ${formatUsd(market.marketCapUsd)} at this price.` : "What all of it is worth is not known."}
        />
      </div>
      <div className={grid.pair}>
        <Panel icon="ShieldBulk" title="The plain facts" info={INFO.facts}>
          <LoadBlock waitsFor="safety" height={FACTS_HEIGHT} fit="grow" load={inputs}>
            {(found) => <FactList facts={tokenFacts(info, found.powers)} />}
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
              if (!points || points.length < 2) return <EmptyState icon="ChartLineBulk">No price history for it yet</EmptyState>;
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
              return (
                <EmptyState icon="CrownBulk">{coinId ? "CoinGecko has no price record for it" : "CoinGecko does not list it, so it has no price record"}</EmptyState>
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
              holders?.length ? (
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
              if (!points || points.length < 2) return <EmptyState icon="ChartLineBulk">No holder history yet</EmptyState>;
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
          {(found) => <EventList events={found ?? []} empty={!coinId ? "CoinGecko does not list it, so it has no events" : found ? "No events for it yet" : "Its events are unavailable right now"} />}
        </LoadBlock>
      </Panel>
      <Panel icon="ScaleBulk" title="Weigh it against another token" info={INFO.weigh}>
        <AddressSearch destination="weigh-token" base={mint} />
        {other && !comparison && <EmptyState icon="AlertTriangleBulk">That is not a Solana address</EmptyState>}
        {comparison && (
          <LoadBlock stage="weigh" height={WEIGH_HEIGHT} fit="grow" load={comparison}>
            {(result) =>
              result === "untracked" ? (
                <EmptyState icon="AlertTriangleBulk">CoinGecko does not track that token</EmptyState>
              ) : result === "unavailable" ? (
                <EmptyState icon="AlertTriangleBulk">That token&apos;s data is unavailable right now</EmptyState>
              ) : (
                <WeighRows leftName={symbol} rightName={result.otherSymbol} points={result.points} />
              )
            }
          </LoadBlock>
        )}
      </Panel>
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
