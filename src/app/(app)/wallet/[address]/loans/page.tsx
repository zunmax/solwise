import type { Metadata } from "next";
import { Suspense } from "react";
import { EmptyState } from "@/components/dashboard/EmptyState";
import { LoanCard } from "@/components/wallet/LoanCard";
import { STATUS_TONE } from "@/components/wallet/loanStatus";
import grid from "@/components/dashboard/PageGrid.module.css";
import type { Info } from "@/components/dashboard/InfoButton";
import { Panel } from "@/components/dashboard/Panel";
import { StatCard } from "@/components/dashboard/StatCard";
import { LoadBlock } from "@/components/loading/LoadBlock";
import { BlockSkeleton, StatsSkeleton } from "@/components/loading/Skeletons";
import { StagePanel } from "@/components/loading/StagePanel";
import { StageTrace } from "@/components/loading/StageTrace";
import { StageProvider, type Stage } from "@/components/loading/Stages";
import { AddressBar } from "@/components/shell/AddressBar";
import { PageHeader } from "@/components/shell/PageHeader";
import { WalletProblem } from "@/components/shell/WalletProblem";
import { formatPercent, formatUsd } from "@/lib/format";
import { AT_RISK_HEALTH, COMFORTABLE_HEALTH, healthStatus } from "@/lib/loanHealth";
import { orNull, section } from "@/server/dataFailure";
import { getLoanCushions, type LoanCushion } from "@/server/loans/cushion";
import { getJupiterLoans } from "@/server/loans/jupiterLend";
import { getKaminoLoans } from "@/server/loans/kamino";
import { LENDERS, type Loan } from "@/server/loans/types";
import { openWallet } from "../openWallet";
import styles from "../../wallet.module.css";

export const metadata: Metadata = { title: "Loans" };

const STAGES: Stage[] = [
  { id: "kamino", label: "Kamino", source: "Kamino portfolio API" },
  { id: "jupiter", label: "Jupiter Lend", source: "Jupiter Lend API" },
];
const HEALTH_METHOD = `Health is collateral times its liquidation limit, divided by debt, at the lender's own prices. Below 1 the loan can be liquidated. Healthy (${COMFORTABLE_HEALTH} and up), Watch and At risk (under ${AT_RISK_HEALTH}) are Solwise's labels.`;
const CUSHION_METHOD =
  "The cushion is how far the collateral can fall against the debt before health reaches 1: a loan at health 2 can lose half. When one token decides the loan, such as SOL against USDC, the trigger price is today's price divided by health. The worst falls are from CoinGecko's daily prices over the last year, so a fall within a day can have gone deeper.";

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
    about: "Each open Kamino loan with its health, how far it can fall before liquidation, and what to repay to bring health back to 1.5.",
    method: `${HEALTH_METHOD} ${CUSHION_METHOD}`,
  },
  jupiter: {
    about: "Each open Jupiter Lend loan with its health, how far it can fall before liquidation, and what to repay to bring health back to 1.5.",
    method: `${HEALTH_METHOD} Most vaults price collateral in the borrowed token, so that token losing its peg does not change the health shown. ${CUSHION_METHOD}`,
  },
} satisfies Record<string, Info>;

/** The loader's height and the list's minimum, so "No open loans" keeps it; loan cards grow the list to fit them all. */
const LOAN_LIST_HEIGHT = 240;

type LoansWithCushions = { loans: Loan[]; cushions: Record<string, LoanCushion> | null };

/** The cushions only add to each card, so a failure to read their prices leaves the loans shown without them. */
const withCushions = async (loans: Loan[]): Promise<LoansWithCushions> => ({ loans, cushions: loans.length ? await orNull(getLoanCushions(loans)) : {} });

function LoanList({ loans, cushions, protocol }: LoansWithCushions & { protocol: string }) {
  if (!loans.length) return <EmptyState icon="BuildingBankBulk">No open loans on {protocol}</EmptyState>;
  return (
    <div className={styles.loans}>
      {loans.map((loan) => (
        <LoanCard key={loan.id} loan={loan} cushion={cushions?.[loan.id] ?? null} />
      ))}
    </div>
  );
}

