import { formatPercent, formatUsd } from "@/lib/format";
import { COMFORTABLE_HEALTH, healthStatus, repaymentForHealth, type HealthStatus } from "@/lib/loanHealth";
import type { Loan } from "@/server/loans/types";
import { Badge, type Tone } from "./Badge";
import { CopyAddress } from "./CopyAddress";
import styles from "./LoanCard.module.css";

export const STATUS_TONE: Record<HealthStatus, Tone> = { Liquidation: "bad", "At risk": "bad", Watch: "warn", Healthy: "good" };
/** The meter runs from 0 to this health; liquidation at 1 sits a third of the way along. */
const METER_MAX = 3;

const symbols = (assets: Loan["collateral"]) => assets.map((asset) => asset.symbol).join(", ");

export function LoanCard({ loan }: { loan: Loan }) {
  const status = healthStatus(loan.health);
  const repay = repaymentForHealth(loan, COMFORTABLE_HEALTH);
  const debtSymbols = symbols(loan.debt);

  return (
    <article className={styles.card}>
      <header className={styles.head}>
        <span className={styles.protocol}>{loan.protocol}</span>
        <Badge tone={STATUS_TONE[status]}>{status}</Badge>
      </header>
      <div className={styles.health}>
        <strong className="tabular">{loan.health.toFixed(2)}</strong>
        <span>Health</span>
      </div>
      <div className={styles.meter} aria-hidden="true">
        <span
          className={`${styles.fill} ${styles[STATUS_TONE[status]]}`}
          style={{ width: `${(Math.min(loan.health, METER_MAX) / METER_MAX) * 100}%` }}
        />
        <span className={styles.liquidation} />
      </div>
      <dl className={styles.rows}>
        <div>
          <dt>Collateral</dt>
          <dd className="tabular">
            {formatUsd(loan.collateralUsd)} <span>{symbols(loan.collateral)}</span>
          </dd>
        </div>
        <div>
          <dt>Debt</dt>
          <dd className="tabular">
            {formatUsd(loan.debtUsd)} <span>{symbols(loan.debt)}</span>
          </dd>
        </div>
        <div>
          <dt>Liquidation at</dt>
          <dd className="tabular">{formatPercent(loan.liquidationThreshold * 100)} of collateral</dd>
        </div>
        <div>
          <dt>Loan account</dt>
          <dd>
            <CopyAddress address={loan.id} label={`${loan.protocol} loan account`} showAddress />
          </dd>
        </div>
        {repay > 0 && (
          <div>
            <dt>Repay to reach {COMFORTABLE_HEALTH}</dt>
            <dd className="tabular">{formatUsd(repay)}</dd>
          </div>
        )}
      </dl>
      {!loan.debtHasPriceFeed && (
        <p className={styles.caveat}>
          {loan.protocol} prices the collateral straight in {debtSymbols}, so a change in {debtSymbols}&apos;s own price does not change this health.
        </p>
      )}
    </article>
  );
}
