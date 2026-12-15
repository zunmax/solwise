import type { Info } from "@/components/dashboard/InfoButton";
import { ACTIVITY_DAYS } from "@/server/coingecko/walletActivity";
import { MAX_HOLDINGS } from "@/server/holdings";

const PRICE_METHOD =
  "Uses the market price when it is under 15 minutes old, otherwise the price in the token's trading pool. Lookalike tokens are left out of the value.";

/** What each card and panel on Holdings shows, and how its figures are worked out. */
export const INFO = {
  value: {
    about: `What this wallet is worth now: its tokens, plus what it has put into Kamino and Jupiter Lend less what it borrowed there. The change is its tokens' change over 24 hours. Only the ${MAX_HOLDINGS} largest tokens are read; a wallet with more says how many it holds in all.`,
    method: `${PRICE_METHOD} Deposits are Kamino lending accounts and Earn vaults and Jupiter Lend borrow vaults, at each lender's own prices. Pool positions on DEXs and NFTs are not counted.`,
  },
  risks: {
    about: "Tokens whose issuer can freeze them in your wallet, and unlisted tokens that copy a well-known coin's symbol (lookalikes).",
    method: "Freeze powers are read from each token's mint account on Solana. A lookalike is an unlisted token that uses the symbol of one of the 250 largest coins.",
  },
  exit: {
    about: "How much of this wallet could be sold before prices fall 2%. A token can be worth a lot on paper and still be hard to sell.",
    method:
      "Uses exchange order books for listed coins and, for other tokens, the pool reserves CoinGecko reports with each balance. The 25 largest holdings worth $1 or more are checked. This is Solwise's own estimate.",
  },
  chart: {
    about: "The wallet's 12 largest holdings by value. Hover a bar to see the amount and price.",
    method: PRICE_METHOD,
  },
  tokens: {
    about: "Every token in the wallet with its amount, price, value, 24-hour change and what its issuer can do.",
    method: `${PRICE_METHOD} Issuer powers marked "unknown" could not be confirmed from the chain.`,
  },
  idle: {
    about: "Stablecoins, SOL and BTC that earn nothing as they sit, each with the best Safe way to earn on it and what that would pay in a year.",
    method: "The yearly figure is the balance times the yield, so it changes when the rate does. Balances under $10 are left out.",
  },
  exitTable: {
    about: "For each checked token, its value and how much of it could be sold before its price falls 2%.",
    method: "Green means it could all be sold, amber at least half, red less than half. This is Solwise's own estimate.",
  },
  pnl: {
    about: "What this wallet made or lost on each token it traded on Solana: on what it sold, and on what it still holds at today's price.",
    method:
      "CoinGecko works this out from the wallet's swaps over all time. Tokens that arrived by transfer, airdrop or staking have no buy price, so their gains can look larger than they were.",
  },
  swaps: {
    about: `The swaps this wallet made on a Solana DEX in the last ${ACTIVITY_DAYS} days, newest first, with what each was worth then.`,
    method: "From CoinGecko's onchain data. The latest 100 are shown.",
  },
  transfers: {
    about: `Tokens this wallet sent or received in the last ${ACTIVITY_DAYS} days, newest first, valued at today's price.`,
    method: "From CoinGecko's onchain data. The latest 100 are read; transfers worth under $1 are left out, and so is each token movement inside a swap listed beside it.",
  },
} satisfies Record<string, Info>;
