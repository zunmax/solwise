"use client";

import { useState } from "react";
import styles from "./Playground.module.css";
import { Lab, Readout, Toggle } from "./parts";

/** Switch an issuer's powers on and off and see what each one means for the 100 tokens in your wallet. */
export function PowersLab() {
  const [freeze, setFreeze] = useState(true);
  const [takeBack, setTakeBack] = useState(false);
  const [pause, setPause] = useState(false);
  const [mint, setMint] = useState(true);
  const count = [freeze, takeBack, pause, mint].filter(Boolean).length;

  /** `good` colours the answer; making more tokens is normal for a stablecoin, so either answer shows as fine. */
  const effects = [
    {
      label: "Can you always send them?",
      answer: freeze || pause ? "Not always" : "Yes",
      good: !(freeze || pause),
      detail: freeze ? "The issuer could freeze them in your wallet." : pause ? "The issuer could pause every transfer." : "Nobody can stop them moving.",
    },
    {
      label: "Are they always yours?",
      answer: takeBack ? "Not always" : "Yes",
      good: !takeBack,
      detail: takeBack ? "The issuer could move or burn them, even in your wallet." : "Nobody can take them out of your wallet.",
    },
    { label: "Can more be made?", answer: mint ? "Yes" : "No", good: true, detail: mint ? "The issuer can mint more. Normal for a stablecoin." : "Nobody can make more." },
  ];

  return (
    <Lab
      intro="You hold 100 tokens. Switch the issuer's powers on and off and see what each one could do to them."
      controls={
        <>
          <Toggle label="Freeze" on={freeze} onChange={setFreeze} />
          <Toggle label="Take back" on={takeBack} onChange={setTakeBack} />
          <Toggle label="Pause" on={pause} onChange={setPause} />
          <Toggle label="Mint" on={mint} onChange={setMint} />
        </>
      }
      result={
        <Readout
          label="Powers switched on"
          value={`${count} of 4`}
          tone={takeBack ? "bad" : freeze || pause ? "warn" : "good"}
          say={takeBack ? "Take back is the strongest power: your tokens are never fully in your control." : "Solwise reads these powers from each token's mint on Solana."}
        >
          <div className={styles.flags}>
            {effects.map((effect) => (
              <div key={effect.label} className={styles.flag}>
                <span>
                  <b>{effect.label}</b>
                  <small>{effect.detail}</small>
                </span>
                <span className={effect.good ? styles.pass : styles.fail}>{effect.answer}</span>
              </div>
            ))}
          </div>
        </Readout>
      }
    />
  );
}
