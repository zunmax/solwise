"use client";

import { usePathname } from "next/navigation";
import { WalletSearch } from "./WalletSearch";
import styles from "./TopBar.module.css";

/** Loopo's top bar above the content sheet, holding the wallet search; on a wallet page it starts with that wallet. */
export function TopBar() {
  const pathname = usePathname();
  const inPath = pathname.match(/^\/wallet\/([^/]+)/)?.[1];
  const address = inPath ? decodeURIComponent(inPath) : "";
  return (
    <div className={styles.bar}>
      {/* Keyed by page, so the field resets to the wallet that is open after each navigation. */}
      <WalletSearch key={pathname} initialAddress={address} section={pathname.endsWith("/loans") ? "loans" : undefined} />
    </div>
  );
}
