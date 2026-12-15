"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { Icon } from "@/components/icons/Icon";
import button from "@/components/ui/Button.module.css";
import styles from "./AddressSearch.module.css";

/** Where the address leads: a wallet's Holdings or Loans, the Token check of a token's mint, or Token check weighing the
token in `base` against the one entered. */
export type AddressDestination = "holdings" | "loans" | "token" | "weigh-token";

const FORMS: Record<AddressDestination, { placeholder: string; label: string; button: string; href: (address: string, base: string) => string }> = {
  holdings: { placeholder: "Paste a Solana wallet address", label: "Solana wallet address", button: "Check wallet", href: (address) => `/wallet/${address}` },
  loans: { placeholder: "Paste a Solana wallet address", label: "Solana wallet address", button: "Check wallet", href: (address) => `/wallet/${address}/loans` },
  token: { placeholder: "Paste a Solana token address", label: "Solana token address", button: "Check token", href: (address) => `/token?mint=${address}` },
  "weigh-token": {
    placeholder: "Paste another token's address",
    label: "Address of the token to weigh it against",
    button: "Weigh up",
    href: (address, base) => `/token?mint=${base}&vs=${address}`,
  },
};

/** The address field with its button. Starts empty; the app never fills in an address. `base` is the token already open. */
export function AddressSearch({ destination, base = "" }: { destination: AddressDestination; base?: string }) {
  const router = useRouter();
  const [address, setAddress] = useState("");
  const form = FORMS[destination];

  function open(event: FormEvent) {
    event.preventDefault();
    const trimmed = address.trim();
    if (trimmed) router.push(form.href(encodeURIComponent(trimmed), encodeURIComponent(base)));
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
          autoCapitalize="none"
          autoCorrect="off"
          spellCheck={false}
        />
      </span>
      <button className={`${button.accent} ${button.large} ${styles.go}`} type="submit">
        {form.button}
      </button>
    </form>
  );
}
