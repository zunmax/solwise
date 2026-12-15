"use client";

import { useState } from "react";
import { formatUsd } from "@/lib/format";
import { RISK_LEVELS } from "@/lib/yieldFinder";
import type { Exit, OpportunityKind } from "@/server/earn/types";
import styles from "./Playground.module.css";
import { Lab, Readout, Segment } from "./parts";

type Row = {
  name: string;
  note: string;
  kind: OpportunityKind;
  isolatedMarket?: true;
  safety: { score: number | null; cap: string | null };
  sizeUsd: number;
  marketExposed: boolean;
  exit: Exit;
};

/** Made-up options that each pass or fail a different part of the rules. */
const OPTIONS: Row[] = [
  { name: "Big lending market", note: "Safety 92%", kind: "lending", safety: { score: 92, cap: null }, sizeUsd: 48e6, marketExposed: false, exit: { kind: "withdraw", availableUsd: 9e6, utilization: 80, queuedUsd: 0 } },
  { name: "Small lending market", note: "Safety 80%", kind: "lending", safety: { score: 80, cap: null }, sizeUsd: 4e6, marketExposed: false, exit: { kind: "withdraw", availableUsd: 1.5e6, utilization: 60, queuedUsd: 0 } },
  { name: "Nearly full market", note: "Safety 88%, 97% lent out", kind: "lending", safety: { score: 88, cap: null }, sizeUsd: 30e6, marketExposed: false, exit: { kind: "withdraw", availableUsd: 0.9e6, utilization: 97, queuedUsd: 0 } },
  { name: "Curated vault", note: "Safety 85%, a curator picks markets, so never Safe", kind: "vault", safety: { score: 85, cap: null }, sizeUsd: 20e6, marketExposed: false, exit: { kind: "withdraw", availableUsd: null, utilization: null, queuedUsd: 0 } },
  { name: "Newer token", note: "Safety 58%", kind: "yield-dollar", safety: { score: 58, cap: null }, sizeUsd: 2e6, marketExposed: false, exit: { kind: "sell", liquidityUsd: 400_000 } },
  { name: "Broken token", note: "Fell 8% below its expected price", kind: "yield-dollar", safety: { score: 20, cap: "Fell below its expected price" }, sizeUsd: 3e6, marketExposed: false, exit: { kind: "sell", liquidityUsd: 100_000 } },
];

/** Picks a risk level and shows which options pass, using the Yield finder's own rules. */
export function RiskLevelLab() {
  const [levelId, setLevelId] = useState<(typeof RISK_LEVELS)[number]["id"]>("safe");
  const level = RISK_LEVELS.find((entry) => entry.id === levelId)!;
  const passing = OPTIONS.filter((option) => level.includes(option));

  return (
    <Lab
      intro="Pick a risk level and see which of these made-up options get through. The rules are the Yield finder's own."
      controls={
        <>
          <Segment label="Risk level" options={RISK_LEVELS.map((entry) => ({ value: entry.id, label: entry.label }))} value={levelId} onChange={setLevelId} />
          <p className={styles.intro}>
            <strong>{level.label}:</strong> {level.rule}.
          </p>
        </>
      }
      result={
        <Readout
          label="Options shown"
          value={`${passing.length} of ${OPTIONS.length}`}
          tone={levelId === "safe" ? "good" : levelId === "balanced" ? "brand" : "warn"}
          say={levelId === "all" ? "Everything shows every option, even the broken one. Read the warnings yourself." : "Fewer options, but the ones left meet the rule."}
        >
          <div className={styles.flags}>
            {OPTIONS.map((option) => (
              <div key={option.name} className={styles.flag}>
                <span>
                  <b>{option.name}</b>
                  <small>
                    {option.note} · {formatUsd(option.sizeUsd)}
                  </small>
                </span>
                <span className={level.includes(option) ? styles.pass : styles.fail}>{level.includes(option) ? "Shown" : "Hidden"}</span>
              </div>
            ))}
          </div>
        </Readout>
      }
    />
  );
}
