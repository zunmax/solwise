import type { Metadata } from "next";
import { Suspense } from "react";
import { RankedBars } from "@/components/charts/RankedBars";
import { ActivityList, type ActivityRow } from "@/components/dashboard/ActivityList";
import { EmptyState } from "@/components/dashboard/EmptyState";
import { ExitTable, HoldingsTable } from "@/components/dashboard/HoldingsTable";
import { IdleTable } from "@/components/dashboard/IdleTable";
import grid from "@/components/dashboard/PageGrid.module.css";
import type { Info } from "@/components/dashboard/InfoButton";
import { Panel } from "@/components/dashboard/Panel";
import { PnlTable } from "@/components/dashboard/PnlTable";
import { changeTag, StatCard } from "@/components/dashboard/StatCard";
import { ACTIVITY_LIST_HEIGHT, RANKED_BARS_HEIGHT, STAT_CARD_HEIGHT, tableHeight } from "@/components/loading/blockHeights";
import { LoadBlock } from "@/components/loading/LoadBlock";
import { BlockSkeleton, StatsSkeleton } from "@/components/loading/Skeletons";
import { StageTrace } from "@/components/loading/StageTrace";
import { StageProvider, type Stage } from "@/components/loading/Stages";
import { PageHeader } from "@/components/shell/PageHeader";
import { WalletProblem } from "@/components/shell/WalletProblem";
import { formatAmount, formatDateTime, formatPercent, formatPrice, formatTokenAmount, formatUsd, shortAddress } from "@/lib/format";
import { orNull } from "@/server/dataFailure";
import { ACTIVITY_DAYS, getWalletActivity, type WalletSwap, type WalletTransfer } from "@/server/coingecko/walletActivity";
import { getWalletPnl } from "@/server/coingecko/walletPnl";
import { getIdleSuggestions } from "@/server/earn/idle";
import { getHoldings, getSellableByMint, holdingsCapped, MAX_HOLDINGS, totalValueUsd, type Holding } from "@/server/holdings";
import { openWallet } from "./openWallet";

export const metadata: Metadata = { title: "Holdings" };

const STAGES: Stage[] = [
  { id: "balances", label: "Balances", source: "CoinGecko wallet balances" },
  { id: "idle", label: "Idle money", source: "Solwise yield finder" },
  { id: "exit", label: "Exit depth", source: "CoinGecko tickers" },
  { id: "pnl", label: "Profit and loss", source: "CoinGecko wallet profit and loss" },
  { id: "activity", label: "Recent activity", source: "CoinGecko wallet swaps and transfers" },
];
const CHART_HOLDINGS = 12;

const PRICE_METHOD =
  "Uses the market price when it is under 15 minutes old, otherwise the price in the token's trading pool. Lookalike tokens are left out of the value.";

const INFO = {
  value: {
    about: `What the tokens in this wallet are worth now, and how that changed in 24 hours. Only the ${MAX_HOLDINGS} largest are read; a "+" means there are more.`,
    method: PRICE_METHOD,
  },
  risks: {
    about: "Tokens whose issuer can freeze them in your wallet, and unlisted tokens that copy a well-known coin's symbol (lookalikes).",
    method: "Freeze powers are read from each token's mint account on Solana. A lookalike is an unlisted token that uses the symbol of one of the 250 largest coins.",
  },
  exit: {
    about: "How much of this wallet could be sold before prices fall 2%. A token can be worth a lot on paper and still be hard to sell.",
    method: "Uses exchange order books for listed coins and the biggest pool for other tokens. The 25 largest holdings worth $1 or more are checked. This is Solwise's own estimate.",
  },
  chart: {
    about: "The wallet's 12 largest holdings by value. Hover a bar to see the amount and price.",
    method: PRICE_METHOD,
  },
  tokens: {
    about: "Every token in the wallet with its amount, price, value, 24-hour change and what its issuer can do.",
    method: `${PRICE_METHOD} Issuer powers marked "unknown" could not be confirmed from the chain.`,
  },
  idle: {
    about: "Stablecoins, SOL and BTC that earn nothing as they sit, each with the best Safe way to earn on it and what that would pay in a year.",
    method: "The yearly figure is the balance times the yield, so it changes when the rate does. Balances under $10 are left out.",
  },
  exitTable: {
    about: "For each checked token, its value and how much of it could be sold before its price falls 2%.",
    method: "Green means it could all be sold, amber at least half, red less than half. This is Solwise's own estimate.",
  },
  pnl: {
    about: "What this wallet made or lost on each token it traded on Solana: on what it sold, and on what it still holds at today's price.",
    method:
      "CoinGecko works this out from the wallet's swaps over all time. Tokens that arrived by transfer, airdrop or staking have no buy price, so their gains can look larger than they were.",
  },
  swaps: {
    about: `Every swap this wallet made on a Solana DEX in the last ${ACTIVITY_DAYS} days, newest first, with what it was worth then.`,
    method: "From CoinGecko's onchain data. The latest 100 are shown.",
  },
  transfers: {
    about: `Tokens this wallet sent or received in the last ${ACTIVITY_DAYS} days, newest first, valued at today's price.`,
    method: "From CoinGecko's onchain data. The latest 100 are read; transfers worth under $1 are left out, and so is each token movement inside a swap listed beside it.",
  },
} satisfies Record<string, Info>;

