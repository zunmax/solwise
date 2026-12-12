import type { Sentiment } from "@/server/coingecko/market";
import type { Tone } from "./Badge";

export const SENTIMENT: Record<Sentiment, { label: string; tone: Tone }> = {
  extreme_fear: { label: "Extreme fear", tone: "bad" },
  fear: { label: "Fear", tone: "warn" },
  neutral: { label: "Neutral", tone: "neutral" },
  greed: { label: "Greed", tone: "good" },
  extreme_greed: { label: "Extreme greed", tone: "good" },
};

/** The bands CoinGecko uses for its Fear & Greed index. */
export function sentimentOf(value: number): Sentiment {
  if (value <= 30) return "extreme_fear";
  if (value <= 45) return "fear";
  if (value <= 55) return "neutral";
  if (value <= 70) return "greed";
  return "extreme_greed";
}