async function LoansSection({ params }: Pick<PageProps<"/wallet/[address]/loans">, "params">) {
  const { address, problem } = await openWallet(params);
  if (problem) return <WalletProblem title="Loans" message={problem} section="loans" />;

  const kamino = getKaminoLoans(address);
  const jupiter = getJupiterLoans(address);
  /** Each source settles on its own, so one failing lender does not hide the other's loans in the summary. In LENDERS order. */
  const both = Promise.all([section(kamino), section(jupiter)]);

  return (
    <StageProvider key={address} stages={STAGES}>
      <PageHeader title="Loans">
        <StageTrace />
      </PageHeader>
      <AddressBar label="Wallet" address={address} copyLabel="wallet address" destination="loans" />
      <Suspense fallback={<StatsSkeleton />}>
        <StagePanel load={both}>
          {(sections) => {
            const loans = sections.flatMap((result) => (result.status === "ok" ? result.items : []));
            const lowest = loans.length ? Math.min(...loans.map((loan) => loan.health)) : null;
            const collateral = loans.reduce((sum, loan) => sum + loan.collateralUsd, 0);
            const debt = loans.reduce((sum, loan) => sum + loan.debtUsd, 0);
            /** A lender that could not be read is named and left out, never counted as holding no loan. */
            const read = LENDERS.filter((_, index) => sections[index].status === "ok");
            const unread = LENDERS.filter((_, index) => sections[index].status === "unavailable");
            const unreadNote = unread.length ? ` ${unread.join(" and ")} could not be read, so ${unread.length === 1 ? "it is" : "they are"} left out.` : "";
            const nothingRead = read.length === 0;
            return (
              <div className={grid.stats}>
                <StatCard
                  icon="Activity"
                  title="Loan health"
                  term="health"
                  info={INFO.health}
                  value={lowest === null ? undefined : lowest.toFixed(2)}
                  unit="lowest"
                  tag={lowest === null ? undefined : { label: healthStatus(lowest), tone: STATUS_TONE[healthStatus(lowest)] }}
                  empty={unread.length ? "Not known" : "No open loans"}
                  sentence={
                    lowest !== null
                      ? `${loans.length === 1 ? "The health of its only loan" : `The lowest health of its ${loans.length} loans`}. Below 1 a loan can be liquidated; ${COMFORTABLE_HEALTH} and up is healthy.${unreadNote}`
                      : nothingRead
                        ? `${LENDERS.join(" and ")} could not be read right now.`
                        : `This wallet has no open loan on ${read.join(" or ")}.${unreadNote}`
                  }
                />
                <StatCard
                  icon="CurrencyDollarBulk"
                  title="Collateral"
                  term="collateral"
                  info={INFO.collateral}
                  value={nothingRead ? undefined : formatUsd(collateral)}
                  unit="deposited"
                  empty="Not known"
                  sentence={`Everything this wallet has locked on ${(nothingRead ? LENDERS : read).join(" and ")} so that it could borrow.${unreadNote}`}
                />
                <StatCard
                  icon="ReceiptDollarBulk"
                  title="Debt"
                  term="debt"
                  info={INFO.debt}
                  value={nothingRead ? undefined : formatUsd(debt)}
                  unit="borrowed"
                  empty="Not known"
                  tag={collateral > 0 ? { label: `${formatPercent((debt / collateral) * 100)} of collateral`, tone: "neutral" } : undefined}
                  sentence={`What this wallet owes, counted the way each lender counts it.${unreadNote}`}
                />
              </div>
            );
          }}
        </StagePanel>
      </Suspense>
      <Panel icon="BuildingBankBulk" title="Kamino" info={INFO.kamino}>
        <LoadBlock stage="kamino" height={LOAN_LIST_HEIGHT} fit="grow" load={kamino.then(withCushions)}>
          {(list) => <LoanList {...list} protocol="Kamino" />}
        </LoadBlock>
      </Panel>
      <Panel icon="BuildingBankBulk" title="Jupiter Lend" info={INFO.jupiter}>
        <LoadBlock stage="jupiter" height={LOAN_LIST_HEIGHT} fit="grow" load={jupiter.then(withCushions)}>
          {(list) => <LoanList {...list} protocol="Jupiter Lend" />}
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
