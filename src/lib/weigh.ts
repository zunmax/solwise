import { formatPercent, formatUsd } from "@/lib/format";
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

/** Which side a bigger-is-better pair leans to; null means a side has no figure. */
function leanToBigger(left: number | null, right: number | null, same: (a: number, b: number) => boolean): Lean {
  if (left === null && right === null) return 0;
  if (left === null) return 1;
  if (right === null) return -1;
  if (same(left, right)) return 0;
  return left > right ? -1 : 1;
}

const sameAmount = (a: number, b: number) => (a === Infinity && b === Infinity) || Math.max(a, b) <= Math.min(a, b) * SAME_AMOUNT;

/** The share of the yield paid in reward tokens, which a platform can stop; 0 when there are none. */
function rewardShare(row: Opportunity): number {
  const total = headlineYield(row);
  return row.rewardsApy && total ? row.rewardsApy / total : 0;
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
        yieldLean === 0
          ? "Both pay about the same."
          : leftYield === null || rightYield === null
            ? `Only ${name(yieldLean)} has a yield figure.`
            : `${name(yieldLean)} pays ${formatPercent(Math.abs(leftYield - rightYield))} a year more.`,
    },
    {
      id: "safety",
      label: "Safety score",
      left: leftScore === null ? "Not scored" : `${leftScore}%`,
      right: rightScore === null ? "Not scored" : `${rightScore}%`,
      lean: scoreLean,
      why:
        (scoreLean === 0
          ? "Both score the same."
          : leftScore === null || rightScore === null
            ? `Only ${name(scoreLean)} has a safety score.`
            : `${name(scoreLean)} scores ${Math.abs(leftScore - rightScore)} points higher.`) + safeNote,
    },
    {
      id: "exit",
      label: "Getting out",
      left: exitText(left.exit),
      right: exitText(right.exit),
      lean: exitLean,
      why: exitLean === 0 ? "About as easy to leave either way." : `More of ${name(exitLean)} can leave at once.`,
    },
    {
      id: "size",
      label: "Money in it",
      left: left.sizeUsd === null ? "Not known" : formatUsd(left.sizeUsd),
      right: right.sizeUsd === null ? "Not known" : formatUsd(right.sizeUsd),
      lean: sizeLean,
      why: sizeLean === 0 ? "About the same amount sits in each." : `More money already sits in ${name(sizeLean)}.`,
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
