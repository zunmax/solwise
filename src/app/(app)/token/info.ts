import type { Info } from "@/components/dashboard/InfoButton";
import { formatUsd } from "@/lib/format";
import { LARGE_TRADE_FLOOR_RANGE_USD } from "@/server/coingecko/tokenActivity";

/** What each card and panel on Token check shows, and how its figures are worked out. */
export const INFO = {
  safety: {
    about: "Solwise's own safety score for this token, the same one the yield finder gives the tokens it lists.",
    method:
      "Built from how far its price fell below what was expected, how much of it can be sold, its size and age, how many people hold it, and whether its issuer can freeze, pause or take tokens. Parts with no figure are left out. A CoinGecko warning lowers it, a depeg caps it at 20%, and a token whose data could not be read is not scored.",
  },
  holders: { about: "How many wallets hold the token, and how much of the supply the largest ones hold.", method: "From CoinGecko's onchain token data. The shares count every wallet, exchanges and treasuries too." },
  price: { about: "The token's price from its most liquid pool, what all of it is worth, and GeckoTerminal's own score from 0 to 100." },
  facts: {
    about: "Plain yes-or-no checks: whether the issuer can freeze, make more or take back tokens, whether it can be sold, and how it launched.",
    method: "Issuer powers are read from the token's mint account on Solana. The honeypot check, launchpad progress and launch wallet's share come from GeckoTerminal.",
  },
  breakdown: { about: "Each part of Solwise's safety score and the figure behind it." },
  chart: { about: "Its closing price in dollars each day over the last 30 days, from CoinGecko's onchain pools. The last point is today's and still moving." },
  trades: {
    about: "Each swap of the token worth at least the amount shown over the last 7 days, newest first, with the wallet that made it.",
    method: `The amount is 1% of a day's trading across its pools, kept between ${formatUsd(LARGE_TRADE_FLOOR_RANGE_USD[0])} and ${formatUsd(LARGE_TRADE_FLOOR_RANGE_USD[1])}. CoinGecko lists up to 300 swaps and leaves out the ones it marks as unusual.`,
  },
  peak: {
    about: "Its highest and lowest prices on record, and how much of its full supply trades today.",
    method: "From CoinGecko's coin page. The share that trades is its market cap divided by its fully diluted value: the worth of every token that will ever exist.",
  },
  flow: {
    about: "How many swaps bought the token and how many sold it over the last 6 and 24 hours.",
    method:
      "Counted across its busiest pools whose other token CoinGecko lists. Counts say how often, not how much: one large sell can outweigh many small buys, so read them beside the large trades.",
  },
  events: { about: "Short notes CoinGecko writes about the token, such as an exploit, a launch or a large price move, each with its date." },
  top: { about: "The 10 wallets holding the most of this token, by share of the supply. A label marks a known wallet, such as an exchange." },
  history: { about: "How many wallets held the token each day over the last 30 days. A steady climb means more people are buying in." },
  weigh: {
    about: "Paste a second token's address to set the two side by side, point by point. Each beam tips toward the token that point favours; the points are not added up.",
    method: "Amounts within 10% of each other count as level. Issuer powers count only when the chain confirms them.",
  },
} satisfies Record<string, Info>;
