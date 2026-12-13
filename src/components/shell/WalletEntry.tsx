import type { IconName } from "@/components/icons/Icon";
import { Panel } from "@/components/dashboard/Panel";
import { WalletSearch } from "./WalletSearch";
import styles from "./WalletEntry.module.css";

type Props = {
  icon: IconName;
  title: string;
  text?: string;
  /** The wallet page the address opens; Holdings when left out. */
  section?: "loans";
};

/** The address form in a card sized to it, centred on the page. */
export function WalletEntry({ icon, title, text, section }: Props) {
  return (
    <div className={styles.frame}>
      <Panel icon={icon} title={title}>
        <div className={styles.entry}>
          {text && <p>{text}</p>}
          <WalletSearch section={section} />
        </div>
      </Panel>
    </div>
  );
}
