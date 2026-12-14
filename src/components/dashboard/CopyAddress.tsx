"use client";

import { useEffect, useState } from "react";
import { Icon } from "@/components/icons/Icon";
import { shortAddress } from "@/lib/format";
import styles from "./CopyAddress.module.css";

const CONFIRM_MS = 1500;

type Props = {
  address: string;
  label?: string;
  /** Shows the shortened address beside the icon, for a column or row that exists to show the address. */
  showAddress?: boolean;
};

/**
 * A copy icon that copies an address and turns into a tick for a moment, or a cross if the copy was refused. The full
 * address shows as its tooltip, so it can still be read. */
export function CopyAddress({ address, label = "address", showAddress = false }: Props) {
  const [result, setResult] = useState<"copied" | "failed" | null>(null);

  useEffect(() => {
    if (!result) return;
    const timer = setTimeout(() => setResult(null), CONFIRM_MS);
    return () => clearTimeout(timer);
  }, [result]);

  /** The browser refuses clipboard writes outside secure pages or without permission; the address stays in the tooltip then. */
  async function copy() {
    try {
      await navigator.clipboard.writeText(address);
      setResult("copied");
    } catch {
      setResult("failed");
    }
  }

  return (
    <button
      type="button"
      className={[styles.copy, showAddress && styles.withAddress, result && styles[result]].filter(Boolean).join(" ")}
      onClick={copy}
      title={address}
      aria-label={`Copy ${label}`}
    >
      {showAddress && <span className="tabular">{shortAddress(address)}</span>}
      <Icon name={result === "copied" ? "Check" : result === "failed" ? "X" : "Copy"} size={13} />
      {/* Screen readers hear the outcome; nothing extra is shown on screen. */}
      <span className={styles.announcement} aria-live="polite">
        {result === "copied" ? `${label} copied` : result === "failed" ? `Could not copy the ${label}` : ""}
      </span>
    </button>
  );
}
