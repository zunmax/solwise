import {
  Activity01Icon,
  BankIcon,
  Calendar03Icon,
  ChartUpIcon,
  Coins01Icon,
  DollarCircleIcon,
  DropletIcon,
  PercentSquareIcon,
  PieChartIcon,
  PiggyBankIcon,
  Shield01Icon,
  StakeIcon,
  Wallet01Icon,
} from "@hugeicons/core-free-icons";
import type { Metadata } from "next";
import { Suspense } from "react";
import grid from "@/components/dashboard/PageGrid.module.css";
import { changeTone } from "@/components/dashboard/Badge";
import type { Info } from "@/components/dashboard/InfoButton";
import { Panel } from "@/components/dashboard/Panel";
import { SectionCard } from "@/components/dashboard/SectionCard";
import { StatCard } from "@/components/dashboard/StatCard";
import { BlockSkeleton } from "@/components/loading/Skeletons";
import { StagePanel } from "@/components/loading/StagePanel";
import { StageBar, StageProvider, type Stage } from "@/components/loading/Stages";
import { PageHeader } from "@/components/shell/PageHeader";
import { WalletSearch } from "@/components/shell/WalletSearch";
import { formatPercent, formatUsd } from "@/lib/format";
import { getStablecoins } from "@/server/coingecko/listings";
import { getGlobalMarket } from "@/server/coingecko/market";
import { SENTIMENT } from "@/components/dashboard/sentiment";
import styles from "./overview.module.css";

export const metadata: Metadata = { title: "Overview" };

const STAGES: Stage[] = [
  { id: "market", label: "Market", source: "CoinGecko /global" },
  { id: "stablecoins", label: "Stablecoins", source: "CoinGecko /coins/markets" },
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
  { href: "/lp", icon: DropletIcon, title: "LP planner", text: "Compare Orca, Raydium and Meteora pools for a pair: fees against impermanent loss." },
  { href: "/funding", icon: PercentSquareIcon, title: "Funding & basis", text: "Perp funding on one period across venues, with basis and open interest." },
  { href: "/lending", icon: PiggyBankIcon, title: "Lend & borrow", text: "Supply and borrow rates for one token on Kamino, Jupiter Lend, Save and Project 0." },
  { href: "/staking", icon: StakeIcon, title: "Liquid staking", text: "What each liquid staking token and yield-bearing dollar earned over 90 days." },
  { href: "/pools", icon: ChartUpIcon, title: "Pool yields", text: "The busiest Orca, Raydium and Meteora pools ranked by the fees they pay." },
  { href: "/fixed-yield", icon: Calendar03Icon, title: "Fixed yield", text: "Exponent PT markets: fixed APY against what the underlying token earns." },
  { href: "/jlp", icon: PieChartIcon, title: "Jupiter JLP", text: "The perp pool's fee yield, basket weights, utilization and short traders' P&L." },
  { href: "/hylo", icon: Shield01Icon, title: "Hylo", text: "hyUSD backing, pool collateral ratios, xASSET leverage and the Earn Pool, read onchain." },
  { href: "/stablecoins", icon: Coins01Icon, title: "Stablecoins", text: "Supply, prices and which issuers can freeze or take back tokens." },
  { href: "/mood", icon: Activity01Icon, title: "Market mood", text: "Fear & Greed, trending coins, Solana movers, sectors and news." },
  { href: "/wallet", icon: Wallet01Icon, title: "Holdings", text: "A wallet's tokens, lookalikes, issuer powers and real exit value." },
  { href: "/wallet?section=loans", icon: BankIcon, title: "Loans", text: "Kamino and Jupiter Lend health, and what to repay to stay safe." },
];

export default function OverviewPage() {
  const market = getGlobalMarket();
  const stablecoins = getStablecoins();

  return (
    <StageProvider stages={STAGES}>
      <PageHeader title="Overview" />
      <StageBar />
      <div className={grid.stats}>
        <Suspense fallback={<BlockSkeleton height={176} />}>
          <StagePanel stage="market" load={market}>
            {(global) => (
              <StatCard
                icon={DollarCircleIcon}
                title="Crypto market cap"
                note="Last 24 hours"
                info={INFO.marketCap}
                badge={{ label: formatPercent(global.change24h, true), tone: changeTone(global.change24h) }}
                metrics={[
                  { value: formatUsd(global.marketCapUsd), label: "Market cap" },
                  { value: formatPercent(global.btcDominance), label: "BTC share" },
                ]}
              />
            )}
          </StagePanel>
        </Suspense>
        <Suspense fallback={<BlockSkeleton height={176} />}>
          <StagePanel stage="market" load={market}>
            {(global) => (
              <StatCard
                icon={Activity01Icon}
                title="Fear & Greed"
                note="Index from 0 to 100"
                info={INFO.fearGreed}
                badge={global.fearGreed ? SENTIMENT[global.fearGreed.sentiment] : undefined}
                metrics={[{ value: global.fearGreed ? String(global.fearGreed.value) : "None", label: "Today" }]}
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
                  icon={Coins01Icon}
                  title="Stablecoin supply"
                  note={`Top ${list.length} stablecoins`}
                  info={INFO.supply}
                  badge={{ label: `${list[0].symbol} ${formatPercent(((list[0].marketCapUsd ?? 0) / total) * 100)}`, tone: "brand" }}
                  metrics={[{ value: formatUsd(total), label: "Market cap" }]}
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
      <Panel icon={Wallet01Icon} title="Check a Solana wallet">
        <div className={styles.wallet}>
          <WalletSearch large />
        </div>
      </Panel>
    </StageProvider>
  );
}
