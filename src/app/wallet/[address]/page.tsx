import {
  Activity01Icon,
  Alert02Icon,
  BankIcon,
  ChartColumnIcon,
  Coins01Icon,
  Exchange01Icon,
  Wallet01Icon,
} from "@hugeicons/core-free-icons";
import { isAddress } from "@solana/kit";
import { headers } from "next/headers";
import { connection } from "next/server";
import { Suspense } from "react";
import { BarChart } from "@/components/charts/BarChart";
import { Badge } from "@/components/dashboard/Badge";
import { EmptyState } from "@/components/dashboard/EmptyState";
import { HoldingsTable } from "@/components/dashboard/HoldingsTable";
import { LoanCard, STATUS_TONE } from "@/components/dashboard/LoanCard";
import grid from "@/components/dashboard/PageGrid.module.css";
import { Panel } from "@/components/dashboard/Panel";
import { DashboardSkeleton } from "@/components/dashboard/Skeleton";
import { StatCard } from "@/components/dashboard/StatCard";
import { StatusStrip } from "@/components/dashboard/StatusStrip";
import { PageHeader } from "@/components/shell/PageHeader";
import { WalletSearch } from "@/components/shell/WalletSearch";
import { niceTicks } from "@/lib/chartScale";
import { formatAmount, formatPercent, formatPrice, formatUsd, shortAddress } from "@/lib/format";
import { healthStatus } from "@/lib/loanHealth";
import { section } from "@/server/apiResponse";
import { getHoldings, totalValueUsd, type Holding } from "@/server/holdings";
import { getJupiterLoans } from "@/server/loans/jupiterLend";
import { getKaminoLoans } from "@/server/loans/kamino";
import { isOverLimit } from "@/server/requestLimit";
import styles from "../wallet.module.css";

const CHART_HOLDINGS = 12;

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

function Notice({ address, children }: { address: string; children: string }) {
  return (
    <>
      <PageHeader title="Wallet check" context={shortAddress(address)} />
      <Panel icon={Alert02Icon} title={children}>
        <div className={styles.entry}>
          <WalletSearch large />
        </div>
      </Panel>
    </>
  );
}

