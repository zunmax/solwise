"use client";

import { useState } from "react";
import styles from "./Playground.module.css";

type Props = { coinValue: number; unit: "$" | "SOL"; rate: number; coins: number };

const show = (value: number, unit: Props["unit"]) => {
  const amount = value.toLocaleString("en-US", { maximumFractionDigits: 2 });
  return unit === "$" ? `$${amount}` : `${amount} SOL`;
};

/**
 * Lend coins by dropping them in a jar, then let a year pass: each lent coin earns the rate and the coins left in the
 * wallet earn nothing. */
export function CoinJar({ coinValue, unit, rate, coins }: Props) {
  const [lent, setLent] = useState(0);
  const [year, setYear] = useState(false);
  const extraPerCoin = (coinValue * rate) / 100;
  const coinLabel = unit === "$" ? `$${coinValue}` : `${coinValue} SOL`;
  const extraLabel = unit === "$" ? `+$${extraPerCoin}` : `+${extraPerCoin}`;
  const lentValue = lent * coinValue;

  return (
    <div className={styles.spot}>
      <p className={styles.intro}>
        Each coin is {coinLabel}. Drop some into the lending jar at {rate}% a year, then let a year pass.
      </p>
      <div className={styles.jarPlay}>
        <div className={styles.zone}>
          <span className={styles.zoneTitle}>Your wallet</span>
          <span className={styles.zoneSum}>{show((coins - lent) * coinValue, unit)}, earns nothing</span>
          <div className={styles.coins}>
            {Array.from({ length: coins - lent }, (_, index) => (
              <span key={index} className={styles.coin}>
                {coinLabel}
              </span>
            ))}
          </div>
        </div>
        <div className={styles.zone}>
          <span className={styles.zoneTitle}>Lending jar, {rate}% a year</span>
          <span className={styles.zoneSum}>{year ? `${show(lentValue + lent * extraPerCoin, unit)} after a year` : show(lentValue, unit)}</span>
          <div className={styles.jar}>
            {Array.from({ length: lent }, (_, index) => (
              <span key={`c${index}`} className={index === lent - 1 && !year ? `${styles.coin} ${styles.drop}` : styles.coin}>
                {coinLabel}
              </span>
            ))}
            {year &&
              Array.from({ length: lent }, (_, index) => (
                <span key={`e${index}`} className={`${styles.coin} ${styles.extra}`}>
                  {extraLabel}
                </span>
              ))}
          </div>
        </div>
      </div>
      <div className={styles.actions}>
        <button type="button" className={styles.action} disabled={lent === coins || year} onClick={() => setLent((count) => Math.min(coins, count + 1))}>
          Lend a coin
        </button>
        <button type="button" className={`${styles.action} ${styles.actionMain}`} disabled={!lent || year} onClick={() => setYear(true)}>
          Let a year pass
        </button>
        <button
          type="button"
          className={styles.action}
          onClick={() => {
            setLent(0);
            setYear(false);
          }}
        >
          Start again
        </button>
      </div>
      <p className={styles.say} aria-live="polite">
        {year
          ? `Every ${coinLabel} coin earned ${extraLabel.slice(1)} extra. You lent ${show(lentValue, unit)} and now have ${show(lentValue + lent * extraPerCoin, unit)}. That extra ${show(lent * extraPerCoin, unit)} is your yield. The coins left in your wallet earned nothing.`
          : lent
            ? `You're lending ${show(lentValue, unit)}. Let a year pass to see what it earns.`
            : "Start by lending a coin or two."}
      </p>
    </div>
  );
}
