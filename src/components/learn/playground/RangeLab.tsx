"use client";

import { useState } from "react";
import { formatPercent, formatUsd } from "@/lib/format";
import { impermanentLoss, isInRange, type RangeWidth } from "@/lib/impermanentLoss";
import { Compare, Lab, Readout, Segment, Slider } from "./parts";

const START = 60;
const WIDTHS: Record<string, { label: string; width: RangeWidth }> = {
  narrow: { label: "±5%", width: 0.05 },
  middle: { label: "±15%", width: 0.15 },
  wide: { label: "±40%", width: 0.4 },
  full: { label: "Full", width: null },
};

/** A range around SOL's starting price: move the price and see when the position earns, what it holds, and what the move costs. */
export function RangeLab() {
  const [price, setPrice] = useState(64);
  const [widthKey, setWidthKey] = useState("middle");
  const { width } = WIDTHS[widthKey];
  const ratio = price / START;
  const inside = isInRange(ratio, width);
  const low = width === null ? null : START * (1 - width);
  const high = width === null ? null : START * (1 + width);
  const rangeLoss = impermanentLoss(ratio, width);
  const fullLoss = impermanentLoss(ratio, null);
  const holds = width === null || inside ? "some SOL and some USDC" : price < START ? "only SOL, the token that fell" : "only USDC, after selling all your SOL as it rose";

  return (
    <Lab
      intro={`SOL starts at ${formatUsd(START)}. Pick how wide your range is, then move the price and watch your position.`}
      controls={
        <>
          <Segment label="Your range" options={Object.entries(WIDTHS).map(([value, entry]) => ({ value, label: entry.label }))} value={widthKey} onChange={setWidthKey} />
          <Slider label="SOL's price now" value={price} min={30} max={100} step={1} display={formatUsd(price)} onChange={setPrice} />
        </>
      }
      result={
        <Readout
          label="Earning fees?"
          value={inside ? "Yes" : "No"}
          tone={inside ? "good" : "bad"}
          say={`${low === null ? "A full range always earns." : `Your range is ${formatUsd(low)} to ${formatUsd(high!)}.`} You hold ${holds}. The price move costs ${formatPercent(Math.abs(rangeLoss) * 100)} against holding, or ${formatPercent(Math.abs(fullLoss) * 100)} in a full range.`}
        >
          <Compare
            items={[
              { label: "Your range", value: Math.abs(rangeLoss), display: formatPercent(rangeLoss * 100), tone: "warn" },
              { label: "Full range", value: Math.abs(fullLoss), display: formatPercent(fullLoss * 100) },
            ]}
          />
        </Readout>
      }
    />
  );
}
