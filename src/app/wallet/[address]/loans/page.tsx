import { Activity01Icon, BankIcon, Coins01Icon, Money03Icon } from "@hugeicons/core-free-icons";
import type { Metadata } from "next";
import { Suspense } from "react";
import { EmptyState } from "@/components/dashboard/EmptyState";
import { LoanCard, STATUS_TONE } from "@/components/dashboard/LoanCard";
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
import { formatUsd } from "@/lib/format";
import { healthStatus } from "@/lib/loanHealth";
import { section } from "@/server/apiResponse";
import { getJupiterLoans } from "@/server/loans/jupiterLend";
import { getKaminoLoans } from "@/server/loans/kamino";
import type { Loan } from "@/server/loans/types";
import { openWallet } from "../openWallet";
import styles from "../../wallet.module.css";

export const metadata: Metadata = { title: "Loans" };

const STAGES: Stage[] = [
  { id: "kamino", label: "Kamino", source: "Kamino API /portfolio/{wallet}" },
  { id: "jupiter", label: "Jupiter Lend", source: "Jupiter Lend API" },
];
const HEALTH_METHOD =
  "Health is collateral × the liquidation threshold ÷ debt, using the protocol's own prices, because those decide liquidation. Below 1 the loan can be liquidated. Healthy (1.5 and up), Watch (1.1 to 1.5) and At risk (under 1.1) are Solwise's own labels, not the protocol's.";

const INFO = {
  health: {
    about: "The lowest health of all this wallet's loans. The closer to 1, the closer that loan is to liquidation.",
    method: HEALTH_METHOD,
  },
  collateral: { about: "The value of everything this wallet has deposited as collateral across Kamino and Jupiter Lend." },
  debt: {
    about: "What this wallet owes, counted the way each protocol counts it for liquidation.",
    method: "Kamino weights some borrowed tokens by a borrow factor, so its debt can be higher than the borrowed tokens' market value.",
  },
  kamino: {
    about: "Each open Kamino loan with its health, collateral, debt and the repayment that would bring health back to 1.5. Copy the loan account to look it up on Kamino.",
    method: `${HEALTH_METHOD} Kamino's own refreshed values are used, because the values stored onchain only update when the loan is used and can be weeks old.`,
  },
  jupiter: {
    about: "Each open Jupiter Lend loan with its health, collateral, debt and the repayment that would bring health back to 1.5.",
    method: `${HEALTH_METHOD} Most Jupiter Lend vaults price the collateral straight in the borrowed token, so a move in that token's own price, such as a dollar token's depeg, does not change the health it shows.`,
  },
} satisfies Record<string, Info>;

function LoanList({ loans, protocol }: { loans: Loan[]; protocol: string }) {
  if (!loans.length) return <EmptyState icon={BankIcon}>No open loans on {protocol}</EmptyState>;
  return (
    <div className={styles.loans}>
      {loans.map((loan) => (
        <LoanCard key={loan.id} loan={loan} />
      ))}
    </div>
  );
}

async function LoansSection({ params }: Pick<PageProps<"/wallet/[address]/loans">, "params">) {
  const { address, problem } = await openWallet(params);
  if (problem) return <WalletProblem title="Loans" message={problem} address={address} section="loans" />;

  const kamino = getKaminoLoans(address);
  const jupiter = getJupiterLoans(address);
  /** Each source settles on its own, so one failing lender does not hide the other's loans in the summary. */
  const both = Promise.all([section(kamino), section(jupiter)]);

  return (
    <StageProvider stages={STAGES}>
      <PageHeader title="Loans">
        <WalletSearch initialAddress={address} />
      </PageHeader>
      <StageBar />
      <Suspense fallback={<StatsSkeleton />}>
        <StagePanel load={both}>
          {(sections) => {
            const loans = sections.flatMap((result) => (result.status === "ok" ? result.items : []));
            const lowest = loans.length ? Math.min(...loans.map((loan) => loan.health)) : null;
            const collateral = loans.reduce((sum, loan) => sum + loan.collateralUsd, 0);
            const debt = loans.reduce((sum, loan) => sum + loan.debtUsd, 0);
            return (
              <div className={grid.stats}>
                <StatCard
                  icon={Activity01Icon}
                  title="Loan health"
                  note="Lowest of all loans"
                  info={INFO.health}
                  badge={lowest === null ? undefined : { label: healthStatus(lowest), tone: STATUS_TONE[healthStatus(lowest)] }}
                  metrics={[
                    { value: lowest === null ? "None" : lowest.toFixed(2), label: "Lowest" },
                    { value: String(loans.length), label: "Loans" },
                  ]}
                />
                <StatCard
                  icon={Coins01Icon}
                  title="Collateral"
                  note="Kamino and Jupiter Lend"
                  info={INFO.collateral}
                  metrics={[{ value: formatUsd(collateral), label: "Deposited" }]}
                />
                <StatCard
                  icon={Money03Icon}
                  title="Debt"
                  note="As the protocols count it"
                  info={INFO.debt}
                  metrics={[{ value: formatUsd(debt), label: "Borrowed" }]}
                />
              </div>
            );
          }}
        </StagePanel>
      </Suspense>
      <Panel icon={BankIcon} title="Kamino" info={INFO.kamino}>
        <Suspense fallback={<BlockSkeleton height={240} />}>
          <StagePanel stage="kamino" load={kamino}>
            {(loans) => <LoanList loans={loans} protocol="Kamino" />}
          </StagePanel>
        </Suspense>
      </Panel>
      <Panel icon={BankIcon} title="Jupiter Lend" info={INFO.jupiter}>
        <Suspense fallback={<BlockSkeleton height={240} />}>
          <StagePanel stage="jupiter" load={jupiter}>
            {(loans) => <LoanList loans={loans} protocol="Jupiter Lend" />}
          </StagePanel>
        </Suspense>
      </Panel>
    </StageProvider>
  );
}

export default function LoansPage({ params }: PageProps<"/wallet/[address]/loans">) {
  return (
    <Suspense
      fallback={
        <>
          <PageHeader title="Loans" />
          <LoadingBar label={STAGES[0].label} />
          <StatsSkeleton />
          <BlockSkeleton height={280} />
        </>
      }
    >
      <LoansSection params={params} />
    </Suspense>
  );
}
