import { isAddress } from "@solana/kit";
import { respond, section } from "@/server/apiResponse";
import { getHoldings, getSellableByMint, totalValueUsd } from "@/server/holdings";
import { getJupiterLoans } from "@/server/loans/jupiterLend";
import { getKaminoLoans } from "@/server/loans/kamino";

/** `sellableUsd` is null for holdings whose sell depth was not looked up. */
async function getHoldingsWithExitValue(address: string) {
  const [holdings, sellable] = await Promise.all([getHoldings(address), getSellableByMint(address)]);
  return holdings.map((holding) => ({ ...holding, sellableUsd: sellable[holding.mint] ?? null }));
}

export async function GET(request: Request, { params }: RouteContext<"/api/wallets/[address]">) {
  const { address } = await params;
  if (!isAddress(address)) return Response.json({ error: "This is not a Solana address" }, { status: 400 });

  return respond(request, async () => {
    const [holdings, kamino, jupiterLend] = await Promise.all([
      section(getHoldingsWithExitValue(address)),
      section(getKaminoLoans(address)),
      section(getJupiterLoans(address)),
    ]);
    const totalUsd = holdings.status === "ok" ? totalValueUsd(holdings.items) : null;
    return { address, totalUsd, holdings, loans: { kamino, jupiterLend } };
  });
}
