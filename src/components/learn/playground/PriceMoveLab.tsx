"use client";

import { useState } from "react";
import { formatPercent, formatUsd } from "@/lib/format";
import { impermanentLoss } from "@/lib/impermanentLoss";
import { Compare, Lab, Readout, Slider } from "./parts";

const DEPOSIT = 10_000;

/**
 * Half SOL, half USDC in a full-range pool: move SOL's price and compare the pool with just holding, using the LP
 * planner's own impermanent-loss maths. With fees, the result is the planner's Net. */
export function PriceMoveLab({ withFees }: { withFees: boolean }) {
  const [move, setMove] = useState(100);
  const [fees, setFees] = useState(150);
  const ratio = 1 + move / 100;
  const held = (DEPOSIT / 2) * ratio + DEPOSIT / 2;
  const loss = impermanentLoss(ratio, null);
  const pool = held * (1 + loss);
  const net = fees + (pool - held);

  return (
    <Lab
      intro={`You put ${formatUsd(DEPOSIT)} in a SOL / USDC pool, half in each. Move SOL's price and compare the pool with just holding both tokens.`}
      controls={
        <>
          <Slider label="SOL's price moves" value={move} min={-80} max={300} step={5} display={formatPercent(move, true)} onChange={setMove} />
          {withFees && <Slider label="Fees earned" value={fees} min={0} max={1000} step={10} display={formatUsd(fees)} onChange={setFees} />}
        </>
      }
      result={
        <Readout
          label={withFees ? "Net" : "Impermanent loss"}
          value={withFees ? `${net >= 0 ? "+" : "−"}${formatUsd(Math.abs(net))}` : formatPercent(loss * 100)}
          tone={withFees ? (net >= 0 ? "good" : "bad") : move === 0 ? "neutral" : "warn"}
          say={
            withFees
              ? `Fees of ${formatUsd(fees)} minus an impermanent loss of ${formatUsd(held - pool)}. ${net >= 0 ? "The pool beat holding." : "Holding would have been better."}`
              : move === 0
                ? "No price move, so the pool and holding are worth the same."
                : `Holding would be worth ${formatUsd(held)}, the pool ${formatUsd(pool)}. The pool is ${formatUsd(held - pool)} behind, before any fees.`
          }
        >
          <Compare
            items={[
              { label: "Just holding", value: held, display: formatUsd(held) },
              { label: "In the pool", value: pool, display: formatUsd(pool), tone: "brand" },
              ...(withFees ? [{ label: "Pool + fees", value: pool + fees, display: formatUsd(pool + fees), tone: net >= 0 ? ("good" as const) : ("bad" as const) }] : []),
            ]}
          />
        </Readout>
      }
    />
  );
}