const swapRow = (swap: WalletSwap): ActivityRow => ({
  id: swap.id,
  title: `Swapped ${formatTokenAmount(swap.sold.amount)} ${swap.sold.symbol} for ${formatTokenAmount(swap.bought.amount)} ${swap.bought.symbol}`,
  meta: formatDateTime(swap.time),
  badge: swap.valueUsd === null ? undefined : { label: formatUsd(swap.valueUsd), tone: "neutral" },
});

const transferRow = (transfer: WalletTransfer): ActivityRow => ({
  id: transfer.id,
  title: `${transfer.direction === "in" ? "Received" : "Sent"} ${formatTokenAmount(transfer.moved.amount)} ${transfer.moved.symbol}`,
  meta: `${formatDateTime(transfer.time)} · ${transfer.direction === "in" ? "from" : "to"} ${shortAddress(transfer.counterparty)}`,
  badge: transfer.valueUsd === null ? undefined : { label: formatUsd(transfer.valueUsd), tone: transfer.direction === "in" ? "good" : "neutral" },
});

/** Value-weighted change of the holdings that have both a value and a 24h change. */
function walletChange24h(holdings: Holding[]): number | null {
  let now = 0;
  let dayAgo = 0;
  for (const holding of holdings) {
    if (holding.isLookalike || holding.valueUsd === null || holding.change24h === null) continue;
    now += holding.valueUsd;
    dayAgo += holding.valueUsd / (1 + holding.change24h / 100);
  }
  return dayAgo > 0 ? (now / dayAgo - 1) * 100 : null;
}

