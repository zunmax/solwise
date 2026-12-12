import { ChartColumnIcon, DollarCircleIcon, GridViewIcon, Shield01Icon, SquareLock01Icon } from "@hugeicons/core-free-icons";
import Link from "next/link";
import { Suspense } from "react";
import { BarChart } from "@/components/charts/BarChart";
import { PowersMatrix } from "@/components/dashboard/IssuerPowers";
import grid from "@/components/dashboard/PageGrid.module.css";
import { Panel } from "@/components/dashboard/Panel";
import { DashboardSkeleton } from "@/components/dashboard/Skeleton";
import { StatCard } from "@/components/dashboard/StatCard";
import { StatusStrip } from "@/components/dashboard/StatusStrip";
import { PageHeader } from "@/components/shell/PageHeader";
import { niceTicks } from "@/lib/chartScale";
import { formatPercent, formatPrice, formatUsd } from "@/lib/format";
import { getStablecoinSummaries } from "@/server/stablecoins";

const CHART_COINS = 15;

async function StablecoinOverview() {
  const stablecoins = await getStablecoinSummaries();
  const totalCap = stablecoins.reduce((total, coin) => total + (coin.marketCapUsd ?? 0), 0);
  /** `powersOnSolana` is null exactly when the coin has no Solana mint. */
  const onSolana = stablecoins.flatMap((coin) => (coin.powersOnSolana ? [{ ...coin, powers: coin.powersOnSolana }] : []));
  const count = (answer: "yes" | "unknown", power: "canFreeze" | "canTakeBack" | "canPause") =>
    onSolana.filter((coin) => coin.powers[power] === answer).length;
  const largest = stablecoins[0];

  const charted = stablecoins.slice(0, CHART_COINS).map((coin) => ({ ...coin, chains: Object.keys(coin.addressByChain).length }));
  const ticks = niceTicks(0, Math.max(...charted.map((coin) => coin.chains)));

  return (
    <>
      <StatusStrip
        items={[
          { label: "Stablecoins tracked", value: String(stablecoins.length), tone: "brand" },
          { label: "Freezable on Solana", value: String(count("yes", "canFreeze")), tone: "warn" },
        ]}
      />
      <div className={grid.stats}>
        <StatCard
          icon={DollarCircleIcon}
          title="Stablecoin supply"
          note={`${largest.symbol} share`}
          badge={{ label: formatPercent(((largest.marketCapUsd ?? 0) / totalCap) * 100), tone: "brand" }}
          metrics={[
            { value: formatUsd(totalCap), label: "Market cap" },
            { value: String(stablecoins.length), label: "Coins" },
          ]}
        />
        <StatCard
          icon={SquareLock01Icon}
          title="Freeze power"
          note="Issuers on Solana"
          badge={{ label: `${count("unknown", "canFreeze")} unknown`, tone: "neutral" }}
          metrics={[
            { value: String(count("yes", "canFreeze")), label: "Can freeze" },
            { value: String(onSolana.length), label: "On Solana" },
          ]}
        />
        <StatCard
          icon={Shield01Icon}
          title="Take-back power"
          note="Issuers on Solana"
          badge={{ label: `${count("yes", "canPause")} can pause`, tone: "warn" }}
          metrics={[
            { value: String(count("yes", "canTakeBack")), label: "Can take back" },
            { value: String(onSolana.length), label: "On Solana" },
          ]}
        />
      </div>
      <Panel icon={ChartColumnIcon} title="Chains per stablecoin">
        <BarChart
          description={`Number of chains each of the ${charted.length} largest stablecoins is issued on`}
          ticks={ticks.map((value) => ({ value, label: String(value) }))}
          bars={charted.map((coin) => ({
            id: coin.id,
            label: coin.symbol,
            value: coin.chains,
            tooltip: {
              title: `${coin.chains} ${coin.chains === 1 ? "chain" : "chains"}`,
              lines: [
                coin.name,
                coin.marketCapUsd === null ? "Market cap unknown" : `Market cap ${formatUsd(coin.marketCapUsd)}`,
                coin.priceUsd === null ? "No fresh price" : `Price ${formatPrice(coin.priceUsd)}`,
              ],
            },
          }))}
        />
      </Panel>
      <Panel
        icon={GridViewIcon}
        title="Issuer powers on Solana"
        actions={
          <Link href="/stablecoins" className={grid.link}>
            All coins
          </Link>
        }
      >
        <PowersMatrix
          firstColumn="Stablecoin"
          rows={onSolana.map((coin) => ({
            key: coin.id,
            name: coin.symbol,
            detail: coin.name,
            powers: coin.powers,
          }))}
        />
      </Panel>
    </>
  );
}

export default function DashboardPage() {
  return (
    <>
      <PageHeader title="Dashboard" context="Stablecoins" />
      <Suspense fallback={<DashboardSkeleton strip stats />}>
        <StablecoinOverview />
      </Suspense>
    </>
  );
}
