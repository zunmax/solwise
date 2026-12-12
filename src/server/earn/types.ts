/** What a holder's money moves with. Yields are only ranked against others of the same exposure. */
export type Exposure = "dollar" | "sol" | "btc" | "mixed";

export type OpportunityKind = "lending" | "staking" | "yield-dollar" | "pool" | "vault" | "fixed" | "perp-lp" | "stablecoin-pool";

/** A fee read live from the platform. `applies` says what it is charged on, so different fees are never added up. */
export type Fee = { label: string; percent: number; applies: "yield" | "year" | "swap" };

/**
 * One way to earn on Solana, in a shape shared by every source. Percent figures throughout. `apyBasis` says where the
 * APY comes from, because a pool's fee APR, a measured staking yield and a lending rate are different things. */
export type Opportunity = {
  /** Stable across loads, safe in a URL: a kind prefix and the address that identifies the market, vault, pool or token. */
  id: string;
  kind: OpportunityKind;
  name: string;
  platform: string;
  exposure: Exposure;
  apy: number | null;
  apyBasis: string;
  /** Standard error of a measured yield, in percentage points. */
  apyUncertainty?: number;
  /** Null when the platform publishes no fee Bagcheck can read; never a guessed 0. */
  fees: Fee[] | null;
  sizeUsd: number | null;
  /** The token the holder ends up with, scored with CoinGecko data. Null for positions with no traded token. */
  heldMint: string | null;
  /** Mints the position redeems into, so trouble with them (a pause, a depeg) caps this position too. */
  underlyingMints: string[];
  /** Symbols of `underlyingMints`, in the same order. */
  underlyingLabels: string[];
  /** Price moves are part of the position, so a fall is exposure, not a safety failure. */
  marketExposed: boolean;
  /** Address to copy: the market, vault, pool or token. */
  address: string;
};
