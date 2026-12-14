import type { Metadata } from "next";
import { Suspense } from "react";
import { BlockSkeleton } from "@/components/loading/Skeletons";
import { PageHeader } from "@/components/shell/PageHeader";
import { AddressEntry } from "@/components/shell/AddressEntry";

export async function generateMetadata({ searchParams }: PageProps<"/wallet">): Promise<Metadata> {
  return { title: (await searchParams).section === "loans" ? "Loans" : "Holdings" };
}

/** `?section=loans` sends the address to the Loans page instead of Holdings. */
async function WalletEntryForm({ searchParams }: Pick<PageProps<"/wallet">, "searchParams">) {
  const loans = (await searchParams).section === "loans";
  return (
    <>
      <PageHeader title={loans ? "Loans" : "Holdings"} />
      <AddressEntry
        icon={loans ? "BuildingBankBulk" : "WalletBulk"}
        title="Check a Solana wallet"
        destination={loans ? "loans" : "holdings"}
        text={
          loans
            ? "Paste a Solana wallet address and I will show its Kamino and Jupiter Lend loans, how close each is to liquidation, and what to repay to keep it safe."
            : "Paste a Solana wallet address and I will list its tokens, what they could really be sold for, and who can freeze or take them back."
        }
      />
    </>
  );
}

export default function WalletEntryPage({ searchParams }: PageProps<"/wallet">) {
  return (
    <Suspense fallback={<BlockSkeleton height={380} />}>
      <WalletEntryForm searchParams={searchParams} />
    </Suspense>
  );
}
