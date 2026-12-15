/** A loan can be liquidated once health falls below 1; at exactly 1 it sits on the line. `liquidationThreshold` is a fraction, such as 0.85. */
export type LoanHealthInput = { collateralUsd: number; debtUsd: number; liquidationThreshold: number };

export function healthFactor({ collateralUsd, debtUsd, liquidationThreshold }: LoanHealthInput): number {
  return debtUsd > 0 ? (collateralUsd * liquidationThreshold) / debtUsd : Infinity;
}

export type HealthStatus = "Liquidation" | "At risk" | "Watch" | "Healthy";

/** Health the wallet page asks a loan to reach before it stops flagging it. */
export const COMFORTABLE_HEALTH = 1.5;
/** Below this health a loan is one small price move from liquidation. */
export const AT_RISK_HEALTH = 1.1;

export function healthStatus(health: number): HealthStatus {
  if (health < 1) return "Liquidation";
  if (health < AT_RISK_HEALTH) return "At risk";
  if (health < COMFORTABLE_HEALTH) return "Watch";
  return "Healthy";
}

/** Debt to repay, in USD, for the loan to reach `targetHealth`. Zero when it is already there. */
export function repaymentForHealth(loan: LoanHealthInput, targetHealth: number): number {
  return Math.max(0, loan.debtUsd - (loan.collateralUsd * loan.liquidationThreshold) / targetHealth);
}
