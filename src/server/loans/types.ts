export type LoanAsset = { mint: string; symbol: string; amount: number; valueUsd: number };

export type Loan = {
  id: string;
  protocol: "Kamino" | "Jupiter Lend";
  /** Where the loan is kept: an account on Solana (a Kamino obligation), or a numbered position in a Jupiter Lend vault. */
  record: { kind: "account"; address: string } | { kind: "position"; vault: number; position: number };
  collateral: LoanAsset[];
  debt: LoanAsset[];
  collateralUsd: number;
  /** Debt as the protocol counts it for liquidation, which can be above its market value. */
  debtUsd: number;
  /** Fraction of the collateral value at which liquidation starts. */
  liquidationThreshold: number;
  health: number;
  /**
   * Without a feed the protocol prices the collateral straight in the debt token, so a move in the debt token's own
   * price, such as a dollar token's depeg, does not change `health`. */
  debtHasPriceFeed: boolean;
};
