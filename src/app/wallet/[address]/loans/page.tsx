import { Activity01Icon, BankIcon, Coins01Icon, Money03Icon } from "@hugeicons/core-free-icons";
import { Suspense } from "react";
import { EmptyState } from "@/components/dashboard/EmptyState";
import { LoanCard, STATUS_TONE } from "@/components/dashboard/LoanCard";
import grid from "@/components/dashboard/PageGrid.module.css";
import { Panel } from "@/components/dashboard/Panel";
import { StatCard } from "@/components/dashboard/StatCard";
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

const STAGES: Stage[] = [
  { id: "kamino", label: "Kamino", source: "Kamino API /portfolio/{wallet}" },
  { id: "jupiter", label: "Jupiter Lend", source: "Jupiter Lend API" },
];
const LABEL_NOTE = "Healthy, Watch and At risk are Bagcheck's own thresholds, not protocol or CoinGecko fields.";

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
  if (problem) return <WalletProblem title="Loans" message={problem} />;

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
                  metrics={[{ value: formatUsd(collateral), label: "Deposited" }]}
                />
                <StatCard
                  icon={Money03Icon}
                  title="Debt"
                  note="As the protocols count it"
                  metrics={[{ value: formatUsd(debt), label: "Borrowed" }]}
                />
              </div>
            );
          }}
        </StagePanel>
      </Suspense>
      <Panel icon={BankIcon} title="Kamino" source={`Kamino API. ${LABEL_NOTE}`}>
        <Suspense fallback={<BlockSkeleton height={240} />}>
          <StagePanel stage="kamino" load={kamino}>
            {(loans) => <LoanList loans={loans} protocol="Kamino" />}
          </StagePanel>
        </Suspense>
      </Panel>
      <Panel icon={BankIcon} title="Jupiter Lend" source={`Jupiter Lend API. ${LABEL_NOTE}`}>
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
          <StatsSkeleton />
          <BlockSkeleton height={280} />
        </>
      }
    >
      <LoansSection params={params} />
    </Suspense>
  );
}
