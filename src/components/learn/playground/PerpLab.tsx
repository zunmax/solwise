"use client";

import { useState } from "react";
import { FUNDING_PERIOD_HOURS, HOURS_PER_YEAR } from "@/lib/fundingCoins";
import { formatPercent, formatUsd } from "@/lib/format";
import { Compare, Lab, Meter, Readout, Segment, Slider } from "./parts";

type Mode = "pnl" | "funding" | "basis" | "openInterest";

/** Perps four ways: a bet's gain or loss, who pays funding, the basis against the coin, and open interest. */
export function PerpLab({ mode }: { mode: Mode }) {
  if (mode === "pnl") return <PnlLab />;
  if (mode === "funding") return <FundingLab />;
  if (mode === "basis") return <BasisLab />;
  return <OpenInterestLab />;
}

function PnlLab() {
  const [side, setSide] = useState<"long" | "short">("long");
  const [size, setSize] = useState(1000);
  const [move, setMove] = useState(10);
  const result = size * (move / 100) * (side === "long" ? 1 : -1);
  return (
    <Lab
      intro="Pick a side and a bet size, then move SOL's price. You never own any SOL; you only win or lose the difference."
      controls={
        <>
          <Segment
            label="Your side"
            options={[
              { value: "long", label: "Long: bet it goes up" },
              { value: "short", label: "Short: bet it goes down" },
            ]}
            value={side}
            onChange={setSide}
          />
          <Slider label="Bet size" value={size} min={100} max={10_000} step={100} display={formatUsd(size)} onChange={setSize} />
          <Slider label="SOL's price moves" value={move} min={-50} max={50} step={1} display={formatPercent(move, true)} onChange={setMove} />
        </>
      }
      result={
        <Readout
          label="You gain or lose"
          value={`${result >= 0 ? "+" : "−"}${formatUsd(Math.abs(result))}`}
          tone={result > 0 ? "good" : result < 0 ? "bad" : "neutral"}
          say={`A ${formatUsd(size)} ${side} ${result >= 0 ? "gains" : "loses"} ${formatUsd(Math.abs(result))} when SOL moves ${formatPercent(move, true)}. ${side === "long" ? "Longs win when the price rises." : "Shorts win when the price falls."}`}
        />
      }
    />
  );
}

function FundingLab() {
  const [rate, setRate] = useState(10);
  const [side, setSide] = useState<"long" | "short">("long");
  const size = 1000;
  const perPeriod = (size * (rate / 100) * FUNDING_PERIOD_HOURS) / HOURS_PER_YEAR;
  const youPay = (rate > 0 && side === "long") || (rate < 0 && side === "short");
  return (
    <Lab
      intro={`You hold a ${formatUsd(size)} perp. Slide the yearly funding rate and see who pays whom, every ${FUNDING_PERIOD_HOURS} hours.`}
      controls={
        <>
          <Segment
            label="Your side"
            options={[
              { value: "long", label: "Long" },
              { value: "short", label: "Short" },
            ]}
            value={side}
            onChange={setSide}
          />
          <Slider label="Funding, a year" value={rate} min={-30} max={30} step={1} display={formatPercent(rate, true)} onChange={setRate} />
        </>
      }
      result={
        <Readout
          label={`Every ${FUNDING_PERIOD_HOURS} hours`}
          value={rate === 0 ? "$0.00" : `${youPay ? "−" : "+"}$${Math.abs(perPeriod).toFixed(3)}`}
          tone={rate === 0 ? "neutral" : youPay ? "bad" : "good"}
          say={
            rate === 0
              ? "At zero, nobody pays anybody."
              : `${rate > 0 ? "Positive: longs pay shorts." : "Negative: shorts pay longs."} So you ${youPay ? "pay" : "receive"} about ${formatUsd(Math.abs((size * rate) / 100))} a year, if the rate stays the same.`
          }
        >
          <Meter
            share={(rate + 30) / 60}
            zones={[
              { width: 50, tone: "bad" },
              { width: 50, tone: "good" },
            ]}
            labels={["Shorts pay", "Longs pay"]}
          />
        </Readout>
      }
    />
  );
}

function BasisLab() {
  const spot = 100;
  const [perp, setPerp] = useState(101);
  const basis = (perp / spot - 1) * 100;
  return (
    <Lab
      intro={`The coin trades at ${formatUsd(spot)}. Slide the perp's price and read the basis: the gap as a percent of the coin's price.`}
      controls={<Slider label="Perp price" value={perp} min={95} max={105} step={0.25} display={`$${perp.toFixed(2)}`} onChange={setPerp} />}
      result={
        <Readout
          label="Basis"
          value={formatPercent(basis, true)}
          tone={basis > 0 ? "good" : basis < 0 ? "bad" : "neutral"}
          say={
            basis > 0
              ? "The perp costs more than the coin: traders pay extra to be long."
              : basis < 0
                ? "The perp is cheaper than the coin, often because traders are rushing to bet on a fall."
                : "No gap: the perp and the coin cost the same."
          }
        >
          <Compare
            items={[
              { label: "Coin", value: spot, display: `$${spot.toFixed(2)}` },
              { label: "Perp", value: perp, display: `$${perp.toFixed(2)}`, tone: "brand" },
            ]}
          />
        </Readout>
      }
    />
  );
}

function OpenInterestLab() {
  const start = 2000;
  const [opened, setOpened] = useState(400);
  const [closed, setClosed] = useState(200);
  const now = start + opened - closed;
  const money = (millions: number) => (Math.abs(millions) >= 1000 ? `$${(millions / 1000).toFixed(2)}B` : `$${millions}M`);
  return (
    <Lab
      intro={`Open interest starts at ${money(start)}. Open new bets and close old ones, and watch it move.`}
      controls={
        <>
          <Slider label="New bets opened" value={opened} min={0} max={1000} step={50} display={money(opened)} onChange={setOpened} />
          <Slider label="Bets closed" value={closed} min={0} max={1000} step={50} display={money(closed)} onChange={setClosed} />
        </>
      }
      result={
        <Readout
          label="Open interest now"
          value={money(now)}
          tone={now > start ? "good" : now < start ? "bad" : "neutral"}
          say={now > start ? "More money is betting than before." : now < start ? "Traders are closing more bets than they open." : "Opened and closed bets cancel out."}
        >
          <Compare
            items={[
              { label: "Before", value: start, display: money(start) },
              { label: "Now", value: now, display: money(now), tone: "brand" },
            ]}
          />
        </Readout>
      }
    />
  );
}
