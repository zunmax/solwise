import { Wallet01Icon } from "@hugeicons/core-free-icons";
import { Panel } from "@/components/dashboard/Panel";
import { PageHeader } from "@/components/shell/PageHeader";
import { WalletSearch } from "@/components/shell/WalletSearch";
import styles from "./wallet.module.css";

export default function WalletEntryPage() {
  return (
    <>
      <PageHeader title="Wallet check" />
      <Panel icon={Wallet01Icon} title="Check a Solana wallet">
        <div className={styles.entry}>
          <p>
            Paste a Solana wallet address and I will list its tokens, what they could really be sold for, who can
            freeze or take them back, and how close its Kamino and Jupiter Lend loans are to liquidation.
          </p>
          <WalletSearch large />
        </div>
      </Panel>
    </>
  );
}
