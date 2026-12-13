"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { Icon } from "@/components/icons/Icon";
import button from "@/components/ui/Button.module.css";
import styles from "./WalletSearch.module.css";

type Props = {
  /** The wallet page to open; Holdings when left out. */
  section?: "loans";
};

/** The address field with its button. Starts empty; the app never fills in an address. */
export function WalletSearch({ section }: Props) {
  const router = useRouter();
  const [address, setAddress] = useState("");

  function openWallet(event: FormEvent) {
    event.preventDefault();
    const trimmed = address.trim();
    if (trimmed) router.push(`/wallet/${encodeURIComponent(trimmed)}${section ? `/${section}` : ""}`);
  }

  return (
    <form className={styles.form} onSubmit={openWallet} role="search">
      <span className={styles.field}>
        <Icon name="Search" size={16} className={styles.icon} />
        <input
          className={styles.input}
          value={address}
          onChange={(event) => setAddress(event.target.value)}
          placeholder="Paste a Solana wallet address"
          aria-label="Solana wallet address"
          autoComplete="off"
          spellCheck={false}
        />
      </span>
      <button className={`${button.accent} ${button.large}`} type="submit">
        Check wallet
      </button>
    </form>
  );
}
