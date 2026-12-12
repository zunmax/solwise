import {
  BankIcon,
  Building03Icon,
  ChartColumnIcon,
  MoneyReceive01Icon,
  MoneySend01Icon,
  PiggyBankIcon,
  SafeIcon,
} from "@hugeicons/core-free-icons";
import type { Metadata } from "next";
import { Suspense } from "react";
import { BarChart } from "@/components/charts/BarChart";
import { CuratedVaultTable } from "@/components/dashboard/CuratedVaultTable";
import { EmptyState } from "@/components/dashboard/EmptyState";
import type { Info } from "@/components/dashboard/InfoButton";
import { LendingTable } from "@/components/dashboard/LendingTable";
import grid from "@/components/dashboard/PageGrid.module.css";
import { Panel } from "@/components/dashboard/Panel";
import { PlannerControls } from "@/components/dashboard/PlannerControls";
import { PlatformTable } from "@/components/dashboard/PlatformTable";
import { StatCard } from "@/components/dashboard/StatCard";
import { BlockSkeleton, StatsSkeleton } from "@/components/loading/Skeletons";
import { StagePanel } from "@/components/loading/StagePanel";
import { StageBar, StageProvider, type Stage } from "@/components/loading/Stages";
import { PageHeader } from "@/components/shell/PageHeader";
import { niceTicks } from "@/lib/chartScale";
import { formatPercent, formatUsd } from "@/lib/format";
import { LENDING_ASSETS } from "@/lib/lendingAssets";
import { getCoinDetails as getPlatformTokens } from "@/server/coingecko/coinDetails";
import { getAssetVaults } from "@/server/lending/kaminoVaults";
import { getAssetRates, LENDING_PLATFORMS, MIN_SUPPLIED_USD, type PricedReserve } from "@/server/lending/rates";

export const metadata: Metadata = { title: "Lend & borrow" };

const STAGES: Stage[] = [
  { id: "rates", label: "Lending rates", source: "Kamino, Jupiter Lend, Save and Project 0" },
  { id: "vaults", label: "Curated vaults", source: "Kamino /kvaults/vaults/metrics" },
  { id: "platforms", label: "Platform size", source: "CoinGecko /coins/{id}" },
];

const RATES_METHOD = `Rates come from each platform and are turned into APY, the yearly return with interest compounded, so they compare like for like. Reward tokens a platform pays for lending are included. A staking token's own yield is left out, because it is the same on every platform. Markets with less than ${formatUsd(MIN_SUPPLIED_USD)} supplied are skipped, because one deposit would move their rate, and so are fully borrowed markets, which no one can withdraw from or borrow.`;

const INFO = {
  lend: {
    about:
      "The platform and market that pay the most for lending this token right now. Rates move as people borrow and repay. Staking tokens earn their staking yield wherever they sit, so lending them usually pays close to nothing on top.",
    method: RATES_METHOD,
  },
  borrow: {
    about:
      "The cheapest place to borrow this token right now. A cheap rate on a nearly fully borrowed market can rise quickly, and a market named after a token, such as Kamino's JLP market, lends only against that market's collateral.",
    method: `${RATES_METHOD} On Jupiter Lend the borrow rate depends on the collateral, so its lowest rate is shown.`,
  },
  supplied: {
    about: "How much of this token is lent out across the platforms compared, and how much of it is borrowed.",
    method:
      "Token amounts from each platform, valued at CoinGecko's price. Jupiter Lend lends from a pool shared with its vaults' collateral, so its borrowing is not counted.",
  },
  table: {
    about:
      "Every market where this token can be lent or used as collateral. Utilization is the share of the supply that is borrowed: near 100%, lenders may have to wait to withdraw. Max LTV is how much you can borrow against this token, as a share of its value.",
    method: `${RATES_METHOD} Project 0 lists a collateral weight, which works the same way as max LTV. Jupiter Lend does not publish utilization.`,
  },
  chart: { about: "The supply APY of each market, so the gap between platforms is easy to see.", method: RATES_METHOD },
  vaults: {
    about:
      "A curated vault takes your deposit and spreads it across Kamino lending markets chosen by an outside curator, such as Steakhouse, Sentora or Gauntlet, who takes a fee. You earn a blend of market rates without picking markets yourself, but you rely on the curator's choices. The 30- and 90-day figures show what the vault actually earned; waiting to withdraw is money queued because the markets are lent out.",
    method: `Kamino's own figures. APY now is the current lending rate; rewards are farm rewards paid on top. Sizes use CoinGecko's price, and vaults under ${formatUsd(MIN_SUPPLIED_USD)} are skipped. Vault deposits are already counted in the market sizes above, so do not add the two.`,
  },
  platforms: {
    about:
      "How much money each lending platform holds and how the market values its token. A bigger, older platform has more to lose from a failure, but no platform is risk-free.",
    method: "Total value locked, market cap and the 24-hour change of the platform's token, from CoinGecko.",
  },
} satisfies Record<string, Info>;

