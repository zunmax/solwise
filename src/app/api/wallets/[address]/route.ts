import { isAddress } from "@solana/kit";
import { respond, section } from "@/server/apiResponse";
import { getHoldings, totalValueUsd } from "@/server/holdings";
import { getJupiterLoans } from "@/server/loans/jupiterLend";
import { getKaminoLoans } from "@/server/loans/kamino";

export async function GET(request: Request, { params }: RouteContext<"/api/wallets/[address]">) {
  const { address } = await params;
  if (!isAddress(address)) return Response.json({ error: "This is not a Solana address" }, { status: 400 });

  return respond(request, async () => {
    const [holdings, kamino, jupiterLend] = await Promise.all([
      section(getHoldings(address)),
      section(getKaminoLoans(address)),
      section(getJupiterLoans(address)),
    ]);
    const totalUsd = holdings.status === "ok" ? totalValueUsd(holdings.items) : null;
    return { address, totalUsd, holdings, loans: { kamino, jupiterLend } };
  });
}
