"use client";

import { useState } from "react";
import { SENTIMENT, sentimentOf } from "@/components/dashboard/sentiment";
import type { Tone } from "@/lib/learn/types";
import { Lab, Meter, Readout, Slider } from "./parts";

const ZONES: { width: number; tone: Tone }[] = [
  { width: 31, tone: "bad" },
  { width: 15, tone: "warn" },
  { width: 10, tone: "neutral" },
  { width: 15, tone: "brand" },
  { width: 29, tone: "good" },
];

/** Slide the Fear & Greed index and read its band, using the same bands as Market mood. */
export function MoodLab() {
  const [value, setValue] = useState(20);
  const sentiment = SENTIMENT[sentimentOf(value)];
  return (
    <Lab
      intro="Slide the index from 0 to 100 and see which mood it lands in."
      controls={<Slider label="Fear & Greed" value={value} min={0} max={100} step={1} display={String(value)} onChange={setValue} />}
      result={
        <Readout
          label="The mood"
          value={sentiment.label}
          tone={sentiment.tone}
          say={value <= 45 ? "People are scared, and many are selling." : value <= 55 ? "Neither scared nor greedy." : "People are greedy, and many are buying fast."}
        >
          <Meter share={value / 100} zones={ZONES} labels={["Extreme fear", "Fear", "", "Greed", "Extreme greed"]} />
        </Readout>
      }
    />
  );
}
