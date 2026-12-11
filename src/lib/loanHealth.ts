/** Liquidation starts when health reaches 1. `liquidationThreshold` is a fraction, such as 0.85. */
export type LoanHealthInput = { collateralUsd: number; debtUsd: number; liquidationThreshold: number };

export function healthFactor({ collateralUsd, debtUsd, liquidationThreshold }: LoanHealthInput): number {
  return debtUsd > 0 ? (collateralUsd * liquidationThreshold) / debtUsd : Infinity;
}

/** Debt to repay, in USD, for the loan to reach `targetHealth`. Zero when it is already there. */
export function repaymentForHealth(loan: LoanHealthInput, targetHealth: number): number {
  return Math.max(0, loan.debtUsd - (loan.collateralUsd * loan.liquidationThreshold) / targetHealth);
}
