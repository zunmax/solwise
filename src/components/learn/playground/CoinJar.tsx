"use client";

import { useState } from "react";
import styles from "./CoinJar.module.css";
import shared from "./Playground.module.css";

type Props = { action: "lend" | "stake"; coinValue: number; unit: "$" | "SOL"; rate: number; coins: number };

const WORDS = {
  lend: { title: "Lending jar", jar: "lending jar", verb: "Lend", past: "lent", doing: "lending" },
  stake: { title: "Staking jar", jar: "staking jar", verb: "Stake", past: "staked", doing: "staking" },
};

const show = (value: number, unit: Props["unit"]) => {
  const amount = value.toLocaleString("en-US", { maximumFractionDigits: 2 });
  return unit === "$" ? `$${amount}` : `${amount} SOL`;
};

/** Lend or stake coins by dropping them in a jar, then let a year pass: each coin in the jar earns the rate and the
coins left in the wallet earn nothing. */
export function CoinJar({ action, coinValue, unit, rate, coins }: Props) {
  const [lent, setLent] = useState(0);
  const [year, setYear] = useState(false);
  const words = WORDS[action];
  const extraPerCoin = (coinValue * rate) / 100;
  const coinLabel = show(coinValue, unit);
  /** The SOL unit is left off the small extra coin, where "+0.07 SOL" does not fit; the sentence below names it. */
  const extraLabel = unit === "$" ? `+$${extraPerCoin}` : `+${extraPerCoin}`;
  const lentValue = lent * coinValue;

  return (
    <div className={shared.spot}>
      <p className={shared.intro}>
        Each coin is {coinLabel}. Drop some into the {words.jar} at {rate}% a year, then let a year pass.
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
          <span className={styles.zoneTitle}>
            {words.title}, {rate}% a year
          </span>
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
      <div className={shared.actions}>
        <button type="button" className={shared.action} disabled={lent === coins || year} onClick={() => setLent((count) => Math.min(coins, count + 1))}>
          {words.verb} a coin
        </button>
        <button type="button" className={`${shared.action} ${shared.actionMain}`} disabled={!lent || year} onClick={() => setYear(true)}>
          Let a year pass
        </button>
        <button
          type="button"
          className={shared.action}
          onClick={() => {
            setLent(0);
            setYear(false);
          }}
        >
          Start again
        </button>
      </div>
      <p className={shared.say} aria-live="polite">
        {year
          ? `Every ${coinLabel} coin earned ${show(extraPerCoin, unit)} extra. You ${words.past} ${show(lentValue, unit)} and now have ${show(lentValue + lent * extraPerCoin, unit)}. That extra ${show(lent * extraPerCoin, unit)} is your yield. The coins left in your wallet earned nothing.`
          : lent
            ? `You're ${words.doing} ${show(lentValue, unit)}. Let a year pass to see what it earns.`
            : `Start by ${words.doing} a coin or two.`}
      </p>
    </div>
  );
}
