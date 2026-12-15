"use client";

import { useState } from "react";
import { formatUsd } from "@/lib/format";
import { isTightExit } from "@/lib/yieldFinder";
import { Compare, Lab, Readout, Slider } from "./parts";

/** A lending market as a shared jar: change how much is lent out and see what you could take back right now. */
export function LendingPoolLab() {
  const [sizeM, setSizeM] = useState(50);
  const [lent, setLent] = useState(80);
  const [wantedM, setWantedM] = useState(5);
  /** Your deposit is part of the market, so it never exceeds it, even after the market shrinks. */
  const yoursM = Math.min(wantedM, sizeM);
  const free = sizeM * 1e6 * (1 - lent / 100);
  const yours = yoursM * 1e6;
  const tight = isTightExit({ kind: "withdraw", availableUsd: free, utilization: lent, queuedUsd: 0 });
  const waiting = Math.max(0, yours - free);

  return (
    <Lab
      intro="Borrowers take money out of the shared jar. Slide how much is lent out, then see how much of yours could leave today."
      controls={
        <>
          <Slider label="Money in the market" value={sizeM} min={10} max={200} step={5} display={`$${sizeM}M`} onChange={setSizeM} />
          <Slider label="Lent out to borrowers" value={lent} min={0} max={100} step={1} display={`${lent}%`} onChange={setLent} />
          <Slider label="Your deposit" value={yoursM} min={1} max={Math.min(50, sizeM)} step={1} display={`$${yoursM}M`} onChange={setWantedM} />
        </>
      }
      result={
        <Readout
          label="Free to leave now"
          value={formatUsd(free)}
          tone={tight ? "warn" : "good"}
          say={
            waiting > 0
              ? `${tight ? "Tight: " : ""}only ${formatUsd(free)} can leave now, so ${formatUsd(waiting)} of yours waits for borrowers to pay back.`
              : `${tight ? "Tight, but " : ""}all ${formatUsd(yours)} of yours could leave right now.`
          }
        >
          <Compare
            items={[
              { label: "Lent out", value: sizeM * 1e6 - free, display: formatUsd(sizeM * 1e6 - free), tone: "warn" },
              { label: "Free", value: free, display: formatUsd(free), tone: "good" },
              { label: "Yours", value: yours, display: formatUsd(yours), tone: "brand" },
            ]}
          />
        </Readout>
      }
    />
  );
}
