import { respond } from "@/server/apiResponse";
import { getStablecoinSummaries } from "@/server/stablecoins";

export async function GET(request: Request) {
  return respond(request, async () => ({ stablecoins: await getStablecoinSummaries() }));
}
