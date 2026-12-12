import { Alert02Icon } from "@hugeicons/core-free-icons";
import { Panel } from "@/components/dashboard/Panel";
import { PageHeader } from "./PageHeader";
import { WalletSearch } from "./WalletSearch";
import styles from "./WalletProblem.module.css";

/** Shown instead of a wallet section when the address is invalid or the request limit is reached. */
export function WalletProblem({ title, message }: { title: string; message: string }) {
  return (
    <>
      <PageHeader title={title} />
      <Panel icon={Alert02Icon} title={message}>
        <div className={styles.entry}>
          <WalletSearch large />
        </div>
      </Panel>
    </>
  );
}
