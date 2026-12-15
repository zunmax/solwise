import styles from "./Owl.module.css";

const INK = "#17181A";

/** Sol, the Solwise owl, in brand green, and the cream owl that closes the landing page's opening card. */
export const OWL_BODY = { sol: "#4BCC00", cream: "#FFF3D1" } as const;

/** The round owl: tufts, two round eyes that blink and follow `--look-x` and `--look-y`, and a check-mark beak. */
export function Owl({ body }: { body: string }) {
  const eye = (cx: number) => (
    <g className={styles.eye}>
      <circle cx={cx} cy="47" r="15" fill="#FFFFFF" stroke={INK} strokeWidth="4" />
      <circle className={styles.pupil} cx={cx} cy="47" r="6.5" fill={INK} />
    </g>
  );
  return (
    <svg className={styles.owl} viewBox="0 0 100 100" data-gaze aria-hidden="true">
      <path d="M17 27 L24 7 L37 21 Z M83 27 L76 7 L63 21 Z" fill={body} stroke={INK} strokeWidth="3.5" strokeLinejoin="round" />
      <circle cx="50" cy="55" r="41" fill={body} stroke={INK} strokeWidth="3.5" />
      {eye(34)}
      {eye(66)}
      <path d="M41 70 L49 78 L62 63" fill="none" stroke={INK} strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
