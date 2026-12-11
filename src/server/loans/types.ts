export type LoanAsset = { mint: string; symbol: string; amount: number; valueUsd: number };

export type Loan = {
  id: string;
  protocol: "Kamino" | "Jupiter Lend";
  collateral: LoanAsset[];
  debt: LoanAsset[];
  collateralUsd: number;
  /** Debt as the protocol counts it for liquidation, which can be above its market value. */
  debtUsd: number;
  /** Fraction of the collateral value at which liquidation starts. */
  liquidationThreshold: number;
  health: number;
  /** Without a feed the protocol counts a borrowed dollar token as exactly $1, so its depeg does not change `health`. */
  debtHasPriceFeed: boolean;
};
