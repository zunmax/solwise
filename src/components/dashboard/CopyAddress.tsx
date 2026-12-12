"use client";

import { Copy01Icon, Tick02Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { useEffect, useState } from "react";
import { shortAddress } from "@/lib/format";
import styles from "./CopyAddress.module.css";

const CONFIRM_MS = 1500;

/** Shows an address shortened and copies it in full. The full address is also the tooltip, so it can be read. */
export function CopyAddress({ address, label = "address" }: { address: string; label?: string }) {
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
      className={copied ? `${styles.copy} ${styles.copied}` : styles.copy}
      onClick={copy}
      title={address}
      aria-label={copied ? `Copied ${label}` : `Copy ${label} ${address}`}
    >
      <span className="tabular">{shortAddress(address)}</span>
      <HugeiconsIcon icon={copied ? Tick02Icon : Copy01Icon} size={14} strokeWidth={2} />
      <span className={styles.status} aria-live="polite">
        {copied ? "Copied" : ""}
      </span>
    </button>
  );
}
