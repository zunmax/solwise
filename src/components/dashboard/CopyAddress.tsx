"use client";

import { Copy01Icon, Tick02Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { useEffect, useState } from "react";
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
 * A copy icon that copies an address and turns into a tick for a moment. The full address shows as its tooltip, so it
 * can still be read. */
export function CopyAddress({ address, label = "address", showAddress = false }: Props) {
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!copied) return;
    const timer = setTimeout(() => setCopied(false), CONFIRM_MS);
    return () => clearTimeout(timer);
  }, [copied]);

  /** The browser refuses clipboard writes outside secure pages; the address stays readable in the tooltip then. */
  async function copy() {
    try {
      await navigator.clipboard.writeText(address);
      setCopied(true);
    } catch {
      setCopied(false);
    }
  }

  return (
    <button
      type="button"
      className={[styles.copy, showAddress && styles.withAddress, copied && styles.copied].filter(Boolean).join(" ")}
      onClick={copy}
      title={address}
      aria-label={`Copy ${label}`}
    >
      {showAddress && <span className="tabular">{shortAddress(address)}</span>}
      <HugeiconsIcon icon={copied ? Tick02Icon : Copy01Icon} size={12} strokeWidth={2} />
      {/* Screen readers hear the confirmation; nothing extra is shown on screen. */}
      <span className={styles.announcement} aria-live="polite">
        {copied ? `${label} copied` : ""}
      </span>
    </button>
  );
}