async function WalletReport({ params }: Pick<PageProps<"/wallet/[address]">, "params">) {
  const address = decodeURIComponent((await params).address);
  if (!isAddress(address)) return <Notice address={address}>This is not a Solana address</Notice>;
  /** The request limit reads the clock, which Next.js allows only once the render is tied to a request. */
  await connection();
  if (isOverLimit(await headers())) return <Notice address={address}>Too many checks. Wait a minute and try again</Notice>;

  const [holdings, kamino, jupiterLend] = await Promise.all([
    section(getHoldings(address)),
    section(getKaminoLoans(address)),
    section(getJupiterLoans(address)),
  ]);

  const items = holdings.status === "ok" ? holdings.items : [];
  const lookalikes = items.filter((holding) => holding.isLookalike).length;
  const change = walletChange24h(items);
  const checked = items.filter((holding) => holding.sellableUsd !== null && !holding.isLookalike);
  const sellable = checked.reduce((total, holding) => total + holding.sellableUsd!, 0);
  const checkedValue = checked.reduce((total, holding) => total + (holding.valueUsd ?? 0), 0);

  const loans = [...(kamino.status === "ok" ? kamino.items : []), ...(jupiterLend.status === "ok" ? jupiterLend.items : [])];
  const unavailableLenders = [kamino.status === "unavailable" && "Kamino", jupiterLend.status === "unavailable" && "Jupiter Lend"].filter(
    (name): name is string => Boolean(name),
  );
  const lowestHealth = loans.length ? Math.min(...loans.map((loan) => loan.health)) : null;

  const charted = items
    .filter((holding) => !holding.isLookalike && (holding.valueUsd ?? 0) > 0)
    .slice(0, CHART_HOLDINGS);
  const chartTop = charted.length ? Math.max(...charted.map((holding) => holding.valueUsd!)) : 0;

  return (
    <>
      <PageHeader title="Wallet check" context={shortAddress(address)} />
      <StatusStrip
        items={[
          { label: "Tokens", value: holdings.status === "ok" ? String(items.length) : "Unavailable", tone: "brand" },
          { label: "Lookalikes left out", value: String(lookalikes), tone: "warn" },
        ]}
      />
      <div className={grid.stats}>
        <StatCard
          icon={Wallet01Icon}
          title="Wallet value"
          note="Last 24 hours"
          badge={change === null ? undefined : { label: formatPercent(change, true), tone: change >= 0 ? "good" : "bad" }}
          metrics={[
            { value: holdings.status === "ok" ? formatUsd(totalValueUsd(items)) : "Unavailable", label: "Value" },
            { value: String(items.length - lookalikes), label: "Tokens" },
          ]}
        />
        <StatCard
          icon={Exchange01Icon}
          title="Exit value"
          note="Within a 2% drop"
          badge={checkedValue > 0 ? { label: `${formatPercent((sellable / checkedValue) * 100)} of value`, tone: "brand" } : undefined}
          metrics={[
            { value: formatUsd(sellable), label: "Sellable" },
            { value: String(checked.length), label: "Checked" },
          ]}
        />
        <StatCard
          icon={Activity01Icon}
          title="Loan health"
          note="Kamino and Jupiter Lend"
          badge={
            lowestHealth === null
              ? undefined
              : { label: healthStatus(lowestHealth), tone: STATUS_TONE[healthStatus(lowestHealth)] }
          }
          metrics={[
            { value: lowestHealth === null ? "None" : lowestHealth.toFixed(2), label: "Lowest" },
            { value: String(loans.length), label: "Loans" },
          ]}
        />
      </div>
      <div className={grid.split}>
        <Panel icon={ChartColumnIcon} title="Holdings by value">
          {charted.length ? (
            <BarChart
              description={`Value of the ${charted.length} largest holdings`}
              ticks={niceTicks(0, chartTop).map((value) => ({ value, label: formatUsd(value) }))}
              bars={charted.map((holding) => ({
                id: holding.mint,
                label: holding.symbol,
                value: holding.valueUsd!,
                tooltip: {
                  title: formatUsd(holding.valueUsd!),
                  lines: [
                    `${formatAmount(holding.amount)} ${holding.symbol}`,
                    holding.priceUsd === null ? "No price" : `Price ${formatPrice(holding.priceUsd)}`,
                    holding.sellableUsd === null ? "Exit value not checked" : `Exit value ${formatUsd(holding.sellableUsd)}`,
                  ],
                },
              }))}
            />
          ) : (
            <EmptyState icon={ChartColumnIcon}>
              {holdings.status === "ok" ? "No priced tokens yet" : "Holdings are unavailable right now"}
            </EmptyState>
          )}
        </Panel>
        <Panel
          id="loans"
          icon={BankIcon}
          title="Loans"
          actions={
            unavailableLenders.length > 0 && (
              <span className={styles.warnings}>
                {unavailableLenders.map((name) => (
                  <Badge key={name} tone="warn">
                    {name} unavailable
                  </Badge>
                ))}
              </span>
            )
          }
        >
          {loans.length ? (
            <div className={styles.loans}>
              {loans.map((loan) => (
                <LoanCard key={loan.id} loan={loan} />
              ))}
            </div>
          ) : (
            <EmptyState icon={BankIcon}>
              {unavailableLenders.length ? "Loans could not be read right now" : "No open loans on Kamino or Jupiter Lend"}
            </EmptyState>
          )}
        </Panel>
      </div>
      <Panel id="holdings" icon={Coins01Icon} title="Holdings">
        {items.length ? (
          <HoldingsTable holdings={items} />
        ) : (
          <EmptyState icon={Coins01Icon}>
            {holdings.status === "ok" ? "No tokens in this wallet" : "Holdings are unavailable right now"}
          </EmptyState>
        )}
      </Panel>
    </>
  );
}

export default function WalletPage({ params }: PageProps<"/wallet/[address]">) {
  return (
    <Suspense
      fallback={
        <>
          <PageHeader title="Wallet check" />
          <DashboardSkeleton strip stats />
        </>
      }
    >
      <WalletReport params={params} />
    </Suspense>
  );
}
