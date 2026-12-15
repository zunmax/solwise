import type { TokenPowers } from "@/server/tokenPowers/types";
import { formatAmount, formatPercent, formatUsd } from "./format";
import type { Tone } from "./tone";

/** What Solwise reads about the token a position leaves you holding: market figures from CoinGecko and the issuer's
powers from the token's mint account on Solana. Null means there is no figure; that part is then left out and the
others are reweighted. */
export type SafetyInputs = {
  /** Furthest fall below its expected price over 90 days ($1 for a plain dollar stablecoin, else its own trend), in
  percent; "market" for tokens that move with the market; null with no history. */
  priceGap: number | "market" | null;
  exitLiquidityUsd: number | null;
  exitShare: number | null;
  marketCapUsd: number | null;
  ageDays: number | null;
  holders: number | null;
  /** Null when the mint account could not be read. */
  powers: TokenPowers | null;
  notice: string | null;
  /** A CoinGecko read behind one of the parts failed. Scoring from the parts that loaded could raise the score, so it is not given. */
  readFailed: boolean;
};

export type SafetyPart = {
  key: "stability" | "exit" | "size" | "holders" | "controls";
  label: string;
  weight: number;
  /** 0 to 100, or null when CoinGecko has no figure for it. */
  score: number | null;
  /** Scored from a default because the figure could not be read; it does not count towards the parts a score needs. */
  assumed?: boolean;
  value: string;
  sentence: string;
};

export type Safety = {
  /** 0 to 100, rounded to 5; null when fewer than three parts could be scored. */
  score: number | null;
  band: { label: string; tone: Tone };
  parts: SafetyPart[];
  /** Why the score was capped, such as a pause or a depeg; null when it was not. */
  cap: string | null;
};

/** The published weight of each part, in percent of the score. */
export const SAFETY_WEIGHTS = { stability: 30, exit: 25, size: 20, holders: 15, controls: 10 } as const;
/** The lowest score of each band: Strong, Fair and Weak; below Weak is Poor. */
export const BAND_FLOORS = { strong: 75, fair: 55, weak: 35 } as const;

/** A score built from fewer parts than this would rest on one or two numbers, so the position shows "Not scored". */
const MIN_PARTS = 3;
/** A depeg or an incident caps the score here, so good holder numbers cannot average away a broken token. */
const CAP_SCORE = 20;
/** A fall this far below the expected price is a depeg. */
const DEPEG_GAP = 5;

const step = (value: number, levels: [number, number][], otherwise: number) =>
  levels.find(([threshold]) => value >= threshold)?.[1] ?? otherwise;

function stabilityPart(gap: SafetyInputs["priceGap"]): SafetyPart {
  const base = { key: "stability", label: "Price stability", weight: SAFETY_WEIGHTS.stability } as const;
  if (gap === "market") return { ...base, score: null, value: "Moves with the market", sentence: "Its price follows the market, so a fall is exposure rather than a failure; this part is left out." };
  if (gap === null) return { ...base, score: null, value: "No price history", sentence: "CoinGecko has no daily price for it, so this part is left out." };
  const score = gap <= 0.5 ? 100 : gap <= 2 ? 70 : gap <= 5 ? 40 : 0;
  return { ...base, score, value: `${formatPercent(gap)} below expected`, sentence: score >= 70 ? "It has held its expected price over the last 90 days." : "It has fallen below its expected price in the last 90 days." };
}

function exitPart(liquidity: number | null, share: number | null): SafetyPart {
  const base = { key: "exit", label: "Exit liquidity", weight: SAFETY_WEIGHTS.exit } as const;
  if (liquidity === null) return { ...base, score: null, value: "No pools", sentence: "CoinGecko lists no pool to sell it into." };
  const thin = share !== null && share < 0.05;
  const score = Math.min(step(liquidity, [[1_000_000, 100], [250_000, 70], [50_000, 40]], 10), thin ? 20 : 100);
  return {
    ...base,
    score,
    value: `${formatUsd(liquidity)} to sell into`,
    sentence: thin ? "Its pools hold almost only this token, so selling it moves the price a lot." : score >= 70 ? "There is real money in its pools to sell into." : "Its pools are thin, so a large sale would move the price.",
  };
}

