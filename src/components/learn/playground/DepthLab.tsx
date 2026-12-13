"use client";

import { useState } from "react";
import { formatPercent, formatUsd } from "@/lib/format";
import type { Tone } from "@/lib/learn/types";
import { Compare, Lab, Readout, Slider } from "./parts";

/** Colours match the Exit value table: green when all of it can be sold, amber for half or more, red for less. */
const toneOf = (share: number): Tone => (share >= 1 ? "good" : share >= 0.5 ? "warn" : "bad");

/** What you hold against what the market can absorb before the price falls 2%. */
export function DepthLab() {
  const [held, setHeld] = useState(40_000);
  const [depth, setDepth] = useState(9_000);
  const share = Math.min(1, depth / held);
  return (
    <Lab
      intro="Set how much of a token you hold, and how much buyers could take before its price falls 2%."
      controls={
        <>
          <Slider label="You hold" value={held} min={1000} max={100_000} step={1000} display={formatUsd(held)} onChange={setHeld} />
          <Slider label="Sellable within a 2% drop" value={depth} min={1000} max={100_000} step={1000} display={formatUsd(depth)} onChange={setDepth} />
        </>
      }
      result={
        <Readout
          label="Share you could sell"
          value={formatPercent(share * 100)}
          tone={toneOf(share)}
          say={
            share >= 1
              ? "All of it could be sold without pushing the price down 2%."
              : `Only ${formatUsd(depth)} of your ${formatUsd(held)} could go before the price falls 2%. Selling the rest would push it down further.`
          }
        >
          <Compare
            items={[
              { label: "On paper", value: held, display: formatUsd(held) },
              { label: "Sellable", value: Math.min(depth, held), display: formatUsd(Math.min(depth, held)), tone: toneOf(share) },
            ]}
          />
        </Readout>
      }
    />
  );
}
