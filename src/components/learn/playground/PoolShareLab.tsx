"use client";

import { useState } from "react";
import { formatPercent, formatUsd } from "@/lib/format";
import { Compare, Lab, Readout, Slider } from "./parts";

const DAYS = 30;

/** Your slice of a pool and what it earns: your share times the fees the pool pays to its LPs. */
export function PoolShareLab({ focus }: { focus: "share" | "fees" }) {
  const [deposit, setDeposit] = useState(10_000);
  const [reserveK, setReserveK] = useState(1_000);
  const [volumeK, setVolumeK] = useState(2_000);
  const [fee, setFee] = useState(0.25);
  const [toLps, setToLps] = useState(84);

  /** The pool slider includes your deposit, so the share is never more than all of it. */
  const share = Math.min(1, deposit / (reserveK * 1000));
  const poolFees = volumeK * 1000 * (fee / 100);
  const lpFees = poolFees * (toLps / 100);
  const daily = lpFees * share;

  return (
    <Lab
      intro={
        focus === "share"
          ? "Add money to a pool and see how big your slice is, and what that slice earns from the day's swaps."
          : "Change how busy the pool is and what it charges, and follow each swap fee all the way to you."
      }
      controls={
        <>
          <Slider label="You add" value={deposit} min={1000} max={100_000} step={1000} display={formatUsd(deposit)} onChange={setDeposit} />
          <Slider label="The whole pool, with your money" value={reserveK} min={100} max={10_000} step={100} display={formatUsd(reserveK * 1000)} onChange={setReserveK} />
          <Slider label="Swapped in a day" value={volumeK} min={100} max={10_000} step={100} display={formatUsd(volumeK * 1000)} onChange={setVolumeK} />
          <Slider label="Swap fee" value={fee} min={0.01} max={1} step={0.01} display={`${fee.toFixed(2)}%`} onChange={setFee} />
          <Slider label="Share of the fee to LPs" value={toLps} min={50} max={100} step={1} display={`${toLps}%`} onChange={setToLps} />
        </>
      }
      result={
        <Readout
          label={focus === "share" ? "Your slice of the pool" : "You earn in a day"}
          value={focus === "share" ? formatPercent(share * 100) : formatUsd(daily)}
          tone="brand"
          say={`The pool collects ${formatUsd(poolFees)} in fees a day, and ${formatUsd(lpFees)} goes to LPs. Your ${formatPercent(share * 100)} slice is ${formatUsd(daily)} a day, about ${formatUsd(daily * DAYS)} in ${DAYS} days if trading stays the same.`}
        >
          <Compare
            items={[
              { label: "Pool's fees", value: poolFees, display: formatUsd(poolFees) },
              { label: "To LPs", value: lpFees, display: formatUsd(lpFees), tone: "good" },
              { label: "Yours", value: daily, display: formatUsd(daily), tone: "brand" },
            ]}
          />
        </Readout>
      }
    />
  );
}
