"use client";

import { Search01Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import styles from "./WalletSearch.module.css";

type Props = {
  large?: boolean;
  /** Pre-fills the field with the wallet that is open. */
  initialAddress?: string;
  /** The wallet page to open; Holdings when left out. */
  section?: "loans";
};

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
      <input
        className={styles.input}
        value={address}
        onChange={(event) => setAddress(event.target.value)}
        placeholder="Paste a Solana wallet address"
        aria-label="Solana wallet address"
        autoComplete="off"
        spellCheck={false}
      />
      <button className={styles.button} type="submit" aria-label="Check wallet">
        <HugeiconsIcon icon={Search01Icon} size={18} strokeWidth={2} />
        {large && <span className={styles.buttonLabel}>Check wallet</span>}
      </button>
    </form>
  );
}
