"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { Icon } from "@/components/icons/Icon";
import button from "@/components/ui/Button.module.css";
import styles from "./AddressSearch.module.css";

/** Where the address leads: a wallet's Holdings or Loans, or the Token check of a token's mint. */
export type AddressDestination = "holdings" | "loans" | "token";

const FORMS: Record<AddressDestination, { placeholder: string; label: string; button: string; href: (address: string) => string }> = {
  holdings: { placeholder: "Paste a Solana wallet address", label: "Solana wallet address", button: "Check wallet", href: (address) => `/wallet/${address}` },
  loans: { placeholder: "Paste a Solana wallet address", label: "Solana wallet address", button: "Check wallet", href: (address) => `/wallet/${address}/loans` },
  token: { placeholder: "Paste a Solana token address", label: "Solana token address", button: "Check token", href: (address) => `/token?mint=${address}` },
};

/** The address field with its button. Starts empty; the app never fills in an address. */
export function AddressSearch({ destination }: { destination: AddressDestination }) {
  const router = useRouter();
  const [address, setAddress] = useState("");
  const form = FORMS[destination];

  function open(event: FormEvent) {
    event.preventDefault();
    const trimmed = address.trim();
    if (trimmed) router.push(form.href(encodeURIComponent(trimmed)));
  }

  return (
    <form className={styles.form} onSubmit={open} role="search">
      <span className={styles.field}>
        <Icon name="Search" size={16} className={styles.icon} />
        <input
          className={styles.input}
          value={address}
          onChange={(event) => setAddress(event.target.value)}
          placeholder={form.placeholder}
          aria-label={form.label}
          autoComplete="off"
          spellCheck={false}
        />
      </span>
      <button className={`${button.accent} ${button.large}`} type="submit">
        {form.button}
      </button>
    </form>
  );
}
