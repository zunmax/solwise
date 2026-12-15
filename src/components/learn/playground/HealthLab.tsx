"use client";

import { useState } from "react";
import { formatPercent, formatUsd } from "@/lib/format";
import { STATUS_TONE } from "@/components/dashboard/loanStatus";
import { AT_RISK_HEALTH, COMFORTABLE_HEALTH, healthFactor, healthStatus, repaymentForHealth } from "@/lib/loanHealth";
import type { Tone } from "@/lib/learn/types";
import { Compare, Lab, Meter, Readout, Slider } from "./parts";

type Mode = "borrow" | "drop" | "liquidation" | "repay";

const COLLATERAL = 10_000;
const LIMIT = 0.75;

/** The meter runs from health 0.5 to 2; its zones are the loan-health labels. */
const METER_LOW = 0.5;
const METER_HIGH = 2;
const position = (health: number) => (Math.min(METER_HIGH, Math.max(METER_LOW, health)) - METER_LOW) / (METER_HIGH - METER_LOW);
const span = (from: number, to: number) => ((to - from) / (METER_HIGH - METER_LOW)) * 100;
const HEALTH_ZONES: { width: number; tone: Tone }[] = [
  { width: span(METER_LOW, 1), tone: "bad" },
  { width: span(1, AT_RISK_HEALTH), tone: "warn" },
  { width: span(AT_RISK_HEALTH, COMFORTABLE_HEALTH), tone: "brand" },
  { width: span(COMFORTABLE_HEALTH, METER_HIGH), tone: "good" },
];

const shown = (health: number) => (Number.isFinite(health) ? health.toFixed(2) : "No debt");

/** Borrowing four ways: how much you can borrow, how a price drop moves health, when liquidation starts, and what repaying does. */
export function HealthLab({ mode }: { mode: Mode }) {
  if (mode === "borrow") return <BorrowLab />;
  if (mode === "repay") return <RepayLab />;
  return <DropLab liquidation={mode === "liquidation"} />;
}

function BorrowLab() {
  const [collateral, setCollateral] = useState(COLLATERAL);
  const [ltv, setLtv] = useState(70);
  const [borrow, setBorrow] = useState(5000);
  const max = (collateral * ltv) / 100;
  const taken = Math.min(borrow, max);
  return (
    <Lab
      intro="Lock some SOL, pick the max LTV the lender allows, then choose how much to borrow."
      controls={
        <>
          <Slider label="SOL you lock" value={collateral} min={1000} max={50_000} step={500} display={formatUsd(collateral)} onChange={setCollateral} />
          <Slider label="Max LTV" value={ltv} min={50} max={85} step={1} display={`${ltv}%`} onChange={setLtv} />
          <Slider label="You borrow" value={taken} min={0} max={max} step={100} display={formatUsd(taken)} onChange={setBorrow} />
        </>
      }
      result={
        <Readout
          label="Most you can borrow"
          value={formatUsd(max)}
          tone="brand"
          say={`${ltv}% of ${formatUsd(collateral)} is ${formatUsd(max)}. You borrowed ${formatUsd(taken)}, which is now your debt, so ${formatUsd(max - taken)} of room is left.`}
        >
          <Compare
            items={[
              { label: "Locked", value: collateral, display: formatUsd(collateral) },
              { label: "Max borrow", value: max, display: formatUsd(max), tone: "brand" },
              { label: "Your debt", value: taken, display: formatUsd(taken), tone: "warn" },
            ]}
          />
        </Readout>
      }
    />
  );
}

function DropLab({ liquidation }: { liquidation: boolean }) {
  const [debt, setDebt] = useState(5000);
  const [drop, setDrop] = useState(liquidation ? 25 : 10);
  const collateral = COLLATERAL * (1 - drop / 100);
  const health = healthFactor({ collateralUsd: collateral, debtUsd: debt, liquidationThreshold: LIMIT });
  const status = healthStatus(health);
  const dropToOne = (1 - debt / (COLLATERAL * LIMIT)) * 100;
  return (
    <Lab
      intro={`You locked ${formatUsd(COLLATERAL)} of SOL. At a ${LIMIT * 100}% liquidation limit, the lender counts ${LIMIT * 100}% of it. Pick your debt, then let SOL's price fall.`}
      controls={
        <>
          <Slider label="Your debt" value={debt} min={1000} max={9000} step={250} display={formatUsd(debt)} onChange={setDebt} />
          <Slider label="SOL's price falls" value={drop} min={0} max={60} step={1} display={`−${drop}%`} onChange={setDrop} />
        </>
      }
      result={
        <Readout
          label="Loan health"
          value={shown(health)}
          tone={STATUS_TONE[status]}
          say={
            status === "Liquidation"
              ? `Below 1: a bot can now repay part of your debt and take some of your ${formatUsd(collateral)} of SOL, at a discount.`
              : liquidation
                ? `${status}. SOL can fall ${formatPercent(Math.max(0, dropToOne))} from its starting ${formatUsd(COLLATERAL)} before this loan can be liquidated.`
                : `${status}. ${formatUsd(collateral)} × ${LIMIT * 100}% ÷ ${formatUsd(debt)} = ${shown(health)}.`
          }
        >
          <Meter share={position(health)} zones={HEALTH_ZONES} labels={["Liquidation", "", "Watch", "Healthy"]} />
        </Readout>
      }
    />
  );
}

function RepayLab() {
  const [debt, setDebt] = useState(6000);
  const [repay, setRepay] = useState(0);
  const paid = Math.min(repay, debt);
  const loan = { collateralUsd: COLLATERAL, debtUsd: debt, liquidationThreshold: LIMIT };
  const needed = repaymentForHealth(loan, COMFORTABLE_HEALTH);
  const after = healthFactor({ ...loan, debtUsd: debt - paid });
  return (
    <Lab
      intro={`You locked ${formatUsd(COLLATERAL)} of SOL at a ${LIMIT * 100}% liquidation limit. Pick your debt, then repay some and watch health climb.`}
      controls={
        <>
          <Slider
            label="Your debt"
            value={debt}
            min={3000}
            max={7400}
            step={100}
            display={formatUsd(debt)}
            onChange={(value) => {
              setDebt(value);
              setRepay(0);
            }}
          />
          <Slider label="You repay" value={paid} min={0} max={debt} step={100} display={formatUsd(paid)} onChange={setRepay} />
        </>
      }
      result={
        <Readout
          label="Health after repaying"
          value={shown(after)}
          tone={STATUS_TONE[healthStatus(after)]}
          say={
            needed === 0
              ? `Already at ${COMFORTABLE_HEALTH} or above, so Solwise asks for no repayment.`
              : `Solwise would say: repay ${formatUsd(needed)} to reach ${COMFORTABLE_HEALTH}. ${paid >= needed ? "You did it." : `${formatUsd(needed - paid)} to go.`}`
          }
        >
          <Meter share={position(after)} zones={HEALTH_ZONES} labels={["Liquidation", "", "Watch", "Healthy"]} />
        </Readout>
      }
    />
  );
}
