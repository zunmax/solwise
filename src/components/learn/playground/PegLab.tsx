"use client";

import { useState } from "react";
import { formatPercent, formatUsd } from "@/lib/format";
import type { Tone } from "@/lib/learn/types";
import { Compare, Lab, Readout, Slider } from "./parts";

const COINS = 1000;

/** How far from $1 a dollar stablecoin sits, in words for a beginner. These are teaching labels, not Solwise rules. */
function describe(gap: number): { label: string; tone: Tone } {
  if (gap <= 0.5) return { label: "A normal wiggle", tone: "good" };
  if (gap <= 2) return { label: "Drifting", tone: "warn" };
  return { label: "Depegged", tone: "bad" };
}

/** A dollar stablecoin's price, or two exchanges' prices, and what each means for the coins you hold. */
export function PegLab({ mode }: { mode: "value" | "spread" }) {
  return mode === "value" ? <ValueLab /> : <SpreadLab />;
}

function ValueLab() {
  const [price, setPrice] = useState(1);
  /** Rounded to 0.01% so that a slider stop such as $0.980 reads as exactly 2%, not 2.0000000000000018%. */
  const gap = Math.round(Math.abs(price - 1) * 10_000) / 100;
  const { label, tone } = describe(gap);
  return (
    <Lab
      intro={`You hold ${COINS.toLocaleString("en-US")} of a dollar stablecoin. Slide its price and see what they're worth.`}
      controls={<Slider label="Its price" value={price} min={0.9} max={1.02} step={0.002} display={`$${price.toFixed(3)}`} onChange={setPrice} />}
      result={
        <Readout
          label="Your coins are worth"
          value={formatUsd(COINS * price)}
          tone={tone}
          say={`${label}: ${formatPercent(gap)} away from $1. ${gap > 2 ? "Something is wrong, such as doubts about the money behind it." : gap > 0.5 ? "Worth watching: a move this size can be the start of a depeg." : "Small moves around $1 are normal."}`}
        >
          <Compare
            items={[
              { label: "At $1", value: COINS, display: formatUsd(COINS) },
              { label: "Now", value: COINS * price, display: formatUsd(COINS * price), tone },
            ]}
          />
        </Readout>
      }
    />
  );
}

function SpreadLab() {
  const [low, setLow] = useState(0.97);
  const [high, setHigh] = useState(1);
  const cheap = Math.min(low, high);
  const dear = Math.max(low, high);
  const spread = Math.round(((dear - cheap) / dear) * 10_000) / 100;
  const { tone } = describe(spread);
  return (
    <Lab
      intro="Two exchanges quote the same dollar stablecoin. Slide their prices and read the gap between them."
      controls={
        <>
          <Slider label="Exchange A" value={low} min={0.9} max={1.02} step={0.002} display={`$${low.toFixed(3)}`} onChange={setLow} />
          <Slider label="Exchange B" value={high} min={0.9} max={1.02} step={0.002} display={`$${high.toFixed(3)}`} onChange={setHigh} />
        </>
      }
      result={
        <Readout
          label="Gap between exchanges"
          value={formatPercent(spread)}
          tone={tone}
          say={spread <= 0.5 ? "The exchanges agree: markets are calm." : "A wide gap means some markets are stressed. Be careful selling on the cheap one."}
        >
          <Compare
            items={[
              { label: "Exchange A", value: low, display: `$${low.toFixed(3)}`, tone: low < high ? "warn" : "neutral" },
              { label: "Exchange B", value: high, display: `$${high.toFixed(3)}`, tone: high < low ? "warn" : "neutral" },
            ]}
          />
        </Readout>
      }
    />
  );
}
