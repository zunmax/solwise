import "server-only";

import { cacheLife } from "next/cache";
import { healthFactor } from "@/lib/loanHealth";
import { readJson } from "@/server/http";
import type { Loan, LoanAsset } from "./types";

const API_URL = "https://api.kamino.finance";

type PortfolioToken = { mint: string; symbol: string; amount: string; value: string };
type Obligation = {
  obligation: string;
  /** Deposits less borrows at market prices, in USD. */
  netValue: string;
  totalDepositValue: string;
  ltv: string;
  liquidationLtv: string;
  deposits: PortfolioToken[];
  borrows: PortfolioToken[];
};
/** A position in a Kamino Earn vault, worth `netValue` USD. */
type EarnPosition = { vault: string; netValue: string };
type Portfolio = Record<"lending" | "multiply" | "leverage", Obligation[]> & { earn: EarnPosition[] };

/** Kamino lists a wallet's lending accounts by kind, and its Earn vault positions. A section with none is an empty list. */
async function getPortfolio(wallet: string): Promise<Portfolio> {
  "use cache";
  cacheLife("loans");

  return readJson<Portfolio>("Kamino", `${API_URL}/portfolio/${wallet}`);
}

const obligationsOf = (portfolio: Portfolio) => [...portfolio.lending, ...portfolio.multiply, ...portfolio.leverage];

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
  /** A figure Kamino leaves out or garbles would give a health of NaN or Infinity, which reads as safe. */
  if (![collateralUsd, debtUsd, liquidationThreshold].every(Number.isFinite)) {
    throw new Error(`Kamino returned unreadable figures for obligation ${obligation.obligation}`);
  }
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
  return obligationsOf(await getPortfolio(wallet))
    .filter((obligation) => obligation.borrows.length > 0)
    .map(toLoan);
}

/** The mint of a vault's share token, which the depositor holds as its receipt. */
async function getVaultSharesMint(vault: string): Promise<string> {
  "use cache";
  cacheLife("listings");

  return (await readJson<{ state: { sharesMint: string } }>("Kamino", `${API_URL}/kvaults/vaults/${vault}`)).state.sharesMint;
}

/** Deposits less borrows across the wallet's Kamino lending accounts, and each Earn vault position with its share token. */
type KaminoDeposits = { lendingUsd: number; vaults: { sharesMint: string; valueUsd: number }[] };

export async function getKaminoDeposits(wallet: string): Promise<KaminoDeposits> {
  const portfolio = await getPortfolio(wallet);
  const vaults = await Promise.all(
    portfolio.earn.map(async (position) => ({ sharesMint: await getVaultSharesMint(position.vault), valueUsd: Number(position.netValue) })),
  );
  return { lendingUsd: obligationsOf(portfolio).reduce((sum, obligation) => sum + Number(obligation.netValue), 0), vaults };
}