async function HoldingsSection({ params }: Pick<PageProps<"/wallet/[address]">, "params">) {
  const { address, problem } = await openWallet(params);
  if (problem) return <WalletProblem title="Holdings" message={problem} />;

  const holdings = getHoldings(address);
  const sellable = getSellableByMint(address);
  const withSellable = Promise.all([holdings, sellable]);
  const idle = holdings.then(getIdleSuggestions);
  const activity = orNull(getWalletActivity(address));

  return (
    <StageProvider key={address} stages={STAGES}>
      <PageHeader title="Holdings">
        <StageTrace />
      </PageHeader>
      <div className={grid.stats}>
        <LoadBlock stage="balances" height={STAT_CARD_HEIGHT} load={Promise.all([holdings, holdingsCapped(address)])}>
          {([items, capped]) => {
            const change = walletChange24h(items);
            const lookalikes = items.filter((holding) => holding.isLookalike).length;
            return (
              <StatCard
                icon="WalletBulk"
                title="Wallet value"
                info={INFO.value}
                value={formatUsd(totalValueUsd(items))}
                tag={change === null ? undefined : changeTag(change)}
                sentence={`What its ${items.length - lookalikes}${capped ? "+" : ""} tokens are worth at today's prices, and the change in 24 hours. Lookalikes are left out.`}
              />
            );
          }}
        </LoadBlock>
        <LoadBlock stage="balances" height={STAT_CARD_HEIGHT} load={holdings}>
          {(items) => {
            const lookalikes = items.filter((holding) => holding.isLookalike).length;
            const canFreeze = items.filter((holding) => holding.powers?.canFreeze === "yes").length;
            const unchecked = items.filter((holding) => holding.powers?.canFreeze === "unknown").length;
            return (
              <StatCard
                icon="AlertTriangleBulk"
                title="Token risks"
                info={INFO.risks}
                value={String(canFreeze)}
                unit="can be frozen"
                tag={{ label: `${lookalikes} lookalike${lookalikes === 1 ? "" : "s"}`, tone: lookalikes ? "bad" : "good" }}
                sentence={`Tokens here whose issuer can freeze them${unchecked ? `; ${unchecked} could not be checked` : ""}. ${
                  lookalikes === 0 ? "No token copies a famous coin's symbol." : "Lookalikes copy a famous coin's symbol and are left out of the value."
                }`}
              />
            );
          }}
        </LoadBlock>
        <LoadBlock stage="exit" height={STAT_CARD_HEIGHT} load={withSellable}>
          {([items, byMint]) => {
            const total = totalValueUsd(items);
            const sellableTotal = Object.values(byMint).reduce((sum, value) => sum + value, 0);
            const checked = Object.keys(byMint).length;
            return (
              <StatCard
                icon="ArrowsExchangeBulk"
                title="Exit value"
                term="exitValue"
                info={INFO.exit}
                value={formatUsd(sellableTotal)}
                unit="sellable"
                tag={total > 0 ? { label: `${formatPercent((sellableTotal / total) * 100)} of wallet`, tone: "brand" } : undefined}
                sentence={`How much of the ${checked} checked ${checked === 1 ? "token" : "tokens"} could be sold before prices fall 2%.`}
              />
            );
          }}
        </LoadBlock>
      </div>
      <Panel icon="MoneybagBulk" title="Idle money" info={INFO.idle} term="idle">
        <LoadBlock stage="idle" height={tableHeight(3.5)} load={idle}>
          {(suggestions) =>
            suggestions.length ? (
              <IdleTable suggestions={suggestions} />
            ) : (
              <EmptyState icon="MoneybagBulk">No idle stablecoins, SOL or BTC in this wallet</EmptyState>
            )
          }
        </LoadBlock>
      </Panel>
      <Panel icon="ListBulk" title="Holdings by value" info={INFO.chart}>
        <LoadBlock stage="balances" height={RANKED_BARS_HEIGHT} load={holdings}>
          {(items) => {
            const charted = items.filter((holding) => !holding.isLookalike && (holding.valueUsd ?? 0) > 0).slice(0, CHART_HOLDINGS);
            if (!charted.length) return <EmptyState icon="ListBulk">No priced tokens yet</EmptyState>;
            return (
              <RankedBars
                description={`Value of the ${charted.length} largest holdings`}
                labelHeading="Token"
                valueHeading="Value"
                rows={charted.map((holding) => ({
                  id: holding.mint,
                  label: holding.symbol,
                  detail:
                    holding.priceUsd === null
                      ? `${formatAmount(holding.amount)} ${holding.symbol}`
                      : `${formatAmount(holding.amount)} at ${formatPrice(holding.priceUsd)}`,
                  value: holding.valueUsd!,
                  display: formatUsd(holding.valueUsd!),
                }))}
              />
            );
          }}
        </LoadBlock>
      </Panel>
      <Panel icon="CurrencyDollarBulk" title="Tokens" info={INFO.tokens}>
        <LoadBlock stage="balances" height={tableHeight(8.5)} load={holdings}>
          {(items) =>
            items.length ? <HoldingsTable holdings={items} /> : <EmptyState icon="CurrencyDollarBulk">No tokens in this wallet</EmptyState>
          }
        </LoadBlock>
      </Panel>
      <Panel icon="ArrowsExchangeBulk" title="Exit value" info={INFO.exitTable}>
        <LoadBlock stage="exit" height={tableHeight(8.5)} load={withSellable}>
          {([items, byMint]) => <ExitTable holdings={items} sellable={byMint} />}
        </LoadBlock>
      </Panel>
      <Panel icon="ReceiptDollarBulk" title="Profit and loss" info={INFO.pnl}>
        <LoadBlock stage="pnl" height={tableHeight(8.5)} load={getWalletPnl(address)}>
          {(pnl) => <PnlTable pnl={pnl} />}
        </LoadBlock>
      </Panel>
      <div className={grid.pair}>
        <Panel icon="ArrowsExchangeBulk" title={`Swaps, last ${ACTIVITY_DAYS} days`} info={INFO.swaps}>
          <LoadBlock stage="activity" height={ACTIVITY_LIST_HEIGHT} load={activity}>
            {(found) =>
              !found ? (
                <EmptyState icon="AlertTriangleBulk">Its swaps are unavailable right now</EmptyState>
              ) : found.swaps.length ? (
                <ActivityList rows={found.swaps.map(swapRow)} />
              ) : (
                <EmptyState icon="ArrowsExchangeBulk">No swaps in the last {ACTIVITY_DAYS} days</EmptyState>
              )
            }
          </LoadBlock>
        </Panel>
        <Panel icon="WalletBulk" title={`Transfers, last ${ACTIVITY_DAYS} days`} info={INFO.transfers}>
          <LoadBlock waitsFor="activity" height={ACTIVITY_LIST_HEIGHT} load={activity}>
            {(found) =>
              !found ? (
                <EmptyState icon="AlertTriangleBulk">Its transfers are unavailable right now</EmptyState>
              ) : found.transfers.length ? (
                <ActivityList rows={found.transfers.map(transferRow)} />
              ) : (
                <EmptyState icon="WalletBulk">No transfers of $1 or more in the last {ACTIVITY_DAYS} days</EmptyState>
              )
            }
          </LoadBlock>
        </Panel>
      </div>
    </StageProvider>
  );
}

export default function HoldingsPage({ params }: PageProps<"/wallet/[address]">) {
  return (
    <Suspense
      fallback={
        <>
          <PageHeader title="Holdings" />
          <StatsSkeleton />
          <BlockSkeleton height={480} />
        </>
      }
    >
      <HoldingsSection params={params} />
    </Suspense>
  );
}
