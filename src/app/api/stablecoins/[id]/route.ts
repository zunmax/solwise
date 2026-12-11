import { respond } from "@/server/apiResponse";
import { getStablecoinDetail } from "@/server/stablecoins";

export async function GET(request: Request, { params }: RouteContext<"/api/stablecoins/[id]">) {
  const { id } = await params;
  return respond(request, () => getStablecoinDetail(id));
}
