import type { CSSProperties } from "react";
import type { ProblemFigure } from "./content";
import { ScrambleWord } from "./ScrambleWord";
import styles from "./Landing.module.css";

const DIGITS = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9];

/**
 * A stat that rolls into place like an odometer while its card is on top, and rolls back as it leaves. Each digit is a
 * strip of 0 to 9 in a one-digit window; other characters stay still. Screen readers get the plain value. */
export function Odometer({ value }: { value: string }) {
  const chars = [...value];
  return (
    <span className={`${styles.big} tabular`}>
      <span className={styles.srOnly}>{value}</span>
      <span className={styles.odometer} aria-hidden="true">
        {chars.map((char, index) =>
          /\d/.test(char) ? (
            <span key={index} className={styles.digit} style={{ "--digit": Number(char), "--from-right": chars.length - 1 - index } as CSSProperties}>
              <span className={styles.strip}>
                {DIGITS.map((digit) => (
                  <span key={digit}>{digit}</span>
                ))}
              </span>
            </span>
          ) : (
            <span key={index}>{char}</span>
          ),
        )}
      </span>
    </span>
  );
}

/** The card's figure: its stat, then a small drawing of what the stat means, both animated while the card is on top. */
export function ProblemStat({ stat, figure }: { stat: string; figure: ProblemFigure }) {
  return (
    <div className={styles.statRow}>
      {figure.kind === "freeze" ? <ScrambleWord word={stat} /> : <Odometer value={stat} />}
      <FigureDrawing figure={figure} />
    </div>
  );
}

function FigureDrawing({ figure }: { figure: ProblemFigure }) {
  if (figure.kind === "rewards") {
    /** About one cell per percent of the rate; the last ones are the rewards, which blink out to show they can stop. */
    const cells = Math.round(figure.total);
    const rewardCells = Math.round(figure.rewards);
    const percent = (value: number) => `${Number(value.toFixed(1))}%`;
    return (
      <div className={styles.drawing} aria-hidden="true">
        <div className={styles.rateCells}>
          {Array.from({ length: cells }, (_, index) => (
            <span key={index} className={index >= cells - rewardCells ? styles.rewardCell : undefined} style={{ "--cell": index } as CSSProperties} />
          ))}
        </div>
        <div className={styles.drawingKey}>
          <span>
            <i className={styles.keyBase} />
            {percent(figure.total - figure.rewards)} base yield
          </span>
          <span>
            <i className={styles.keyReward} />
            {percent(figure.rewards)} in rewards
          </span>
        </div>
      </div>
    );
  }
  if (figure.kind === "lent") {
    /** A hundred squares, filling in order up to the share lent out; the rest is what is free to withdraw. */
    return (
      <div className={styles.drawing} aria-hidden="true">
        <div className={styles.hundred}>
          {Array.from({ length: 100 }, (_, index) => (
            <span key={index} className={index < figure.percent ? styles.lentCell : undefined} style={{ "--cell": index } as CSSProperties} />
          ))}
        </div>
        <div className={styles.drawingKey}>
          <span>
            <i className={styles.keyLent} />
            {figure.percent} lent out
          </span>
          <span>
            <i className={styles.keyFree} />
            {100 - figure.percent} free to withdraw
          </span>
        </div>
      </div>
    );
  }
  if (figure.kind === "freeze") {
    /** A wallet's tokens, frozen one row after another. */
    return (
      <div className={styles.drawing} aria-hidden="true">
        <div className={styles.frost}>
          {Array.from({ length: 24 }, (_, index) => (
            <span key={index} style={{ "--cell": index } as CSSProperties} />
          ))}
        </div>
        <div className={styles.drawingKey}>
          <span>
            <i className={styles.keyFrozen} />
            Tokens in a wallet, frozen
          </span>
        </div>
      </div>
    );
  }
  /** Holding against the pool position after the fall: the gap between the two bars is the loss. */
  return (
    <div className={styles.drawing} aria-hidden="true">
      <div className={styles.bars} style={{ "--pool": figure.poolShare } as CSSProperties}>
        <span className={styles.barLabel}>Holding</span>
        <span className={styles.barTrack}>
          <i className={styles.barHold} />
        </span>
        <span className={styles.barLabel}>Pool</span>
        <span className={styles.barTrack}>
          <i className={styles.barPool} />
          <i className={styles.barGap} />
        </span>
      </div>
    </div>
  );
}
