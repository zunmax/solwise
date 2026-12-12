"use client";

import { Copy01Icon, Tick02Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { useEffect, useState } from "react";
import styles from "./CopyAddress.module.css";

const CONFIRM_MS = 1500;

/**
 * A copy icon that copies an address and turns into a tick for a moment. The full address shows as its tooltip, so it
 * can still be read. */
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
      aria-label={`Copy ${label}`}
    >
      <HugeiconsIcon icon={copied ? Tick02Icon : Copy01Icon} size={12} strokeWidth={2} />
      {/* Screen readers hear the confirmation; nothing extra is shown on screen. */}
      <span className={styles.announcement} aria-live="polite">
        {copied ? `${label} copied` : ""}
      </span>
    </button>
  );
}
