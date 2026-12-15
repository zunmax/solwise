import { poolHealth } from "@/lib/hyloPool";
import type { HyloState } from "@/server/hylo/state";
import { HyloLeverageTable } from "./HyloLeverageTable";
import { HyloPoolTable, type HyloPoolRow } from "./HyloPoolTable";
import { LstRateTable } from "./LstRateTable";
import styles from "./HyloDetails.module.css";

const healthRows = (state: HyloState): HyloPoolRow[] =>
  state.pools.map((pool) => ({
    pool,
    health: pool.collateralPriceUsd === null ? null : poolHealth({ ...pool, collateralPriceUsd: pool.collateralPriceUsd }),
  }));

/** What backs the Earn Pool: each collateral pool's ratio, the leveraged tokens that take the first price moves, and the LST rates Hylo uses. */
export function HyloDetails({ state }: { state: HyloState }) {
  const rows = healthRows(state);
  return (
    <div className={styles.stack}>
      <h3 className={styles.heading}>Collateral pools</h3>
      <HyloPoolTable rows={rows} />
      <h3 className={styles.heading}>Leveraged tokens</h3>
      <HyloLeverageTable rows={rows} />
      <h3 className={styles.heading}>LST rate check</h3>
      <LstRateTable lsts={state.lsts} />
    </div>
  );
}
