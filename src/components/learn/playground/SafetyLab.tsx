"use client";

import { useState } from "react";
import { scoreSafety, type SafetyPart } from "@/lib/safety";
import type { Answer } from "@/server/tokenPowers/types";
import { Compare, Lab, Readout, Segment, Slider, Toggle } from "./parts";

const LIQUIDITY = [20_000, 100_000, 500_000, 2_000_000];
const MARKET_CAP = [5e6, 50e6, 200e6, 1e9];
const HOLDERS = [500, 3_000, 20_000, 100_000];
/** The part names the safety lesson teaches, shorter than the Yield finder's own labels. */
const PART_NAMES: Record<SafetyPart["key"], string> = {
  stability: "Steady price",
  exit: "Easy to sell",
  size: "Size, age",
  holders: "Holders",
  controls: "Controls",
};
const money = (value: number) => (value >= 1e9 ? `$${value / 1e9}B` : value >= 1e6 ? `$${value / 1e6}M` : `$${value / 1e3}k`);

/** Builds a token from its five parts and scores it with the Yield finder's own safety score. */
export function SafetyLab() {
  const [gap, setGap] = useState(0.5);
  const [market, setMarket] = useState(false);
  const [liquidity, setLiquidity] = useState(LIQUIDITY[2]);
  const [cap, setCap] = useState(MARKET_CAP[2]);
  const [age, setAge] = useState(1095);
  const [holders, setHolders] = useState(HOLDERS[2]);
  const [power, setPower] = useState<"none" | "freeze" | "takeBack">("freeze");

  const yes = (on: boolean): Answer => (on ? "yes" : "no");
  const safety = scoreSafety(
    {
      priceGap: market ? "market" : gap,
      exitLiquidityUsd: liquidity,
      exitShare: null,
      marketCapUsd: cap,
      ageDays: age,
      holders,
      powers: { canFreeze: yes(power === "freeze"), canTakeBack: yes(power === "takeBack"), canPause: "no", canMint: "yes" },
      notice: null,
      readFailed: false,
    },
    null,
  );

  return (
    <Lab
      intro="Build a token and watch its safety score change. These are the same rules the Yield finder uses."
      controls={
        <>
          <Toggle label="Moves with the market, like SOL" on={market} onChange={setMarket} />
          {!market && <Slider label="Fell below its expected price by" value={gap} min={0} max={10} step={0.5} display={`${gap}%`} onChange={setGap} />}
          <Segment label="Money in its pools" options={LIQUIDITY.map((value) => ({ value, label: money(value) }))} value={liquidity} onChange={setLiquidity} />
          <Segment label="Market cap" options={MARKET_CAP.map((value) => ({ value, label: money(value) }))} value={cap} onChange={setCap} />
          <Segment
            label="Trading for"
            options={[
              { value: 90, label: "3 months" },
              { value: 365, label: "1 year" },
              { value: 1095, label: "3 years" },
            ]}
            value={age}
            onChange={setAge}
          />
          <Segment label="Holders" options={HOLDERS.map((value) => ({ value, label: value.toLocaleString("en-US") }))} value={holders} onChange={setHolders} />
          <Segment
            label="The issuer can"
            options={[
              { value: "none", label: "Do nothing" },
              { value: "freeze", label: "Freeze" },
              { value: "takeBack", label: "Take back" },
            ]}
            value={power}
            onChange={setPower}
          />
        </>
      }
      result={
        <Readout
          label="Safety score"
          value={safety.score === null ? "Not scored" : `${safety.score}%`}
          tone={safety.band.tone}
          say={
            safety.cap
              ? `${safety.cap}, so the score stops at 20%. A broken price can't be averaged away.`
              : market
                ? "It moves with the market, so price stability is left out and the other parts count for more."
                : `${safety.band.label}. Each part is scored out of 100, then weighted by its points.`
          }
        >
          <Compare
            items={safety.parts.map((part) => ({
              label: `${PART_NAMES[part.key]} (${part.weight})`,
              value: part.score ?? 0,
              display: part.score === null ? "Left out" : String(Math.round(part.score)),
              tone: part.score === null ? "neutral" : part.score >= 70 ? "good" : part.score >= 40 ? "warn" : "bad",
            }))}
          />
        </Readout>
      }
    />
  );
}
