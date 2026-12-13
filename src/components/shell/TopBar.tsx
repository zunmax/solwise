"use client";

import { usePathname } from "next/navigation";
import { WalletSearch } from "./WalletSearch";
import styles from "./TopBar.module.css";

/** Loopo's top bar above the content sheet, holding the wallet search. On the Loans page it opens a wallet's loans. */
export function TopBar() {
  const pathname = usePathname();
  return (
    <div className={styles.bar}>
      {/* Keyed by page, so the field is empty again after each navigation. */}
      <WalletSearch key={pathname} section={pathname.endsWith("/loans") ? "loans" : undefined} />
    </div>
  );
}
