import { Calendar03Icon, CrownIcon, Layers01Icon, PercentCircleIcon } from "@hugeicons/core-free-icons";
import type { Metadata } from "next";
import { Suspense } from "react";
import { EmptyState } from "@/components/dashboard/EmptyState";
import { FixedYieldTable } from "@/components/dashboard/FixedYieldTable";
import type { Info } from "@/components/dashboard/InfoButton";
import grid from "@/components/dashboard/PageGrid.module.css";
import { Panel } from "@/components/dashboard/Panel";
import { StatCard } from "@/components/dashboard/StatCard";
import { BlockSkeleton } from "@/components/loading/Skeletons";
import { StagePanel } from "@/components/loading/StagePanel";
import { StageBar, StageProvider, type Stage } from "@/components/loading/Stages";
import { PageHeader } from "@/components/shell/PageHeader";
import { formatDate, formatPercent, formatUsd } from "@/lib/format";
import { median } from "@/lib/median";
import { getFixedYieldMarkets, getUnderlyingChecks, MIN_LIQUIDITY_USD } from "@/server/fixedYield/exponent";

export const metadata: Metadata = { title: "Fixed yield" };

const STAGES: Stage[] = [
  { id: "markets", label: "Markets", source: "Exponent /markets" },
  { id: "checks", label: "Underlying tokens", source: "CoinGecko /simple/price, /coins/{id}/market_chart" },
];

const HOW_IT_WORKS =
  "Exponent splits a yield-bearing token into a principal token (PT) and a yield token (YT). A PT trades below the underlying token and redeems one for one at maturity, so buying it and holding to maturity locks in a fixed APY, whatever the underlying earns meanwhile. Selling before maturity gets the market price, which can be lower.";

const INFO = {
  best: { about: "The market paying the highest fixed APY now. A much higher rate than the underlying earns usually means the market sees more risk.", method: "Exponent's implied APY from the PT price." },
  markets: {
    about: "How many fixed-yield markets are open with a week or more to run, and how much can be traded in them.",
    method: `Active Exponent markets with at least 7 days to maturity and ${formatUsd(MIN_LIQUIDITY_USD)} of liquidity, valued with CoinGecko's price of the quote token.`,
  },
  premium: {
    about: "How much more the fixed rate pays than the underlying token earns now, in the middle market. A positive premium pays you for giving up any rise in the underlying yield.",
    method: "Fixed APY minus Exponent's underlying APY, for markets where Exponent's figure is plausible.",
  },
  table: {
    about: `${HOW_IT_WORKS} Premium is the fixed APY minus what the underlying earns now. "Earned, 90 days" is what the underlying actually earned, and "Underlying 24h" its price change: a sharp fall means the underlying protocol is under stress, and the PT is only as good as the token it redeems into.`,
    method: `Fixed and underlying APYs are Exponent's; an underlying APY of exactly 0 or above 100% is shown as unknown. "Earned, 90 days" is Bagcheck's own fit of CoinGecko's daily price for dollar-quoted tokens with a steady price, and the 24-hour change is CoinGecko's. Markets under ${formatUsd(MIN_LIQUIDITY_USD)} of liquidity or within 7 days of maturity are left out.`,
  },
} satisfies Record<string, Info>;

export default function FixedYieldPage() {
  const markets = getFixedYieldMarkets();
  const checks = markets.then(getUnderlyingChecks);

  return (
    <StageProvider stages={STAGES}>
      <PageHeader title="Fixed yield" />
      <StageBar />
      <div className={grid.stats}>
        <Suspense fallback={<BlockSkeleton height={176} />}>
          <StagePanel stage="markets" load={markets}>
            {(list) => {
              const best = list[0];
              return (
                <StatCard
                  icon={CrownIcon}
                  title="Highest fixed APY"
                  note={best ? `PT-${best.underlyingSymbol}, ${best.platform}` : "Fixed-yield markets"}
                  info={INFO.best}
                  metrics={
                    best
                      ? [
                          { value: formatPercent(best.fixedApy), label: "Fixed APY" },
                          { value: formatDate(best.maturity), label: "Matures" },
                        ]
                      : []
                  }
                />
              );
            }}
          </StagePanel>
        </Suspense>
        <Suspense fallback={<BlockSkeleton height={176} />}>
          <StagePanel stage="markets" load={markets}>
            {(list) => (
              <StatCard
                icon={Layers01Icon}
                title="Open markets"
                note="Exponent, a week or more to run"
                info={INFO.markets}
                metrics={[
                  { value: String(list.length), label: "Markets" },
                  { value: formatUsd(list.reduce((sum, market) => sum + market.liquidityUsd, 0)), label: "Liquidity" },
                ]}
              />
            )}
          </StagePanel>
        </Suspense>
        <Suspense fallback={<BlockSkeleton height={176} />}>
          <StagePanel stage="markets" load={markets}>
            {(list) => {
              const premium = median(list.flatMap((market) => (market.underlyingApy === null ? [] : [market.fixedApy - market.underlyingApy])));
              return (
                <StatCard
                  icon={PercentCircleIcon}
                  title="Typical premium"
                  note="Fixed over underlying APY"
                  info={INFO.premium}
                  metrics={premium === null ? [] : [{ value: formatPercent(premium, true), label: "Median" }]}
                />
              );
            }}
          </StagePanel>
        </Suspense>
      </div>
      <Panel icon={Calendar03Icon} title="Fixed-yield markets" info={INFO.table}>
        <Suspense fallback={<BlockSkeleton height={44 + 64 * 8.5} />}>
          <StagePanel stage="checks" load={Promise.all([markets, checks])}>
            {([list, checkByVault]) =>
              list.length ? (
                <FixedYieldTable markets={list} checks={checkByVault} />
              ) : (
                <EmptyState icon={Calendar03Icon}>No fixed-yield market is open right now</EmptyState>
              )
            }
          </StagePanel>
        </Suspense>
      </Panel>
    </StageProvider>
  );
}
