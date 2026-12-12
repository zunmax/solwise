import { Alert02Icon } from "@hugeicons/core-free-icons";
import type { ReactNode } from "react";
import { EmptyState } from "@/components/dashboard/EmptyState";
import { logFailure, rethrowUnlessDataFailure } from "@/server/apiResponse";
import { StageDone } from "./Stages";
import styles from "./StagePanel.module.css";

/** Without `stage` the content still fades in but marks no step, for summaries built from several steps. */
type Props<T> = { stage?: string; load: Promise<T>; children: (data: T) => ReactNode };

/**
 * Marks a step done in the step bar when its data arrives, for a step whose data only feeds a later step. It shows
 * nothing: the panels built on that later step show any failure. */
export async function StageMarker({ stage, load }: { stage: string; load: Promise<unknown> }) {
  try {
    await load;
  } catch (error) {
    rethrowUnlessDataFailure(error);
    return <StageDone id={stage} failed />;
  }
  return <StageDone id={stage} />;
}

/** Awaits one page step, marks it done in the step bar and fades its content in. A failure blanks only this part. */
export async function StagePanel<T>({ stage, load, children }: Props<T>) {
  let data: T;
  try {
    data = await load;
  } catch (error) {
    rethrowUnlessDataFailure(error);
    logFailure(error);
    return (
      <div className={styles.reveal}>
        {stage && <StageDone id={stage} failed />}
        <EmptyState icon={Alert02Icon}>This data is unavailable right now</EmptyState>
      </div>
    );
  }
  return (
    <div className={styles.reveal}>
      {stage && <StageDone id={stage} />}
      {children(data)}
    </div>
  );
}
