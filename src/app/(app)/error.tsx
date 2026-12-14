"use client";

import { EmptyState } from "@/components/dashboard/EmptyState";
import { Panel } from "@/components/dashboard/Panel";
import button from "@/components/ui/Button.module.css";
import styles from "@/components/shell/ProblemPanel.module.css";

export default function ErrorPage({ retry }: { error: unknown; retry: () => void }) {
  return (
    <Panel icon="AlertTriangleBulk" title="Data is unavailable right now">
      <EmptyState icon="AlertTriangleBulk">
        CoinGecko or a lending protocol did not answer.
        <button type="button" className={`${button.accent} ${styles.retry}`} onClick={() => retry()}>
          Try again
        </button>
      </EmptyState>
    </Panel>
  );
}
