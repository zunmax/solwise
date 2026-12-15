import type { Sentiment } from "@/server/coingecko/marketMood";
import type { Tone } from "@/lib/tone";

export const SENTIMENT: Record<Sentiment, { label: string; tone: Tone }> = {
  extreme_fear: { label: "Extreme fear", tone: "bad" },
  fear: { label: "Fear", tone: "warn" },
  neutral: { label: "Neutral", tone: "neutral" },
  greed: { label: "Greed", tone: "good" },
  extreme_greed: { label: "Extreme greed", tone: "good" },
};

/** The bands below, in words. */
export const FEAR_GREED_ABOUT =
  "The Fear & Greed index runs from 0 to 100. Up to 30 is extreme fear, 31 to 45 fear, 46 to 55 neutral, 56 to 70 greed, and above 70 extreme greed.";

/** The bands CoinGecko uses for its Fear & Greed index. */
export function sentimentOf(value: number): Sentiment {
  if (value <= 30) return "extreme_fear";
  if (value <= 45) return "fear";
  if (value <= 55) return "neutral";
  if (value <= 70) return "greed";
  return "extreme_greed";
}
