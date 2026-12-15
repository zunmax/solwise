import { formatAmount, formatPercent, formatUsd } from "@/lib/format";
import { RISK_LEVELS } from "@/lib/yieldFinder";
import type { Exit, Opportunity } from "@/server/earn/types";

/** What Weigh up needs of a yield option: the yield finder's own fields and its safety result. */
export type Weighed = Opportunity & { safety: { score: number | null; cap: string | null } };

/** -1 favours the left option, 1 the right one, 0 neither. */
export type Lean = -1 | 0 | 1;

export type Point = { id: string; label: string; left: string; right: string; lean: Lean; why: string };

/** Yields that print the same to two decimals are level. */
const SAME_YIELD = 0.005;
/** Amounts within a tenth of each other are level: the figures are estimates. */
const SAME_AMOUNT = 1.1;

const SAFE_LEVEL = RISK_LEVELS[0];

/** The yield the finder ranks by: the 7-day average where the platform publishes one. */
export const headlineYield = (row: Opportunity) => row.apy7d ?? row.apy;

/** The option's name, with its platform when both options share a name, such as two "Lend USDC". */
export function optionName(row: Weighed, other: Weighed): string {
  return row.name === other.name ? `${row.name} on ${row.platform}` : row.name;
}

/** How much can leave at once, in dollars; a pool can be left any time, so it counts as unlimited. */
function exitRoom(exit: Exit): number | null {
  if (exit.kind === "pool") return Infinity;
  return exit.kind === "withdraw" ? exit.availableUsd : exit.liquidityUsd;
}

function exitText(exit: Exit): string {
  if (exit.kind === "pool") return "Any time";
  const room = exitRoom(exit);
  if (room === null) return "Not known";
  return exit.kind === "withdraw" ? `${formatUsd(room)} free now` : `${formatUsd(room)} to sell`;
}

/** Which side a bigger-is-better pair leans to. A side with no figure favours neither: unknown is not worse. */
function leanToBigger(left: number | null, right: number | null, same: (a: number, b: number) => boolean): Lean {
  if (left === null || right === null || same(left, right)) return 0;
  return left > right ? -1 : 1;
}

/** The reason given when a side has no figure, or null when both have one. */
function missingWhy(left: unknown, right: unknown, name: (side: Lean) => string, what: string): string | null {
  if (left !== null && right !== null) return null;
  if (left === null && right === null) return `Neither ${what} is known, so this point favours neither.`;
  return `${name(left === null ? -1 : 1)}'s ${what} is not known, so this point favours neither.`;
}

const sameAmount = (a: number, b: number) => (a === Infinity && b === Infinity) || Math.max(a, b) <= Math.min(a, b) * SAME_AMOUNT;

/** The share of the yield paid in reward tokens, which a platform can stop; 0 when there are none. */
export function rewardShare(row: Opportunity): number {
  const total = headlineYield(row);
  return row.rewardsApy && total ? row.rewardsApy / total : 0;
}

/** What Weigh up needs of a token checked on Token check. Null figures could not be read. */
export type WeighedToken = {
  symbol: string;
  safetyScore: number | null;
  holders: number | null;
  /** Percent of the supply held by the 10 largest wallets. */
  top10Share: number | null;
  gtScore: number | null;
  exitLiquidityUsd: number | null;
  canFreeze: "yes" | "no" | "unknown" | null;
  canMint: "yes" | "no" | "unknown" | null;
};

/** Leans away from the side whose issuer has the power; "unknown" or unread counts as no lean. */
function powerLean(left: WeighedToken["canFreeze"], right: WeighedToken["canFreeze"]): Lean {
  if (left === "yes" && right === "no") return 1;
  if (left === "no" && right === "yes") return -1;
  return 0;
}

const powerText = (answer: WeighedToken["canFreeze"]) => (answer === "yes" ? "Yes" : answer === "no" ? "No" : "Not known");

