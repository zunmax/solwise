import { AddressLine } from "./AddressLine";
import { AddressSearch, type AddressDestination } from "./AddressSearch";
import styles from "./AddressBar.module.css";

type Props = {
  /** What the page is, such as "Token check" or "Wallet", shown before the open address. */
  label: string;
  address: string;
  /** Names the address for the copy button, such as "JUP mint". */
  copyLabel: string;
  /** Where another address entered here leads. */
  destination: AddressDestination;
};

/** Under a page's header, in one band: the address the page shows, with a copy button, and a box to open another address. */
export function AddressBar({ label, address, copyLabel, destination }: Props) {
  return (
    <div className={styles.bar}>
      <AddressLine label={label} address={address} copyLabel={copyLabel} />
      <div className={styles.search}>
        <AddressSearch destination={destination} />
      </div>
    </div>
  );
}
