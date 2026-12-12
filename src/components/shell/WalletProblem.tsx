import { Alert02Icon } from "@hugeicons/core-free-icons";
import { Panel } from "@/components/dashboard/Panel";
import { PageHeader } from "./PageHeader";
import { WalletSearch } from "./WalletSearch";
import styles from "./WalletProblem.module.css";

type Props = {
  title: string;
  message: string;
  /** What was entered, kept in the field so a typo can be corrected. */
  address: string;
  /** The wallet page the retry leads back to; Holdings when left out. */
  section?: "loans";
};

/** Shown instead of a wallet section when the address is invalid or the request limit is reached. */
export function WalletProblem({ title, message, address, section }: Props) {
  return (
    <>
      <PageHeader title={title} />
      <Panel icon={Alert02Icon} title={message}>
        <div className={styles.entry}>
          <WalletSearch large initialAddress={address} section={section} />
        </div>
      </Panel>
    </>
  );
}
