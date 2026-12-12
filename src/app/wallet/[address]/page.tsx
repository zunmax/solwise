import { ChartColumnIcon, Coins01Icon, Exchange01Icon, PiggyBankIcon, Wallet01Icon, Alert02Icon } from "@hugeicons/core-free-icons";
import type { Metadata } from "next";
import { Suspense } from "react";
import { BarChart } from "@/components/charts/BarChart";
import { changeTone } from "@/components/dashboard/Badge";
import { EmptyState } from "@/components/dashboard/EmptyState";
import { ExitTable, HoldingsTable } from "@/components/dashboard/HoldingsTable";
import { IdleTable } from "@/components/dashboard/IdleTable";
import grid from "@/components/dashboard/PageGrid.module.css";
import type { Info } from "@/components/dashboard/InfoButton";
import { Panel } from "@/components/dashboard/Panel";
import { StatCard } from "@/components/dashboard/StatCard";
import { LoadingBar } from "@/components/loading/LoadingBar";
import { BlockSkeleton, StatsSkeleton } from "@/components/loading/Skeletons";
import { StagePanel } from "@/components/loading/StagePanel";
import { StageBar, StageProvider, type Stage } from "@/components/loading/Stages";
import { PageHeader } from "@/components/shell/PageHeader";
import { WalletProblem } from "@/components/shell/WalletProblem";
import { WalletSearch } from "@/components/shell/WalletSearch";
import { niceTicks } from "@/lib/chartScale";
import { formatAmount, formatPercent, formatPrice, formatUsd } from "@/lib/format";
import { SAFETY_METHOD } from "@/lib/yieldFinder";
import { getIdleSuggestions } from "@/server/earn/idle";
import { getHoldings, getSellableByMint, holdingsCapped, MAX_HOLDINGS, totalValueUsd, type Holding } from "@/server/holdings";
import { openWallet } from "./openWallet";

export const metadata: Metadata = { title: "Holdings" };

const STAGES: Stage[] = [
  { id: "balances", label: "Balances", source: "CoinGecko wallet balances" },
  { id: "idle", label: "Idle money", source: "Solwise yield finder" },
  { id: "exit", label: "Exit depth", source: "CoinGecko tickers" },
];
const CHART_HOLDINGS = 12;

const PRICE_METHOD =
  "The coin's market price is used when it is under 15 minutes old; otherwise the token's onchain pool price. Lookalike tokens copy a well-known symbol and its price, so their value is left out.";

