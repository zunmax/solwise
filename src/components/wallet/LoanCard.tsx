import { Badge } from "@/components/dashboard/Badge";
import { CopyAddress } from "@/components/dashboard/CopyAddress";
import { fallBeforeLiquidation, riseBeforeLiquidation } from "@/lib/cushion";
import { formatPercent, formatPrice, formatUsd } from "@/lib/format";
import { COMFORTABLE_HEALTH, healthStatus, marketRepaymentForHealth } from "@/lib/loanHealth";
import type { LoanCushion } from "@/server/loans/cushion";
import type { Loan } from "@/server/loans/types";
import { CushionSlider } from "./CushionSlider";
import { STATUS_TONE } from "./loanStatus";
import styles from "./LoanCard.module.css";

/** The meter runs from 0 to this health; liquidation at 1 sits a third of the way along. */
const METER_MAX = 3;

const symbols = (assets: Loan["collateral"]) => assets.map((asset) => asset.symbol).join(", ");
const dayWord = (days: number) => (days === 1 ? "1 day" : `${days} days`);

/** How far the loan is from liquidation: the fall it can take, the trigger price when one token decides it, and whether
that token's worst moves of the last year would have reached it. `cushion` is null when its prices could not be read. */
function Cushion({ loan, cushion }: { loan: Loan; cushion: LoanCushion | null }) {
  const trigger = cushion?.trigger ?? null;
  const rises = trigger?.direction === "rises";
  const room = rises ? riseBeforeLiquidation(loan.health) : fallBeforeLiquidation(loan.health);
  return (
    <section className={styles.cushion} aria-label="Cushion before liquidation">
      <p className={styles.cushionLine}>
        {!Number.isFinite(room)
          ? "With no debt, this loan cannot be liquidated."
          : room === 0
            ? loan.health < 1
              ? "This loan's health is below 1, so it can be liquidated now."
              : "This loan sits exactly on the liquidation line: any further move against it lets it be liquidated."
            : trigger
              ? `Liquidation if ${trigger.symbol} ${trigger.direction === "falls" ? "falls below" : "rises above"} ${formatPrice(rises ? trigger.priceUsd * loan.health : trigger.priceUsd / loan.health)}, ${formatPercent(room * 100)} ${rises ? "above" : "below"} today's ${formatPrice(trigger.priceUsd)}.`
              : `The collateral can lose ${formatPercent(room * 100)} of its value against the debt before liquidation.`}
      </p>
      {trigger && cushion?.replay && Number.isFinite(room) && room > 0 && (
        <ul className={styles.replay} aria-label={`${trigger.symbol}'s worst ${rises ? "rises" : "falls"} in the last year`}>
          {cushion.replay.map(({ days, worst }) => (
            <li key={days} className={worst === null ? styles.unknown : worst < room ? styles.held : styles.broke}>
              <span>Worst {dayWord(days)}</span>
              <b className="tabular">{worst === null ? "Not known" : `${rises ? "+" : "−"}${formatPercent(worst * 100)}`}</b>
              <small>{worst === null ? "Too little history" : worst < room ? "Would have held" : "Would have been liquidated"}</small>
            </li>
          ))}
        </ul>
      )}
      {Number.isFinite(room) && room > 0 && (
        <CushionSlider health={loan.health} direction={rises ? "rises" : "falls"} subject={trigger ? trigger.symbol : "the collateral"} />
      )}
    </section>
  );
}

export function LoanCard({ loan, cushion }: { loan: Loan; cushion: LoanCushion | null }) {
  const status = healthStatus(loan.health);
  const repay = marketRepaymentForHealth(
    loan,
    loan.debt.map((asset) => asset.valueUsd),
    COMFORTABLE_HEALTH,
  );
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
        {loan.record.kind === "account" ? (
          <div>
            <dt>Loan account</dt>
            <dd>
              <CopyAddress address={loan.record.address} label={`${loan.protocol} loan account`} showAddress />
            </dd>
          </div>
        ) : (
          <div>
            <dt>Position</dt>
            <dd className="tabular">
              #{loan.record.position} in vault {loan.record.vault}
            </dd>
          </div>
        )}
        {repay !== null && repay > 0 && (
          <div>
            <dt>Repay to reach {COMFORTABLE_HEALTH}</dt>
            <dd className="tabular">{formatUsd(repay)}</dd>
          </div>
        )}
      </dl>
      <Cushion loan={loan} cushion={cushion} />
      {!loan.debtHasPriceFeed && (
        <p className={styles.caveat}>
          {loan.protocol} prices the collateral straight in {debtSymbols}, so a change in {debtSymbols}&apos;s own price does not change this health.
        </p>
      )}
    </article>
  );
}
