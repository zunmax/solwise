"use client";

import { EmptyState } from "@/components/dashboard/EmptyState";
import { Panel } from "@/components/dashboard/Panel";
import button from "@/components/ui/Button.module.css";

export default function ErrorPage({ retry }: { error: unknown; retry: () => void }) {
  return (
    <Panel icon="AlertTriangleBulk" title="Data is unavailable right now">
      <EmptyState
        icon="AlertTriangleBulk"
        action={
          <button type="button" className={button.accent} onClick={() => retry()}>
            Try again
          </button>
        }
      >
        CoinGecko or a lending protocol did not answer.
      </EmptyState>
    </Panel>
  );
}
