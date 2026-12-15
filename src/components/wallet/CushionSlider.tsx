"use client";

import { useId, useState } from "react";
import { Badge } from "@/components/dashboard/Badge";
import { healthAfterFall, healthAfterRise } from "@/lib/cushion";
import { formatPercent } from "@/lib/format";
import { healthStatus } from "@/lib/loanHealth";
import { STATUS_TONE } from "./loanStatus";
import styles from "./CushionSlider.module.css";

type Props = {
  health: number;
  /** What moves: the collateral's value falling, or the debt token's price rising. */
  direction: "falls" | "rises";
  /** The token named in the question, or the whole collateral when no single token decides the loan. */
  subject: string;
};

/** The largest move the slider offers: a 90% fall, or a tripling of the debt token's price. */
const MAX_MOVE = { falls: 90, rises: 200 };

/** A what-if for one loan: drag to a price move and see the health it would leave, with the debt or collateral unchanged. */
export function CushionSlider({ health, direction, subject }: Props) {
  const [move, setMove] = useState(20);
  const id = useId();
  const after = direction === "falls" ? healthAfterFall(health, move / 100) : healthAfterRise(health, move / 100);
  const status = healthStatus(after);
  return (
    <div className={styles.whatIf}>
      <label htmlFor={id} className={styles.question}>
        If {subject} {direction === "falls" ? "fell" : "rose"} by <b className="tabular">{formatPercent(move)}</b>
      </label>
      <input
        id={id}
        className={styles.range}
        type="range"
        min={0}
        max={MAX_MOVE[direction]}
        step={1}
        value={move}
        onChange={(event) => setMove(Number(event.target.value))}
      />
      <p className={styles.answer} aria-live="polite">
        Health would be <b className="tabular">{after.toFixed(2)}</b>
        <Badge tone={STATUS_TONE[status]}>{status}</Badge>
      </p>
    </div>
  );
}
