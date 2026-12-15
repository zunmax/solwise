import "server-only";

import { cacheLife } from "next/cache";
import { healthFactor } from "@/lib/loanHealth";
import { readJson } from "@/server/http";
import type { Loan, LoanAsset } from "./types";

type PortfolioToken = { mint: string; symbol: string; amount: string; value: string };
type Obligation = {
  obligation: string;
  totalDepositValue: string;
  ltv: string;
  liquidationLtv: string;
  deposits: PortfolioToken[];
  borrows: PortfolioToken[];
};
type Portfolio = Record<"lending" | "multiply" | "leverage", Obligation[]>;

const toAsset = (token: PortfolioToken): LoanAsset => ({
  mint: token.mint,
  symbol: token.symbol,
  amount: Number(token.amount),
  valueUsd: Number(token.value),
});

/** Kamino's `ltv` already includes its borrow factors, so the debt used for liquidation is ltv × deposits, not the sum of borrows. */
function toLoan(obligation: Obligation): Loan {
  const collateralUsd = Number(obligation.totalDepositValue);
  const debtUsd = Number(obligation.ltv) * collateralUsd;
  const liquidationThreshold = Number(obligation.liquidationLtv);
  return {
    id: obligation.obligation,
    protocol: "Kamino",
    record: { kind: "account", address: obligation.obligation },
    collateral: obligation.deposits.map(toAsset),
    debt: obligation.borrows.map(toAsset),
    collateralUsd,
    debtUsd,
    liquidationThreshold,
    health: healthFactor({ collateralUsd, debtUsd, liquidationThreshold }),
    debtHasPriceFeed: true,
  };
}

export async function getKaminoLoans(wallet: string): Promise<Loan[]> {
  "use cache";
  cacheLife("loans");

  const portfolio = await readJson<Portfolio>("Kamino", `https://api.kamino.finance/portfolio/${wallet}`);
  return [...portfolio.lending, ...portfolio.multiply, ...portfolio.leverage]
    .filter((obligation) => obligation.borrows.length > 0)
    .map(toLoan);
}
