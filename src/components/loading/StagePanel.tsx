import type { ReactNode } from "react";
import { EMPTY_STATE_HEIGHT, EmptyState } from "@/components/dashboard/EmptyState";
import { logFailure, rethrowUnlessDataFailure } from "@/server/apiResponse";
import { blockSize, type BlockSize } from "./blockSize";
import { StageDone } from "./Stages";
import styles from "./StagePanel.module.css";

/**
 * Without `stage` the content still develops in but marks no step, for summaries built from several steps. `size` keeps
 * the box its loader had; `lead` is text that needs no data, shown above the sized box and covered by the same loader. */
type Props<T> = { stage?: string; load: Promise<T>; size?: BlockSize; lead?: ReactNode; children: (data: T) => ReactNode };

/** A fixed box, at either width, too short to hold a full empty state without spilling over what sits below it. */
const tooShortForEmptyState = ({ height, phoneHeight, fit = "fixed" }: BlockSize) =>
  fit === "fixed" && Math.min(height, phoneHeight ?? height) < EMPTY_STATE_HEIGHT;

/** The content in its box: the whole block takes the size, or with a lead only the part under it does. */
function Block({ size, lead, children }: { size?: BlockSize; lead?: ReactNode; children: ReactNode }) {
  const sizing = size ? blockSize(size) : null;
  if (!sizing || lead === undefined) {
    return (
      <div className={`${styles.reveal} ${sizing ? sizing.className : styles.stretch}`} style={sizing?.style}>
        {children}
      </div>
    );
  }
  return (
    <div className={`${styles.reveal} ${styles.stretch}`}>
      {/** Its own wrapper, because the same lead element is also handed to the loader, and React flags a reused element that sits in a list. */}
      <div>{lead}</div>
      <div className={`${styles.body} ${sizing.className}`} style={sizing.style}>
        {children}
      </div>
    </div>
  );
}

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

/** Awaits one page step, marks it done in the step bar and develops its content in. A failure blanks only this part. */
export async function StagePanel<T>({ stage, load, size, lead, children }: Props<T>) {
  let data: T;
  try {
    data = await load;
  } catch (error) {
    rethrowUnlessDataFailure(error);
    logFailure(error);
    return (
      <Block size={size} lead={lead}>
        {stage && <StageDone id={stage} failed />}
        <EmptyState icon="AlertTriangleBulk" compact={size !== undefined && tooShortForEmptyState(size)}>
          This data is unavailable right now
        </EmptyState>
      </Block>
    );
  }
  return (
    <Block size={size} lead={lead}>
      {stage && <StageDone id={stage} />}
      {children(data)}
    </Block>
  );
}
