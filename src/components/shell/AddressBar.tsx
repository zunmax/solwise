import { CopyAddress } from "@/components/dashboard/CopyAddress";
import { shortAddress } from "@/lib/format";
import { AddressSearch, type AddressDestination } from "./AddressSearch";
import styles from "./AddressBar.module.css";

type Props = {
  /** What the page is, such as "Token check" or "Wallet", shown above the open address. */
  label: string;
  address: string;
  /** Names the address for the copy button, such as "JUP mint". */
  copyLabel: string;
  /** Where another address entered here leads. */
  destination: AddressDestination;
};

/** Under a page's header, in one card: the address the page shows, with a copy button, and a box to open another address. */
export function AddressBar({ label, address, copyLabel, destination }: Props) {
  return (
    <section className={styles.bar}>
      <div className={styles.who}>
        <span className={styles.label}>{label}</span>
        <span className={styles.address}>
          <span className="tabular" title={address}>
            {shortAddress(address)}
          </span>
          <CopyAddress address={address} label={copyLabel} />
        </span>
      </div>
      <div className={styles.search}>
        <AddressSearch destination={destination} />
      </div>
    </section>
  );
}
