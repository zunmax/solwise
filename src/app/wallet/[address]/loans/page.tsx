import type { Metadata } from "next";
import { Suspense } from "react";
import { EmptyState } from "@/components/dashboard/EmptyState";
import { LoanCard, STATUS_TONE } from "@/components/dashboard/LoanCard";
import grid from "@/components/dashboard/PageGrid.module.css";
import type { Info } from "@/components/dashboard/InfoButton";
import { Panel } from "@/components/dashboard/Panel";
import { StatCard } from "@/components/dashboard/StatCard";
import { PageTour, type TourStep } from "@/components/learn/PageTour";
import { LoadBlock } from "@/components/loading/LoadBlock";
import { BlockSkeleton, StatsSkeleton } from "@/components/loading/Skeletons";
import { StagePanel } from "@/components/loading/StagePanel";
import { StageTrace } from "@/components/loading/StageTrace";
import { StageProvider, type Stage } from "@/components/loading/Stages";
import { PageHeader } from "@/components/shell/PageHeader";
import { WalletProblem } from "@/components/shell/WalletProblem";
import { formatPercent, formatUsd } from "@/lib/format";
import { COMFORTABLE_HEALTH, healthStatus } from "@/lib/loanHealth";
import { section } from "@/server/apiResponse";
import { getJupiterLoans } from "@/server/loans/jupiterLend";
import { getKaminoLoans } from "@/server/loans/kamino";
import type { Loan } from "@/server/loans/types";
import { openWallet } from "../openWallet";
import styles from "../../wallet.module.css";

export const metadata: Metadata = { title: "Loans" };

const STAGES: Stage[] = [
  { id: "kamino", label: "Kamino", source: "Kamino portfolio API" },
  { id: "jupiter", label: "Jupiter Lend", source: "Jupiter Lend API" },
];
const HEALTH_METHOD =
  "Health is collateral times its liquidation limit, divided by debt, at the lender's own prices. Below 1 the loan can be liquidated. Healthy (1.5 and up), Watch and At risk (under 1.1) are Solwise's labels.";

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
    about: "Each open Kamino loan with its health, collateral, debt and what to repay to bring health back to 1.5.",
    method: HEALTH_METHOD,
  },
  jupiter: {
    about: "Each open Jupiter Lend loan with its health, collateral, debt and what to repay to bring health back to 1.5.",
    method: `${HEALTH_METHOD} Most vaults price collateral in the borrowed token, so that token losing its peg does not change the health shown.`,
  },
} satisfies Record<string, Info>;

const TOUR: TourStep[] = [
  { target: "loans-health", title: "How safe the loans are", text: "Health compares what is locked with what is owed. Below 1 a loan can be liquidated; 1.5 and up is healthy." },
  { target: "loans-collateral", title: "What is locked", text: "The value of everything this wallet has locked so it could borrow." },
  { target: "loans-debt", title: "What is owed", text: "What this wallet has borrowed, counted the way each lender counts it." },
  { target: "loans-kamino", title: "Each loan, one by one", text: "Every open loan with its health and how much to repay to bring it back to a safe 1.5." },
];

/** The loader's height and the list's minimum, so "No open loans" keeps it; loan cards grow the list to fit them all. */
const LOAN_LIST_HEIGHT = 240;

function LoanList({ loans, protocol }: { loans: Loan[]; protocol: string }) {
  if (!loans.length) return <EmptyState icon="BuildingBankBulk">No open loans on {protocol}</EmptyState>;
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
  if (problem) return <WalletProblem title="Loans" message={problem} section="loans" />;

  const kamino = getKaminoLoans(address);
  const jupiter = getJupiterLoans(address);
  /** Each source settles on its own, so one failing lender does not hide the other's loans in the summary. */
  const both = Promise.all([section(kamino), section(jupiter)]);

  return (
    <StageProvider key={address} stages={STAGES}>
      <PageHeader title="Loans">
        <StageTrace />
      </PageHeader>
      <PageTour id="loans" steps={TOUR} />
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
                  icon="Activity"
                  title="Loan health"
                  term="health"
                  tour="loans-health"
                  info={INFO.health}
                  value={lowest === null ? undefined : lowest.toFixed(2)}
                  unit="lowest"
                  tag={lowest === null ? undefined : { label: healthStatus(lowest), tone: STATUS_TONE[healthStatus(lowest)] }}
                  empty="No open loans"
                  sentence={
                    lowest === null
                      ? "This wallet has no open loan on Kamino or Jupiter Lend."
                      : `The lowest health of its ${loans.length} ${loans.length === 1 ? "loan" : "loans"}. Below 1 a loan can be liquidated; ${COMFORTABLE_HEALTH} and up is healthy.`
                  }
                />
                <StatCard
                  icon="CurrencyDollarBulk"
                  title="Collateral"
                  term="collateral"
                  tour="loans-collateral"
                  info={INFO.collateral}
                  value={formatUsd(collateral)}
                  unit="deposited"
                  sentence="Everything this wallet has locked on Kamino and Jupiter Lend so that it could borrow."
                />
                <StatCard
                  icon="ReceiptDollarBulk"
                  title="Debt"
                  term="debt"
                  tour="loans-debt"
                  info={INFO.debt}
                  value={formatUsd(debt)}
                  unit="borrowed"
                  tag={collateral > 0 ? { label: `${formatPercent((debt / collateral) * 100)} of collateral`, tone: "neutral" } : undefined}
                  sentence="What this wallet owes, counted the way each lender counts it."
                />
              </div>
            );
          }}
        </StagePanel>
      </Suspense>
      <Panel icon="BuildingBankBulk" title="Kamino" info={INFO.kamino} tour="loans-kamino">
        <LoadBlock stage="kamino" height={LOAN_LIST_HEIGHT} fit="grow" load={kamino}>
          {(loans) => <LoanList loans={loans} protocol="Kamino" />}
        </LoadBlock>
      </Panel>
      <Panel icon="BuildingBankBulk" title="Jupiter Lend" info={INFO.jupiter}>
        <LoadBlock stage="jupiter" height={LOAN_LIST_HEIGHT} fit="grow" load={jupiter}>
          {(loans) => <LoanList loans={loans} protocol="Jupiter Lend" />}
        </LoadBlock>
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
          <StatsSkeleton />
          <BlockSkeleton height={280} />
        </>
      }
    >
      <LoansSection params={params} />
    </Suspense>
  );
}