function sizePart(marketCap: number | null, ageDays: number | null): SafetyPart {
  const base = { key: "size", label: "Size and track record", weight: SAFETY_WEIGHTS.size } as const;
  if (marketCap === null && ageDays === null) return { ...base, score: null, value: "Unknown", sentence: "CoinGecko has no size or history for it." };
  const sizeScore = marketCap === null ? null : step(marketCap, [[500e6, 100], [100e6, 75], [10e6, 50], [1e6, 25]], 0);
  const ageScore = ageDays === null ? null : step(ageDays, [[730, 100], [365, 70], [182, 40]], 10);
  const scores = [sizeScore === null ? null : [sizeScore, 12], ageScore === null ? null : [ageScore, 8]].filter((entry): entry is number[] => entry !== null);
  const score = scores.reduce((sum, [value, weight]) => sum + value * weight, 0) / scores.reduce((sum, [, weight]) => sum + weight, 0);
  const age = ageDays === null ? null : ageDays >= 365 ? `${(ageDays / 365).toFixed(1)} years` : `${Math.round(ageDays)} days`;
  return {
    ...base,
    score,
    value: [marketCap === null ? null : formatUsd(marketCap), age].filter(Boolean).join(", "),
    sentence: score >= 70 ? "A lot of money has trusted it for a long time." : "It is small or young, so it has less of a record.",
  };
}

function holdersPart(holders: number | null): SafetyPart {
  const base = { key: "holders", label: "Holders", weight: SAFETY_WEIGHTS.holders } as const;
  if (holders === null) return { ...base, score: null, value: "Unknown", sentence: "CoinGecko has no holder count for it." };
  const score = step(holders, [[50_000, 100], [5_000, 70], [1_000, 40]], 10);
  return { ...base, score, value: `${formatAmount(holders)} wallets`, sentence: score >= 70 ? "Ownership is spread across many wallets." : "Few wallets hold it." };
}

/** Taking tokens back from any wallet is the strongest power, then freezing a holder or pausing every transfer. Powers
the chain read but could not confirm count halfway, the same as freezing; a mint account that could not be read at all
leaves the token not scored (`readFailed`). */
function controlsPart(powers: TokenPowers | null, notice: string | null): SafetyPart {
  const base = { key: "controls", label: "Controls and warnings", weight: SAFETY_WEIGHTS.controls } as const;
  const held = powers ? [powers.canTakeBack, powers.canFreeze, powers.canPause] : [];
  const known = held.length > 0 && !held.includes("unknown");
  const powerScore = !known ? 50 : powers!.canTakeBack === "yes" ? 20 : powers!.canFreeze === "yes" || powers!.canPause === "yes" ? 50 : 100;
  const score = Math.max(0, powerScore - (notice ? 30 : 0));
  const named = known
    ? [powers!.canTakeBack === "yes" && "take back", powers!.canFreeze === "yes" && "freeze", powers!.canPause === "yes" && "pause"].filter(Boolean)
    : [];
  return {
    ...base,
    score,
    assumed: !known && !notice,
    value: [known ? (named.length ? `Issuer can ${named.join(", ")}` : "No issuer powers") : "Powers unknown", notice ? "CoinGecko warning" : null]
      .filter(Boolean)
      .join(", "),
    sentence: notice
      ? `CoinGecko notes: ${notice}`
      : !known
        ? "Its issuer's powers could not be confirmed on Solana, so they count as halfway."
        : powers!.canTakeBack === "yes"
          ? "The issuer can move or burn tokens in any holder's wallet."
          : named.length
            ? "The issuer can freeze holders' tokens or pause transfers."
            : "No one can freeze, pause or take back holders' tokens.",
  };
}

function bandOf(score: number): Safety["band"] {
  if (score >= BAND_FLOORS.strong) return { label: "Strong", tone: "good" };
  if (score >= BAND_FLOORS.fair) return { label: "Fair", tone: "brand" };
  if (score >= BAND_FLOORS.weak) return { label: "Weak", tone: "warn" };
  return { label: "Poor", tone: "bad" };
}

/** Solwise's own safety score, from CoinGecko data and the token's mint account on Solana. Published weights: price
stability 30, exit liquidity 25, size and track record 20, holders 15, controls and warnings 10. `incident` (a protocol
pause) and a depeg cap it. */
export function scoreSafety(inputs: SafetyInputs, incident: string | null): Safety {
  const parts = [
    stabilityPart(inputs.priceGap),
    exitPart(inputs.exitLiquidityUsd, inputs.exitShare),
    sizePart(inputs.marketCapUsd, inputs.ageDays),
    holdersPart(inputs.holders),
    controlsPart(inputs.powers, inputs.notice),
  ];
  const scored = parts.filter((part): part is SafetyPart & { score: number } => part.score !== null);
  const gap = inputs.priceGap;
  const cap = incident ?? (typeof gap === "number" && gap > DEPEG_GAP ? `Fell ${formatPercent(gap)} below its expected price` : null);
  if (inputs.readFailed || scored.filter((part) => !part.assumed).length < MIN_PARTS) {
    return { score: null, band: { label: "Not scored", tone: "neutral" }, parts, cap };
  }
  const weighted = scored.reduce((sum, part) => sum + part.score * part.weight, 0) / scored.reduce((sum, part) => sum + part.weight, 0);
  const score = Math.round(Math.min(weighted, cap ? CAP_SCORE : 100) / 5) * 5;
  return { score, band: bandOf(score), parts, cap };
}
