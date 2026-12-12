export type LendingProtocol = "Kamino" | "Jupiter Lend" | "Save" | "Project 0";

/**
 * One place to lend and borrow one token. Rates are percent a year, compounded (APY), and leave out the token's own
 * staking yield, which is the same on every platform. Amounts are in tokens, so they can be priced with CoinGecko. */
export type LendingReserve = {
  protocol: LendingProtocol;
  market: string;
  /** False for an isolated market, whose borrowers post riskier collateral, such as Kamino's OnRe or xStocks markets. */
  primaryMarket: boolean;
  /** The reserve or bank account; for Jupiter Lend the Earn receipt token, or the asset mint where it has none. */
  address: string;
  mint: string;
  /** Null where the platform takes the token only as collateral, which earns nothing. Includes `rewardsApy`. */
  supplyApy: number | null;
  /** The part of `supplyApy` from incentives; null where the platform does not split it out. */
  rewardsApy: number | null;
  /** The supply rate averaged over the last 7 days, plus current rewards; null where the platform publishes no average. */
  supplyApy7d: number | null;
  /** Null where the token cannot be borrowed. On Jupiter Lend the lowest rate of any vault. */
  borrowApy: number | null;
  /** Percent of the supplied tokens lent out. */
  utilization: number | null;
  /** Share of the token's value that can be borrowed against it, from 0 to 1. */
  maxLtv: number | null;
  suppliedTokens: number;
  /** Tokens not lent out, which lenders can withdraw at once; null where the platform does not report it. */
  availableTokens: number | null;
  /** Null where the platform does not report borrowing against this supply alone. */
  borrowedTokens: number | null;
  /** Percent of borrowers' interest the protocol keeps before paying lenders; null where the platform does not publish it. */
  interestCut: number | null;
};
