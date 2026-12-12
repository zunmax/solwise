export type LendingProtocol = "Kamino" | "Jupiter Lend" | "Save" | "Project 0";

/**
 * One place to lend and borrow one token. Rates are percent a year, compounded (APY), and leave out the token's own
 * staking yield, which is the same on every platform. Amounts are in tokens, so they can be priced with CoinGecko. */
export type LendingReserve = {
  protocol: LendingProtocol;
  market: string;
  mint: string;
  /** Null where the platform takes the token only as collateral, which earns nothing. */
  supplyApy: number | null;
  /** Null where the token cannot be borrowed. On Jupiter Lend the lowest rate of any vault. */
  borrowApy: number | null;
  /** Percent of the supplied tokens lent out. */
  utilization: number | null;
  /** Share of the token's value that can be borrowed against it, from 0 to 1. */
  maxLtv: number | null;
  suppliedTokens: number;
  /** Null where the platform does not report borrowing against this supply alone. */
  borrowedTokens: number | null;
};