const marketLabel = (reserve: PricedReserve) => `${reserve.protocol} ${reserve.market}`;

async function Lending({ searchParams }: Pick<PageProps<"/lending">, "searchParams">) {
  const query = await searchParams;
  const asset = LENDING_ASSETS.find((entry) => entry.id === query.asset) ?? LENDING_ASSETS[0];
  const rates = getAssetRates(asset);
  const vaults = getAssetVaults(asset);
  const platforms = getPlatformTokens(LENDING_PLATFORMS.flatMap((platform) => (platform.coinId ? [platform.coinId] : [])));

  return (
    <StageProvider stages={STAGES}>
      <PlannerControls path="/lending" param="asset" choices={LENDING_ASSETS} selected={asset.id} keep={{}} />
      <StageBar />
      <div className={grid.stats}>
        <Suspense fallback={<BlockSkeleton height={176} />}>
          <StagePanel stage="rates" load={rates}>
            {({ bestLend: best }) => (
              <StatCard
                icon={MoneyReceive01Icon}
                title="Best to lend"
                note={best ? marketLabel(best) : `No market pays to lend ${asset.label}`}
                info={INFO.lend}
                metrics={
                  best
                    ? [
                        { value: formatPercent(best.supplyApy!), label: "Supply APY" },
                        { value: best.suppliedUsd === null ? "No price" : formatUsd(best.suppliedUsd), label: "Supplied" },
                      ]
                    : [{ value: "0.00%", label: "Supply APY" }]
                }
              />
            )}
          </StagePanel>
        </Suspense>
        <Suspense fallback={<BlockSkeleton height={176} />}>
          <StagePanel stage="rates" load={rates}>
            {({ cheapestBorrow: cheapest }) => (
              <StatCard
                icon={MoneySend01Icon}
                title="Cheapest to borrow"
                note={cheapest ? marketLabel(cheapest) : `No market lends ${asset.label}`}
                info={INFO.borrow}
                metrics={
                  cheapest
                    ? [
                        { value: formatPercent(cheapest.borrowApy!), label: "Borrow APY" },
                        { value: cheapest.utilization === null ? "Unknown" : formatPercent(cheapest.utilization), label: "Utilization" },
                      ]
                    : [{ value: "None", label: "Borrow APY" }]
                }
              />
            )}
          </StagePanel>
        </Suspense>
        <Suspense fallback={<BlockSkeleton height={176} />}>
          <StagePanel stage="rates" load={rates}>
            {({ reserves, unavailable, priceUsd }) => (
              <StatCard
                icon={PiggyBankIcon}
                title="Lent out"
                note={`${reserves.length} markets`}
                info={INFO.supplied}
                badge={unavailable.length ? { label: `${unavailable.join(", ")} unavailable`, tone: "warn" } : undefined}
                metrics={
                  priceUsd === null
                    ? [{ value: "No price", label: "Supplied" }]
                    : [
                        { value: formatUsd(reserves.reduce((sum, reserve) => sum + (reserve.suppliedUsd ?? 0), 0)), label: "Supplied" },
                        { value: formatUsd(reserves.reduce((sum, reserve) => sum + (reserve.borrowedUsd ?? 0), 0)), label: "Borrowed" },
                      ]
                }
              />
            )}
          </StagePanel>
        </Suspense>
      </div>
      <Panel icon={BankIcon} title={`Where to lend and borrow ${asset.label}`} info={INFO.table}>
        <Suspense fallback={<BlockSkeleton height={44 + 64 * 6} />}>
          <StagePanel stage="rates" load={rates}>
            {(assetRates) =>
              assetRates.reserves.length ? (
                <LendingTable rates={assetRates} />
              ) : (
                <EmptyState icon={BankIcon}>No market lends {asset.label} right now</EmptyState>
              )
            }
          </StagePanel>
        </Suspense>
      </Panel>
      <Panel icon={SafeIcon} title={`Curated ${asset.label} vaults on Kamino`} info={INFO.vaults}>
        <Suspense fallback={<BlockSkeleton height={44 + 64 * 4} />}>
          <StagePanel stage="vaults" load={vaults}>
            {(list) =>
              list.length ? (
                <CuratedVaultTable vaults={list} />
              ) : (
                <EmptyState icon={SafeIcon}>No curated vault of {formatUsd(MIN_SUPPLIED_USD)} or more takes {asset.label}</EmptyState>
              )
            }
          </StagePanel>
        </Suspense>
      </Panel>
      <Panel icon={ChartColumnIcon} title="Supply APY by market" info={INFO.chart}>
        <Suspense fallback={<BlockSkeleton height={360} />}>
          <StagePanel stage="rates" load={rates}>
            {({ reserves }) => {
              const earning = reserves.filter((reserve) => (reserve.supplyApy ?? 0) > 0);
              if (!earning.length) return <EmptyState icon={ChartColumnIcon}>No market pays to lend {asset.label}</EmptyState>;
              return (
                <BarChart
                  description={`Supply APY for ${asset.label} in each market`}
                  ticks={niceTicks(0, Math.max(...earning.map((reserve) => reserve.supplyApy!))).map((value) => ({
                    value,
                    label: formatPercent(value),
                  }))}
                  bars={earning.map((reserve) => ({
                    id: marketLabel(reserve),
                    label: marketLabel(reserve),
                    value: reserve.supplyApy!,
                    tooltip: {
                      title: formatPercent(reserve.supplyApy!),
                      lines: [
                        marketLabel(reserve),
                        reserve.borrowApy === null ? "Not borrowable" : `Borrow ${formatPercent(reserve.borrowApy)}`,
                      ],
                    },
                  }))}
                />
              );
            }}
          </StagePanel>
        </Suspense>
      </Panel>
      <Panel icon={Building03Icon} title="Lending platforms" info={INFO.platforms}>
        <Suspense fallback={<BlockSkeleton height={44 + 64 * 4} />}>
          <StagePanel stage="platforms" load={platforms}>
            {(tokens) => (
              <PlatformTable
                rows={LENDING_PLATFORMS.map((platform) => ({
                  name: platform.protocol,
                  note: platform.note,
                  token: platform.coinId ? (tokens[platform.coinId] ?? null) : null,
                }))}
              />
            )}
          </StagePanel>
        </Suspense>
      </Panel>
    </StageProvider>
  );
}

export default function LendingPage({ searchParams }: PageProps<"/lending">) {
  return (
    <>
      <PageHeader title="Lend & borrow" />
      <Suspense
        fallback={
          <>
            <BlockSkeleton height={56} />
            <StatsSkeleton />
            <BlockSkeleton height={480} />
          </>
        }
      >
        <Lending searchParams={searchParams} />
      </Suspense>
    </>
  );
}
