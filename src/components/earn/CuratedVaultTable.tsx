import { CopyAddress } from "@/components/dashboard/CopyAddress";
import table from "@/components/dashboard/DataTable.module.css";
import { formatAmount, formatPercent, formatUsd } from "@/lib/format";
import type { CuratedVault } from "@/server/lending/kaminoVaults";

const fees = (vault: CuratedVault) =>
  [vault.performanceFee > 0 && `${formatPercent(vault.performanceFee)} of yield`, vault.managementFee > 0 && `${formatPercent(vault.managementFee)} a year`]
    .filter(Boolean)
    .join(", ") || "None";

/** One row per curated vault for one token, best current APY first. Rows arrive sorted. */
export function CuratedVaultTable({ vaults }: { vaults: CuratedVault[] }) {
  return (
    <div className={`${table.wrap} scroll-list`} tabIndex={0}>
      <table className={table.table}>
        <thead>
          <tr>
            <th scope="col">Vault</th>
            <th scope="col">APY now</th>
            <th scope="col">Rewards</th>
            <th scope="col">Last 7 days</th>
            <th scope="col">Last 30 days</th>
            <th scope="col">Last 90 days</th>
            <th scope="col">Curator fees</th>
            <th scope="col">Size</th>
            <th scope="col">Holders</th>
            <th scope="col">Waiting to withdraw</th>
          </tr>
        </thead>
        <tbody>
          {vaults.map((vault) => (
            <tr key={vault.address}>
              <td>
                <span className={table.name}>{vault.name}</span>
                <span className={table.symbol}>
                  Kamino vault
                  <CopyAddress address={vault.address} label={`${vault.name} vault address`} />
                </span>
              </td>
              <td>
                <strong>{formatPercent(vault.apy)}</strong>
              </td>
              <td>{vault.rewardsApy > 0 ? `+${formatPercent(vault.rewardsApy)}` : <span className={table.muted}>None</span>}</td>
              <td>{formatPercent(vault.apy7d)}</td>
              <td>{formatPercent(vault.apy30d)}</td>
              <td>{formatPercent(vault.apy90d)}</td>
              <td>{fees(vault)}</td>
              <td>{formatUsd(vault.sizeUsd)}</td>
              <td>{formatAmount(vault.holders)}</td>
              <td>{vault.queuedUsd > 0 ? formatUsd(vault.queuedUsd) : <span className={table.muted}>None</span>}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
