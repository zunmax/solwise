import { Suspense, type ComponentProps } from "react";
import { orNull } from "@/server/dataFailure";
import { getCoinDetails } from "@/server/coingecko/coinDetails";
import { DataFlow } from "./DataFlow";

type FlowProps = Omit<ComponentProps<typeof DataFlow>, "logos">;

/** The sources' logos are CoinGecko coin images; if CoinGecko does not answer, each source shows its initial instead. */
async function FlowWithLogos(props: FlowProps) {
  const coinIds = props.sources.flatMap((source) => (typeof source.logo === "object" && "coinId" in source.logo ? [source.logo.coinId] : []));
  const details = await orNull(getCoinDetails(coinIds));
  const logos = Object.fromEntries(Object.entries(details ?? {}).flatMap(([coinId, coin]) => (coin.imageUrl ? [[coinId, coin.imageUrl]] : [])));
  return <DataFlow {...props} logos={logos} />;
}

/** The data-flow diagram, drawn at once with initials and filled in with logos when they arrive. */
export function FlowSection(props: FlowProps) {
  return (
    <Suspense fallback={<DataFlow {...props} logos={{}} />}>
      <FlowWithLogos {...props} />
    </Suspense>
  );
}
