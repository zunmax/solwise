import type { Metadata } from "next";
import { Suspense } from "react";
import grid from "@/components/dashboard/PageGrid.module.css";
import type { Info } from "@/components/dashboard/InfoButton";
import { Panel } from "@/components/dashboard/Panel";
import { SectionCard } from "@/components/dashboard/SectionCard";
import { StatCard } from "@/components/dashboard/StatCard";
import { BlockSkeleton } from "@/components/loading/Skeletons";
import { StagePanel } from "@/components/loading/StagePanel";
import { StageTrace } from "@/components/loading/StageTrace";
import { StageProvider, type Stage } from "@/components/loading/Stages";
import { PageHeader } from "@/components/shell/PageHeader";
import { WalletSearch } from "@/components/shell/WalletSearch";
import { formatPercent, formatUsd } from "@/lib/format";
import { getStablecoins } from "@/server/coingecko/listings";
import { getGlobalMarket } from "@/server/coingecko/market";
import { SENTIMENT } from "@/components/dashboard/sentiment";
import styles from "./overview.module.css";

export const metadata: Metadata = { title: "Overview" };

const STAGES: Stage[] = [
  { id: "market", label: "Market", source: "CoinGecko global" },
  { id: "stablecoins", label: "Stablecoins", source: "CoinGecko markets" },
];

const INFO = {
  marketCap: { about: "The value of every tracked coin added together, its 24-hour change, and Bitcoin's share of it." },
  fearGreed: {
    about:
      "The Fear & Greed index runs from 0 to 100. Up to 30 is extreme fear, 31 to 45 fear, 46 to 55 neutral, 56 to 70 greed, and above 70 extreme greed.",
  },
  supply: { about: "The combined market value of the 30 largest stablecoins, and how much of it the biggest one holds." },
} satisfies Record<string, Info>;

const SECTIONS = [
  { href: "/lp", icon: "ArrowsExchangeBulk", title: "LP planner", text: "Pool fees against impermanent loss, by pair." },
  { href: "/funding", icon: "CirclePercentageBulk", title: "Funding & basis", text: "Perp funding, basis and open interest by venue." },
  { href: "/earn", icon: "MoneybagBulk", title: "Yield finder", text: "Earn options on Solana, with safety and fees." },
  { href: "/stablecoins", icon: "CurrencyDollarBulk", title: "Stablecoins", text: "Supply on Solana, and who can freeze or take back." },
  { href: "/mood", icon: "ChartLineBulk", title: "Market mood", text: "Fear & Greed, trending coins, movers and news." },
  { href: "/wallet", icon: "WalletBulk", title: "Holdings", text: "Tokens, lookalikes, issuer powers and idle money." },
  { href: "/wallet?section=loans", icon: "BuildingBankBulk", title: "Loans", text: "Kamino and Jupiter Lend health, and what to repay." },
] as const;

export default function OverviewPage() {
  const market = getGlobalMarket();
  const stablecoins = getStablecoins();

  return (
    <StageProvider stages={STAGES}>
      <PageHeader title="Overview">
        <StageTrace />
      </PageHeader>
      <div className={grid.stats}>
        <Suspense fallback={<BlockSkeleton height={176} />}>
          <StagePanel stage="market" load={market}>
            {(global) => (
              <StatCard
                icon="CurrencyDollarBulk"
                title="Crypto market cap"
                note="Last 24 hours"
                info={INFO.marketCap}
                delta={global.change24h}
                metrics={[
                  { value: formatUsd(global.marketCapUsd), label: "Market cap" },
                  { value: formatPercent(global.btcDominance), label: "BTC share" },
                ]}
                meter={{ share: global.btcDominance / 100, label: "Bitcoin's share of the market cap" }}
              />
            )}
          </StagePanel>
        </Suspense>
        <Suspense fallback={<BlockSkeleton height={176} />}>
          <StagePanel stage="market" load={market}>
            {(global) => (
              <StatCard
                icon="Activity"
                title="Fear & Greed"
                note="Index from 0 to 100"
                info={INFO.fearGreed}
                badge={global.fearGreed ? SENTIMENT[global.fearGreed.sentiment] : undefined}
                metrics={[{ value: global.fearGreed ? String(global.fearGreed.value) : "None", label: "Today" }]}
                meter={global.fearGreed ? { share: global.fearGreed.value / 100, label: "Fear and Greed index out of 100" } : undefined}
              />
            )}
          </StagePanel>
        </Suspense>
        <Suspense fallback={<BlockSkeleton height={176} />}>
          <StagePanel stage="stablecoins" load={stablecoins}>
            {(list) => {
              const total = list.reduce((sum, coin) => sum + (coin.marketCapUsd ?? 0), 0);
              return (
                <StatCard
                  icon="CurrencyDollarBulk"
                  title="Stablecoin supply"
                  note={`Top ${list.length} stablecoins`}
                  info={INFO.supply}
                  badge={list.length && total ? { label: `${list[0].symbol} ${formatPercent(((list[0].marketCapUsd ?? 0) / total) * 100)}`, tone: "brand" } : undefined}
                  metrics={list.length ? [{ value: formatUsd(total), label: "Market cap" }] : []}
                  meter={list.length && total ? { share: (list[0].marketCapUsd ?? 0) / total, label: `${list[0].symbol}'s share of stablecoin supply` } : undefined}
                  empty="No stablecoins listed right now"
                />
              );
            }}
          </StagePanel>
        </Suspense>
      </div>
      <div className={styles.sections}>
        {SECTIONS.map((section) => (
          <SectionCard key={section.title} {...section} />
        ))}
      </div>
      <Panel icon="WalletBulk" title="Check a Solana wallet">
        <div className={styles.wallet}>
          <WalletSearch large />
        </div>
      </Panel>
    </StageProvider>
  );
}
