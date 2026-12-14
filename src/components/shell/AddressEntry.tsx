import type { IconName } from "@/components/icons/Icon";
import { Panel } from "@/components/dashboard/Panel";
import { AddressSearch, type AddressDestination } from "./AddressSearch";
import styles from "./AddressEntry.module.css";

type Props = {
  icon: IconName;
  title: string;
  text?: string;
  destination: AddressDestination;
};

/** The address form in a card sized to it, centred on the page. */
export function AddressEntry({ icon, title, text, destination }: Props) {
  return (
    <div className={styles.frame}>
      <Panel icon={icon} title={title}>
        <div className={styles.entry}>
          {text && <p>{text}</p>}
          <AddressSearch destination={destination} />
        </div>
      </Panel>
    </div>
  );
}
