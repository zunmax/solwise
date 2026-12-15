/** What a holder's money moves with. Yields are only ranked against others of the same exposure. */
export type Exposure = "dollar" | "sol" | "btc" | "mixed";

export type OpportunityKind = "lending" | "staking" | "yield-dollar" | "pool" | "vault" | "fixed" | "perp-lp" | "stablecoin-pool";

/** A fee read live from the platform. `applies` says what it is charged on, so different fees are never added up. Fees
on yield and yearly fees are already taken out of the APY shown; deposit and withdrawal fees are charged once on the
amount moved, and are not; a swap fee is paid by traders and earned by the pool. `note` says how the fee can vary. */
export type Fee = { label: string; percent: number; applies: "yield" | "year" | "deposit" | "withdraw" | "swap"; note?: string };

/** How a holder gets their money out, and how much can leave at once. */
export type Exit =
  /** Withdraw from a lending reserve or vault: only what is not lent out can leave at once; the rest waits for repayments. */
  | { kind: "withdraw"; availableUsd: number | null; utilization: number | null; queuedUsd: number | null }
  /** Sell the token into DEX pools. `liquidityUsd` is null until read, or when there is no pool. */
  | { kind: "sell"; liquidityUsd: number | null }
  /** Remove liquidity from an AMM pool, possible at any time. */
  | { kind: "pool" };

/** One way to earn on Solana, in a shape shared by every source. Percent figures throughout. `apyBasis` says where the
APY comes from, because a pool's fee APR, a measured staking yield and a lending rate are different things. */
export type Opportunity = {
  /** Stable across loads, safe in a URL: a kind prefix and the address that identifies the market, vault, pool or token. */
  id: string;
  kind: OpportunityKind;
  name: string;
  platform: string;
  exposure: Exposure;
  apy: number | null;
  /** The part of `apy` from incentives, which can end at any time; null where the platform does not split it out. */
  rewardsApy: number | null;
  /** The measured staking yield of a staking token lent out, which the lender keeps on top of the lending rate; part of `apy`. */
  stakingApy?: number;
  /** What it paid on average over the last 7 days, rewards included; null where the platform publishes no average. */
  apy7d: number | null;
  apyBasis: string;
  /** Standard error of a measured yield, in percentage points. */
  apyUncertainty?: number;
  /** Null when the platform publishes no fee Solwise can read; never a guessed 0. */
  fees: Fee[] | null;
  sizeUsd: number | null;
  exit: Exit;
  /** The token the holder ends up with, scored with CoinGecko data. Null for positions with no traded token. */
  heldMint: string | null;
  /** Mints the position redeems into, so trouble with them (a pause, a depeg) caps this position too. */
  underlyingMints: string[];
  /** Symbols of `underlyingMints`, in the same order. */
  underlyingLabels: string[];
  /** Set for lending in an isolated market, whose borrowers post riskier collateral than the platform's main market takes. */
  isolatedMarket?: true;
  /** For a pool whose tokens move apart: the yearly loss to price moves a full-range position would expect, in percent. */
  priceMoveLoss?: number;
  /** Price moves are part of the position, so a fall is exposure, not a safety failure. */
  marketExposed: boolean;
  /** Address to copy: the market, vault, pool or token. */
  address: string;
};

/** What one source adds: its opportunities, and mints in trouble (a paused protocol) with the reason. `unavailable`
names platforms whose data failed inside the source. */
export type SourceResult = { rows: Opportunity[]; incidents?: Record<string, string>; unavailable?: string[] };
