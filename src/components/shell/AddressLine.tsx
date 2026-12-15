import { CopyAddress } from "@/components/dashboard/CopyAddress";
import styles from "./AddressLine.module.css";

type Props = {
  /** What the address belongs to, such as a platform's name, shown before it. */
  label: string;
  address: string;
  /** Names the address for the copy button, such as "Hylo Earn Pool address". */
  copyLabel: string;
};

/** The line under a page's title: what the page shows, then its address, shortened, with a copy button. */
export function AddressLine({ label, address, copyLabel }: Props) {
  return (
    <p className={styles.line}>
      {label}
      <CopyAddress address={address} label={copyLabel} showAddress />
    </p>
  );
}
