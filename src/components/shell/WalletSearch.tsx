"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { Icon } from "@/components/icons/Icon";
import button from "@/components/ui/Button.module.css";
import styles from "./WalletSearch.module.css";

type Props = {
  large?: boolean;
  /** Pre-fills the field with the wallet that is open. */
  initialAddress?: string;
  /** The wallet page to open; Holdings when left out. */
  section?: "loans";
};

/** The compact form is Loopo's search field and opens on Enter; the large one has a labelled button. */
export function WalletSearch({ large = false, initialAddress = "", section }: Props) {
  const router = useRouter();
  const [address, setAddress] = useState(initialAddress);

  function openWallet(event: FormEvent) {
    event.preventDefault();
    const trimmed = address.trim();
    if (trimmed) router.push(`/wallet/${encodeURIComponent(trimmed)}${section ? `/${section}` : ""}`);
  }

  return (
    <form className={large ? `${styles.form} ${styles.large}` : styles.form} onSubmit={openWallet} role="search">
      <span className={styles.field}>
        <Icon name="Search" size={16} className={styles.icon} />
        <input
          className={styles.input}
          value={address}
          onChange={(event) => setAddress(event.target.value)}
          placeholder={large ? "Paste a Solana wallet address" : "Search a wallet address"}
          aria-label="Solana wallet address"
          autoComplete="off"
          spellCheck={false}
        />
      </span>
      {large && (
        <button className={`${button.accent} ${button.large}`} type="submit">
          Check wallet
        </button>
      )}
    </form>
  );
}
