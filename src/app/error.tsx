"use client";

import { Alert02Icon } from "@hugeicons/core-free-icons";
import { EmptyState } from "@/components/dashboard/EmptyState";
import { Panel } from "@/components/dashboard/Panel";
import styles from "./error.module.css";

export default function ErrorPage({ retry }: { error: unknown; retry: () => void }) {
  return (
    <Panel icon={Alert02Icon} title="Data is unavailable right now">
      <EmptyState icon={Alert02Icon}>
        CoinGecko or a lending protocol did not answer.
        <button type="button" className={styles.retry} onClick={() => retry()}>
          Try again
        </button>
      </EmptyState>
    </Panel>
  );
}
