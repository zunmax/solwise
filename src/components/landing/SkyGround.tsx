import styles from "./Landing.module.css";

/**
 * The hero's sky: one rounded panel of soft green, mint and blue light behind the headline, built from layers drawn in
 * CSS (a pale base, cloud puffs round the edges, blurred glows, a glow along the floor, a clear patch for the headline
 * and a fine grain). It is decoration only. */
export function SkyGround() {
  return (
    <div className={styles.sky} aria-hidden="true">
      <div className={styles.skyPanel}>
        <span className={styles.skyClouds} />
        <span className={styles.skyFade} />
        <span className={styles.skyGlows} />
        <span className={styles.skyFloor} />
        <span className={styles.skyClear} />
        <span className={styles.skyGrain} />
      </div>
    </div>
  );
}
