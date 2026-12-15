"use client";

import type { PlaygroundSpec } from "@/lib/learn/types";
import { CoinJar } from "./CoinJar";
import { DepthLab } from "./DepthLab";
import { HealthLab } from "./HealthLab";
import { LendingPoolLab } from "./LendingPoolLab";
import { MarketCapLab } from "./MarketCapLab";
import { MoodLab } from "./MoodLab";
import { PegLab } from "./PegLab";
import { PerpLab } from "./PerpLab";
import { PoolShareLab } from "./PoolShareLab";
import { PowersLab } from "./PowersLab";
import { PriceMoveLab } from "./PriceMoveLab";
import { RangeLab } from "./RangeLab";
import { RiskLevelLab } from "./RiskLevelLab";
import { SafetyLab } from "./SafetyLab";
import { SpotLab } from "./SpotLab";

/** The lesson's hands-on part, chosen by the lesson data. */
export function Playground({ spec }: { spec: PlaygroundSpec }) {
  switch (spec.kind) {
    case "jar":
      return <CoinJar action={spec.action} coinValue={spec.coinValue} unit={spec.unit} rate={spec.rate} coins={spec.coins} />;
    case "safety":
      return <SafetyLab />;
    case "riskLevel":
      return <RiskLevelLab />;
    case "lendingPool":
      return <LendingPoolLab />;
    case "poolShare":
      return <PoolShareLab focus={spec.focus} />;
    case "priceMove":
      return <PriceMoveLab withFees={spec.withFees} />;
    case "range":
      return <RangeLab />;
    case "perp":
      return <PerpLab mode={spec.mode} />;
    case "health":
      return <HealthLab mode={spec.mode} />;
    case "powers":
      return <PowersLab />;
    case "peg":
      return <PegLab mode={spec.mode} />;
    case "mood":
      return <MoodLab />;
    case "marketCap":
      return <MarketCapLab />;
    case "depth":
      return <DepthLab />;
    case "spot":
      return <SpotLab prompt={spec.prompt} items={spec.items} />;
  }
}
