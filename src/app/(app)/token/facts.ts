import type { Fact } from "@/components/dashboard/FactList";
import { formatAmount, formatDate, formatPercent, formatPrice } from "@/lib/format";
import type { CoinDetails } from "@/server/coingecko/coinDetails";
import type { TokenInfo } from "@/server/coingecko/onchainTokens";
import type { TokenPowers } from "@/server/tokenPowers/types";

/** A launch wallet holding more than this share can move the price on its own when it sells. */
const DEVELOPER_SHARE_WARNING = 10;
/** Below this share of its full supply trading, the tokens still to come weigh on the price. */
const LOW_CIRCULATING_SHARE = 50;
/** From this share on, nearly all of it already trades. */
const HIGH_CIRCULATING_SHARE = 90;

const powerFact = (label: string, answer: TokenPowers[keyof TokenPowers] | undefined, yes: string, no: string, yesTone: Fact["tone"]): Fact =>
  answer === "yes"
    ? { label, value: "Yes", tone: yesTone, sentence: yes }
    : answer === "no"
      ? { label, value: "No", tone: "good", sentence: no }
      : { label, value: "Not known", tone: "neutral", sentence: "Solana's mint account could not confirm this either way." };

const UNREAD_INFO = "GeckoTerminal's record of it could not be read right now.";

/** The plain yes-or-no checks: the issuer's powers from the mint account, then GeckoTerminal's sale and launch checks.
`infoFailed` marks GeckoTerminal's checks as unread rather than answered "no". */
export function tokenFacts(info: TokenInfo | null, powers: TokenPowers | null, infoFailed: boolean): Fact[] {
  const powerFacts: Fact[] = [
    powerFact("Can it be frozen?", powers?.canFreeze, "The issuer can freeze it in any wallet, so you could be stopped from moving it.", "No one can freeze it in your wallet.", "bad"),
    powerFact("Can more be made?", powers?.canMint, "The issuer can make more, which can water down what you hold.", "No more can ever be made.", "warn"),
    powerFact("Can it be taken back?", powers?.canTakeBack, "The issuer can move or burn it in any wallet.", "No one can take it out of your wallet.", "bad"),
  ];
  if (infoFailed) {
    return [
      ...powerFacts,
      { label: "Can it be sold?", value: "Unavailable", tone: "neutral", sentence: UNREAD_INFO },
      { label: "Details verified?", value: "Unavailable", tone: "neutral", sentence: UNREAD_INFO },
    ];
  }
  const facts: Fact[] = [
    ...powerFacts,
    info?.honeypot === true
      ? { label: "Can it be sold?", value: "No", tone: "bad", sentence: "GeckoTerminal found that it cannot be sold once bought: a honeypot." }
      : info?.honeypot === false
        ? { label: "Can it be sold?", value: "Yes", tone: "good", sentence: "GeckoTerminal's honeypot check found it can be sold." }
        : { label: "Can it be sold?", value: "Not checked", tone: "neutral", sentence: "GeckoTerminal has not run its honeypot check on it." },
    info?.verified
      ? { label: "Details verified?", value: "Yes", tone: "good", sentence: "GeckoTerminal checked its name, logo and links." }
      : { label: "Details verified?", value: "No", tone: "neutral", sentence: "Its name, logo and links are not checked, so they could copy another token's." },
  ];
  if (info?.launchpadProgress != null) {
    facts.push(
      info.launchpadProgress >= 100
        ? { label: "Launchpad", value: "Graduated", tone: "good", sentence: "It started on a launchpad and now trades in an open pool." }
        : { label: "Launchpad", value: `${formatPercent(info.launchpadProgress)} done`, tone: "warn", sentence: "It is still on a launchpad's bonding curve, with no open pool yet." },
    );
  }
  if (info?.developerShare != null) {
    facts.push({
      label: "Launch wallet holds",
      value: formatPercent(info.developerShare),
      tone: info.developerShare > DEVELOPER_SHARE_WARNING ? "warn" : "good",
      sentence:
        info.developerShare > DEVELOPER_SHARE_WARNING
          ? "The wallet that launched it still holds a large share and could sell it at once."
          : "The wallet that launched it holds only a small share.",
    });
  }
  return facts;
}

/** "34.5% above it" for a small rise, "12.3 times it" for a large one. */
const aboveLow = (changePercent: number) =>
  changePercent < 100 ? `${formatPercent(changePercent)} above it` : `${formatAmount(Math.round(changePercent / 10 + 10) / 10)} times it`;

/** Its all-time high and low against today's price, and how much of its full supply trades. */
export function peakFacts({ allTimeHigh: high, allTimeLow: low, circulatingShare: share }: CoinDetails): Fact[] {
  const facts: Fact[] = [];
  if (high) {
    facts.push({
      label: "All-time high",
      value: formatPrice(high.priceUsd),
      tone: "neutral",
      sentence: `Reached on ${formatDate(high.time)}. ${high.changePercent > -1 ? "Today's price is at or near it." : `Today's price is ${formatPercent(-high.changePercent)} below it.`}`,
    });
  }
  if (low) {
    facts.push({
      label: "All-time low",
      value: formatPrice(low.priceUsd),
      tone: "neutral",
      sentence: `Reached on ${formatDate(low.time)}. ${low.changePercent < 1 ? "Today's price is at or near it." : `Today's price is ${aboveLow(low.changePercent)}.`}`,
    });
  }
  if (share !== null) {
    facts.push(
      share < LOW_CIRCULATING_SHARE
        ? {
            label: "Supply trading today",
            value: formatPercent(share),
            tone: "warn",
            sentence: "Most of it is not trading yet. As those tokens are released and sold, they can push the price down.",
          }
        : share >= HIGH_CIRCULATING_SHARE
          ? { label: "Supply trading today", value: formatPercent(share), tone: "good", sentence: "Nearly all of it already trades, so few new tokens are left to come." }
          : {
              label: "Supply trading today",
              value: formatPercent(share),
              tone: "neutral",
              sentence: "The rest is still to be released, and new tokens reaching the market can push the price down.",
            },
    );
  }
  return facts;
}