const INFO = {
  value: {
    about: `What the tokens in this wallet are worth now, and how that changed over 24 hours. The ${MAX_HOLDINGS} largest holdings are read; a "+" after the count means the wallet holds more, each worth less than the smallest shown.`,
    method: PRICE_METHOD,
  },
  risks: {
    about: "Tokens whose issuer can freeze them in your wallet, and unlisted tokens that copy a well-known coin's symbol (lookalikes).",
    method: "Freeze powers are read from each token's mint account on Solana. A lookalike is an unlisted token that uses the symbol of one of the 250 largest coins.",
  },
  exit: {
    about: "How much of this wallet could actually be sold before each token's price falls 2%. A token can be worth a lot on paper and still be hard to sell.",
    method: "For listed coins: the 2% sell depth of every usable exchange market. For unlisted tokens: the share of the largest pool's reserves that moves its price 2%. The 25 largest holdings worth $1 or more are checked. This is Solwise's own estimate.",
  },
  chart: {
    about: "The wallet's 12 largest holdings by value. Hover a bar to see the amount and price.",
    method: PRICE_METHOD,
  },
  tokens: {
    about: "Every token in the wallet with its amount, price, value, 24-hour change and the issuer's powers. Copy any mint address to look it up yourself.",
    method: `${PRICE_METHOD} Issuer powers marked "unknown" could not be confirmed from the chain.`,
  },
  idle: {
    about:
      "Stablecoins, SOL and BTC in this wallet that earn nothing as held, each with the highest-yield option of the same exposure that passes the yield finder's Safe rule, and what it would pay on this balance in a year. Staking tokens and yield-bearing dollars already earn, so they are left out.",
    method: `${SAFETY_METHOD} The yearly figure is the balance times the option's yield; it is an estimate and changes with the rate. Balances under $10 are left out.`,
  },
  exitTable: {
    about: "For each checked token, its value and how much of it could be sold before its price falls 2%.",
    method: "Green means it could all be sold, amber at least half, red less than half. This is Solwise's own estimate.",
  },
} satisfies Record<string, Info>;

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
  if (problem) return <WalletProblem title="Holdings" message={problem} address={address} />;

  const holdings = getHoldings(address);
  const sellable = getSellableByMint(address);
  const withSellable = Promise.all([holdings, sellable]);
  const idle = holdings.then(getIdleSuggestions);

  return (
    <StageProvider stages={STAGES}>
      <PageHeader title="Holdings">
        <WalletSearch initialAddress={address} />
      </PageHeader>
      <StageBar />
      <div className={grid.stats}>
        <Suspense fallback={<BlockSkeleton height={176} />}>
          <StagePanel stage="balances" load={Promise.all([holdings, holdingsCapped(address)])}>
            {([items, capped]) => {
              const change = walletChange24h(items);
              const lookalikes = items.filter((holding) => holding.isLookalike).length;
              return (
                <StatCard
                  icon={Wallet01Icon}
                  title="Wallet value"
                  note="Last 24 hours"
                  info={INFO.value}
                  badge={change === null ? undefined : { label: formatPercent(change, true), tone: changeTone(change) }}
                  metrics={[
                    { value: formatUsd(totalValueUsd(items)), label: "Value" },
                    { value: `${items.length - lookalikes}${capped ? "+" : ""}`, label: "Tokens" },
                  ]}
                />
              );
            }}
          </StagePanel>
        </Suspense>
        <Suspense fallback={<BlockSkeleton height={176} />}>
          <StagePanel stage="balances" load={holdings}>
            {(items) => {
              const lookalikes = items.filter((holding) => holding.isLookalike).length;
              const canFreeze = items.filter((holding) => holding.powers?.canFreeze === "yes").length;
              return (
                <StatCard
                  icon={Alert02Icon}
                  title="Token risks"
                  note="Lookalikes are left out of value"
                  info={INFO.risks}
                  badge={{ label: `${lookalikes} lookalike${lookalikes === 1 ? "" : "s"}`, tone: lookalikes ? "bad" : "good" }}
                  metrics={[
                    { value: String(canFreeze), label: "Freezable" },
                    { value: String(lookalikes), label: "Lookalikes" },
                  ]}
                />
              );
            }}
          </StagePanel>
        </Suspense>
        <Suspense fallback={<BlockSkeleton height={176} />}>
          <StagePanel stage="exit" load={withSellable}>
            {([items, byMint]) => {
              const total = totalValueUsd(items);
              const sellableTotal = Object.values(byMint).reduce((sum, value) => sum + value, 0);
              return (
                <StatCard
                  icon={Exchange01Icon}
                  title="Exit value"
                  note="Within a 2% drop"
                  info={INFO.exit}
                  badge={total > 0 ? { label: `${formatPercent((sellableTotal / total) * 100)} of wallet`, tone: "brand" } : undefined}
                  metrics={[
                    { value: formatUsd(sellableTotal), label: "Sellable" },
                    { value: String(Object.keys(byMint).length), label: "Checked" },
                  ]}
                />
              );
            }}
          </StagePanel>
        </Suspense>
      </div>
      <Panel icon={PiggyBankIcon} title="Idle money" info={INFO.idle}>
        <Suspense fallback={<BlockSkeleton height={44 + 64 * 3.5} />}>
          <StagePanel stage="idle" load={idle}>
            {(suggestions) =>
              suggestions.length ? (
                <IdleTable suggestions={suggestions} />
              ) : (
                <EmptyState icon={PiggyBankIcon}>No idle stablecoins, SOL or BTC in this wallet</EmptyState>
              )
            }
          </StagePanel>
        </Suspense>
      </Panel>
      <Panel icon={ChartColumnIcon} title="Holdings by value" info={INFO.chart}>
        <Suspense fallback={<BlockSkeleton height={360} />}>
          <StagePanel stage="balances" load={holdings}>
            {(items) => {
              const charted = items.filter((holding) => !holding.isLookalike && (holding.valueUsd ?? 0) > 0).slice(0, CHART_HOLDINGS);
              if (!charted.length) return <EmptyState icon={ChartColumnIcon}>No priced tokens yet</EmptyState>;
              return (
                <BarChart
                  description={`Value of the ${charted.length} largest holdings`}
                  ticks={niceTicks(0, charted[0].valueUsd!).map((value) => ({ value, label: formatUsd(value) }))}
                  bars={charted.map((holding) => ({
                    id: holding.mint,
                    label: holding.symbol,
                    value: holding.valueUsd!,
                    tooltip: {
                      title: formatUsd(holding.valueUsd!),
                      lines: [
                        `${formatAmount(holding.amount)} ${holding.symbol}`,
                        holding.priceUsd === null ? "No price" : `Price ${formatPrice(holding.priceUsd)}`,
                      ],
                    },
                  }))}
                />
              );
            }}
          </StagePanel>
        </Suspense>
      </Panel>
      <Panel icon={Coins01Icon} title="Tokens" info={INFO.tokens}>
        <Suspense fallback={<BlockSkeleton height={44 + 64 * 8.5} />}>
          <StagePanel stage="balances" load={holdings}>
            {(items) =>
              items.length ? <HoldingsTable holdings={items} /> : <EmptyState icon={Coins01Icon}>No tokens in this wallet</EmptyState>
            }
          </StagePanel>
        </Suspense>
      </Panel>
      <Panel icon={Exchange01Icon} title="Exit value" info={INFO.exitTable}>
        <Suspense fallback={<BlockSkeleton height={44 + 64 * 8.5} />}>
          <StagePanel stage="exit" load={withSellable}>
            {([items, byMint]) => <ExitTable holdings={items} sellable={byMint} />}
          </StagePanel>
        </Suspense>
      </Panel>
    </StageProvider>
  );
}

export default function HoldingsPage({ params }: PageProps<"/wallet/[address]">) {
  return (
    <Suspense
      fallback={
        <>
          <PageHeader title="Holdings" />
          <LoadingBar label={STAGES[0].label} />
          <StatsSkeleton />
          <BlockSkeleton height={480} />
        </>
      }
    >
      <HoldingsSection params={params} />
    </Suspense>
  );
}
