import { EmptyState } from "@/components/dashboard/EmptyState";
import { Panel } from "@/components/dashboard/Panel";
import { WeighRows } from "@/components/dashboard/WeighRows";
import { LoadBlock } from "@/components/loading/LoadBlock";
import { AddressSearch } from "@/components/shell/AddressSearch";
import { INFO } from "./info";
import type { weighAgainst } from "./weighAgainst";

/** The header band and seven point rows of the token comparison. */
const WEIGH_HEIGHT = 44 + 7 * 84;

/** The second token's address box, then the comparison once one is given. `comparison` is null for an invalid address. */
export function WeighPanel({
  mint,
  symbol,
  other,
  sameToken,
  comparison,
}: {
  mint: string;
  symbol: string;
  other: string | null;
  sameToken: boolean;
  comparison: ReturnType<typeof weighAgainst> | null;
}) {
  return (
    <Panel icon="ScaleBulk" title="Weigh it against another token" info={INFO.weigh}>
      <AddressSearch destination="weigh-token" base={mint} />
      {!other && <EmptyState icon="ScaleBulk">{sameToken ? "That is the same token" : "No token to weigh it against yet"}</EmptyState>}
      {other && !comparison && <EmptyState icon="AlertTriangleBulk">That is not a Solana address</EmptyState>}
      {comparison && (
        <LoadBlock stage="weigh" height={WEIGH_HEIGHT} fit="grow" load={comparison}>
          {(result) =>
            result === "untracked" ? (
              <EmptyState icon="AlertTriangleBulk">CoinGecko does not track that token</EmptyState>
            ) : result === "unavailable" ? (
              <EmptyState icon="AlertTriangleBulk">That token&apos;s data is unavailable right now</EmptyState>
            ) : (
              <WeighRows leftName={symbol} rightName={result.otherSymbol} points={result.points} />
            )
          }
        </LoadBlock>
      )}
    </Panel>
  );
}
