"use client";

import { useLinkStatus } from "next/link";
import { Spinner } from "@/components/loading/Spinner";
import styles from "./Sidebar.module.css";

/** A spinner on the clicked link while its page loads. Always rendered and only faded in, so the link never shifts. */
export function NavPending() {
  const { pending } = useLinkStatus();
  return (
    <span className={pending ? `${styles.pending} ${styles.pendingOn}` : styles.pending}>
      <Spinner size={14} />
    </span>
  );
}
