import type { Info } from "@/components/dashboard/InfoButton";
import { SAFETY_METHOD } from "@/lib/yieldFinder";

/** What each card and panel on an option's page shows, and how its figures are worked out. */
export const INFO = {
  apy: {
    about: "What this option pays in a year, and what that figure is based on. Rewards are extras the platform adds; they can stop at any time.",
    method:
      "For a pool of two tokens, the yearly loss from their prices moving apart is estimated from the last 30 days. Rates with different bases do not compare one for one.",
  },
  safety: { about: "Solwise's own safety score for this option. The breakdown below shows each part.", method: SAFETY_METHOD },
  size: {
    about: "How much money is in it now, and how much can leave at once.",
  },
  breakdown: {
    about: "Each part of the safety score and the figure behind it. A part with no figure is left out and the others count for more.",
    method: SAFETY_METHOD,
  },
  fees: {
    about: "The fees the platform publishes. Yearly fees and cuts of the yield are already taken out of the yield shown.",
  },
  history: {
    about: "The price over the last 90 days of the token you hold, or of the token it turns back into.",
  },
  details: { about: "What the platform reports about this option beyond its rate." },
  events: {
    about: "The latest notes CoinGecko writes about the platform behind this option, newest first, such as an exploit, a paused market or a new product.",
    method: "Read from the platform token's CoinGecko notes. A platform with no token there has no notes.",
  },
} satisfies Record<string, Info>;