/** Two tokens compared point by point, with the same rule as options: each point on its own, never added up. */
export function weighTokens(left: WeighedToken, right: WeighedToken): Point[] {
  const name = (side: Lean) => (side === -1 ? left.symbol : right.symbol);
  const safetyLean = leanToBigger(left.safetyScore, right.safetyScore, (a, b) => a === b);
  const holderLean = leanToBigger(left.holders, right.holders, sameAmount);
  const spreadLean = leanToBigger(
    left.top10Share === null ? null : -left.top10Share,
    right.top10Share === null ? null : -right.top10Share,
    (a, b) => Math.abs(a - b) < 1,
  );
  const gtLean = leanToBigger(left.gtScore, right.gtScore, (a, b) => Math.abs(a - b) < 1);
  const exitLean = leanToBigger(left.exitLiquidityUsd, right.exitLiquidityUsd, sameAmount);
  const freezeLean = powerLean(left.canFreeze, right.canFreeze);
  const mintLean = powerLean(left.canMint, right.canMint);
  const percent = (value: number | null) => (value === null ? "Not known" : formatPercent(value));
  return [
    {
      id: "safety",
      label: "Solwise safety",
      left: left.safetyScore === null ? "Not scored" : `${left.safetyScore}%`,
      right: right.safetyScore === null ? "Not scored" : `${right.safetyScore}%`,
      lean: safetyLean,
      why:
        missingWhy(left.safetyScore, right.safetyScore, name, "safety score") ??
        (safetyLean === 0 ? "Both score the same." : `${name(safetyLean)} scores higher on Solwise's safety score.`),
    },
    {
      id: "holders",
      label: "Holders",
      left: left.holders === null ? "Not counted" : formatAmount(left.holders),
      right: right.holders === null ? "Not counted" : formatAmount(right.holders),
      lean: holderLean,
      why: missingWhy(left.holders, right.holders, name, "holder count") ?? (holderLean === 0 ? "About as many wallets hold each." : `More wallets hold ${name(holderLean)}.`),
    },
    {
      id: "spread",
      label: "Top 10 wallets hold",
      left: percent(left.top10Share),
      right: percent(right.top10Share),
      lean: spreadLean,
      why:
        missingWhy(left.top10Share, right.top10Share, name, "top 10 share") ??
        (spreadLean === 0 ? "Their supply is about as spread out." : `${name(spreadLean)}'s supply is less bunched in a few wallets, so a few sellers move it less.`),
    },
    {
      id: "exit",
      label: "Money to sell into",
      left: left.exitLiquidityUsd === null ? "Not known" : formatUsd(left.exitLiquidityUsd),
      right: right.exitLiquidityUsd === null ? "Not known" : formatUsd(right.exitLiquidityUsd),
      lean: exitLean,
      why:
        missingWhy(left.exitLiquidityUsd, right.exitLiquidityUsd, name, "money to sell into") ??
        (exitLean === 0 ? "About as easy to sell either way." : `More of ${name(exitLean)} can be sold without moving its price much.`),
    },
    {
      id: "gt",
      label: "GeckoTerminal score",
      left: left.gtScore === null ? "None" : String(Math.round(left.gtScore)),
      right: right.gtScore === null ? "None" : String(Math.round(right.gtScore)),
      lean: gtLean,
      why:
        missingWhy(left.gtScore, right.gtScore, name, "GeckoTerminal score") ??
        (gtLean === 0 ? "GeckoTerminal scores them about the same." : `GeckoTerminal scores ${name(gtLean)} higher.`),
    },
    {
      id: "freeze",
      label: "Can be frozen",
      left: powerText(left.canFreeze),
      right: powerText(right.canFreeze),
      lean: freezeLean,
      why: freezeLean === 0 ? "No difference that the chain confirms." : `Only ${name(freezeLean === -1 ? 1 : -1)}'s issuer can freeze it in your wallet.`,
    },
    {
      id: "mint",
      label: "More can be made",
      left: powerText(left.canMint),
      right: powerText(right.canMint),
      lean: mintLean,
      why: mintLean === 0 ? "No difference that the chain confirms." : `Only ${name(mintLean === -1 ? 1 : -1)}'s issuer can make more of it.`,
    },
  ];
}

/**
 * Two options compared point by point. Each point says which side it favours and why, in words; the points are not
 * added up, because what matters most differs from reader to reader. */
