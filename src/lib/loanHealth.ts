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

/** Counted and market debt this close are taken as equal: the lender adds no borrow factor. */
const SAME_DEBT = 0.005;

/**
 * `repaymentForHealth` in market dollars. Kamino counts debt above its market value (borrow factors), undone here with the
 * loan's ratio of counted to market debt: exact for one borrowed token or a factor of 1. Null for several borrowed tokens
 * counted above market value, as each one's factor is not known. */
export function marketRepaymentForHealth(loan: LoanHealthInput, debtValuesUsd: number[], targetHealth: number): number | null {
  const marketDebtUsd = debtValuesUsd.reduce((sum, value) => sum + value, 0);
  const factor = marketDebtUsd > 0 ? loan.debtUsd / marketDebtUsd : 1;
  if (debtValuesUsd.length > 1 && Math.abs(factor - 1) > SAME_DEBT) return null;
  return repaymentForHealth(loan, targetHealth) / factor;
}
