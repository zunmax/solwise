import { BankIcon, Wallet01Icon } from "@hugeicons/core-free-icons";
import type { Metadata } from "next";
import { Suspense } from "react";
import { Panel } from "@/components/dashboard/Panel";
import { BlockSkeleton } from "@/components/loading/Skeletons";
import { PageHeader } from "@/components/shell/PageHeader";
import { WalletSearch } from "@/components/shell/WalletSearch";
import styles from "./wallet.module.css";

export async function generateMetadata({ searchParams }: PageProps<"/wallet">): Promise<Metadata> {
  return { title: (await searchParams).section === "loans" ? "Loans" : "Holdings" };
}

/** `?section=loans` sends the address to the Loans page instead of Holdings. */
async function WalletEntry({ searchParams }: Pick<PageProps<"/wallet">, "searchParams">) {
  const loans = (await searchParams).section === "loans";
  return (
    <>
      <PageHeader title={loans ? "Loans" : "Holdings"} />
      <Panel icon={loans ? BankIcon : Wallet01Icon} title="Check a Solana wallet">
        <div className={styles.entry}>
          <p>
            {loans
              ? "Paste a Solana wallet address and I will show its Kamino and Jupiter Lend loans, how close each is to liquidation, and what to repay to keep it safe."
              : "Paste a Solana wallet address and I will list its tokens, what they could really be sold for, and who can freeze or take them back."}
          </p>
          <WalletSearch large section={loans ? "loans" : undefined} />
        </div>
      </Panel>
    </>
  );
}

export default function WalletEntryPage({ searchParams }: PageProps<"/wallet">) {
  return (
    <Suspense fallback={<BlockSkeleton height={380} />}>
      <WalletEntry searchParams={searchParams} />
    </Suspense>
  );
}
