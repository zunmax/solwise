import { Badge } from "@/components/dashboard/Badge";
import { CopyAddress } from "@/components/dashboard/CopyAddress";
import table from "@/components/dashboard/DataTable.module.css";
import { formatPercent, formatUsd } from "@/lib/format";
import type { JlpAsset } from "@/server/perps/jlp";

/** A weight further than this many percentage points from its target is marked "Off target". */
const WEIGHT_DRIFT_POINTS = 2;

/** One row per asset in the JLP basket: its weight against Jupiter's target, how much traders use it, and their short P&L. */
export function JlpAssetTable({ assets }: { assets: JlpAsset[] }) {
  return (
    <div className={`${table.wrap} scroll-list`} tabIndex={0}>
      <table className={table.table}>
        <thead>
          <tr>
            <th scope="col">Asset</th>
            <th scope="col">Value in pool</th>
            <th scope="col">Weight</th>
            <th scope="col">Target</th>
            <th scope="col">Utilization</th>
            <th scope="col">Shorts open</th>
            <th scope="col">Short traders&apos; P&amp;L</th>
          </tr>
        </thead>
        <tbody>
          {assets.map((asset) => (
            <tr key={asset.mint}>
              <td>
                <span className={table.name}>{asset.symbol}</span>
                <span className={table.symbol}>
                  Mint
                  <CopyAddress address={asset.mint} label={`${asset.symbol} mint address`} />
                </span>
              </td>
              <td>{formatUsd(asset.valueUsd)}</td>
              <td>
                <span className={table.cellWithBadge}>
                  {Math.abs(asset.weight - asset.targetWeight) > WEIGHT_DRIFT_POINTS && <Badge tone="warn">Off target</Badge>}
                  {formatPercent(asset.weight)}
                </span>
              </td>
              <td>{formatPercent(asset.targetWeight)}</td>
              <td>{formatPercent(asset.utilization)}</td>
              <td>{asset.shortsOpenUsd > 0 ? formatUsd(asset.shortsOpenUsd) : <span className={table.muted}>None</span>}</td>
              <td>
                {asset.shortsOpenUsd > 0 ? (
                  <span className={asset.shortTradersPnlUsd > 0 ? table.down : table.up}>
                    {(asset.shortTradersPnlUsd > 0 ? "+" : "") + formatUsd(asset.shortTradersPnlUsd)}
                  </span>
                ) : (
                  <span className={table.muted}>None</span>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