export function weighPoints(left: Weighed, right: Weighed): Point[] {
  const name = (side: Lean) => (side === -1 ? optionName(left, right) : optionName(right, left));

  const leftYield = headlineYield(left);
  const rightYield = headlineYield(right);
  const yieldLean = leanToBigger(leftYield, rightYield, (a, b) => Math.abs(a - b) < SAME_YIELD);

  const leftScore = left.safety.score;
  const rightScore = right.safety.score;
  const scoreLean = leanToBigger(leftScore, rightScore, (a, b) => a === b);
  const leftSafe = SAFE_LEVEL.includes(left);
  const rightSafe = SAFE_LEVEL.includes(right);
  const safeNote = leftSafe === rightSafe ? "" : ` Only ${name(leftSafe ? -1 : 1)} passes the Safe rule.`;

  const exitLean = leanToBigger(exitRoom(left.exit), exitRoom(right.exit), sameAmount);
  const sizeLean = leanToBigger(left.sizeUsd, right.sizeUsd, sameAmount);
  const rewardLean = leanToBigger(-rewardShare(left), -rewardShare(right), (a, b) => Math.abs(a - b) < 0.01);
  const warnLean: Lean = Boolean(left.safety.cap) === Boolean(right.safety.cap) ? 0 : left.safety.cap ? 1 : -1;

  return [
    {
      id: "yield",
      label: "Yield a year",
      left: leftYield === null ? "No figure" : formatPercent(leftYield),
      right: rightYield === null ? "No figure" : formatPercent(rightYield),
      lean: yieldLean,
      why:
        missingWhy(leftYield, rightYield, name, "yield") ??
        (yieldLean === 0 ? "Both pay about the same." : `${name(yieldLean)} pays ${formatPercent(Math.abs(leftYield! - rightYield!))} a year more.`),
    },
    {
      id: "safety",
      label: "Safety score",
      left: leftScore === null ? "Not scored" : `${leftScore}%`,
      right: rightScore === null ? "Not scored" : `${rightScore}%`,
      lean: scoreLean,
      why:
        (missingWhy(leftScore, rightScore, name, "safety score") ??
          (scoreLean === 0 ? "Both score the same." : `${name(scoreLean)} scores ${Math.abs(leftScore! - rightScore!)} points higher.`)) + safeNote,
    },
    {
      id: "exit",
      label: "Getting out",
      left: exitText(left.exit),
      right: exitText(right.exit),
      lean: exitLean,
      why:
        missingWhy(exitRoom(left.exit), exitRoom(right.exit), name, "room to leave") ??
        (exitLean === 0 ? "About as easy to leave either way." : `More of ${name(exitLean)} can leave at once.`),
    },
    {
      id: "size",
      label: "Money in it",
      left: left.sizeUsd === null ? "Not known" : formatUsd(left.sizeUsd),
      right: right.sizeUsd === null ? "Not known" : formatUsd(right.sizeUsd),
      lean: sizeLean,
      why: missingWhy(left.sizeUsd, right.sizeUsd, name, "size") ?? (sizeLean === 0 ? "About the same amount sits in each." : `More money already sits in ${name(sizeLean)}.`),
    },
    {
      id: "rewards",
      label: "Paid in rewards",
      left: rewardShare(left) ? `${formatPercent(rewardShare(left) * 100)} of it` : "None",
      right: rewardShare(right) ? `${formatPercent(rewardShare(right) * 100)} of it` : "None",
      lean: rewardLean,
      why:
        rewardLean !== 0
          ? `Less of ${name(rewardLean)}'s yield is rewards, which a platform can stop.`
          : rewardShare(left) === 0 && rewardShare(right) === 0
            ? "Neither pays any of its yield in rewards."
            : "Rewards make up about the same share of each.",
    },
    {
      id: "warning",
      label: "Warning",
      left: left.safety.cap ?? "None",
      right: right.safety.cap ?? "None",
      lean: warnLean,
      why: warnLean === 0 ? (left.safety.cap ? "Both carry a warning." : "Neither carries a warning.") : `Only ${name(warnLean === -1 ? 1 : -1)} carries a warning.`,
    },
  ];
}
