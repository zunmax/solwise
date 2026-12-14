import "server-only";

import type { IconName } from "@/components/icons/Icon";
import { formatPercent } from "@/lib/format";
import { impermanentLoss } from "@/lib/impermanentLoss";
import { TOPICS } from "@/lib/learn/lessons";
import { COMFORTABLE_HEALTH } from "@/lib/loanHealth";
import { HISTORY_CHOICES } from "@/server/lp/planner";
import { FUNDING_PERIOD_HOURS } from "@/lib/fundingCoins";
import { RISK_LEVELS } from "@/lib/yieldFinder";
import { STABLECOIN_COUNT } from "@/server/coingecko/listings";

/** The landing page's words. Every figure is read from the code that produces it, so the page cannot drift from the app. */

/** A 32% fall in SOL against a SOL / USDC position set ±10% around its entry price. */
const POOL_FALL = 0.32;
const POOL_RANGE = 0.1;
const poolLoss = formatPercent(Math.abs(impermanentLoss(1 - POOL_FALL, POOL_RANGE)) * 100);

/** Illustrative figures for the first two problem cards: a yearly rate and the share of it paid in rewards, and a market lent out. */
const EXAMPLE_RATE = 9;
const EXAMPLE_REWARDS = 5;
const EXAMPLE_LENT = 95;

const lessonCount = TOPICS.reduce((sum, topic) => sum + topic.lessons.length, 0);
const minutesOf = (topic: (typeof TOPICS)[number]) => topic.lessons.reduce((sum, lesson) => sum + lesson.minutes, 0);
const typicalMinutes = Math.round(TOPICS.reduce((sum, topic) => sum + minutesOf(topic), 0) / lessonCount);

export const HERO = {
  sub: "Solwise ranks lending, staking, pools, vaults and fixed yield on Solana in one list, with a safety score, the money free to withdraw and the fees already taken next to every rate.",
};

export const PROBLEM = {
  title: "A big rate tells you half the story.",
  lead: "Yield pages lead with the number that sells. The facts that decide whether you get your money back sit in other apps, or nowhere at all.",
  items: [
    {
      icon: "AlertTriangleBulk",
      title: "A rate hides its risk",
      text: "A high yearly rate can come from rewards that can stop, or from a token that is hard to sell. The rate alone does not tell you which.",
      stat: `${EXAMPLE_RATE}%`,
      caption: `with ${EXAMPLE_REWARDS}% of it in rewards that can stop`,
      figure: { kind: "rewards", total: EXAMPLE_RATE, rewards: EXAMPLE_REWARDS },
    },
    {
      icon: "WalletBulk",
      title: "Getting out is not a given",
      text: `When a lending market is ${EXAMPLE_LENT}% lent out, there may not be enough left in it for you to withdraw today.`,
      stat: `${EXAMPLE_LENT}%`,
      caption: "lent out: your withdrawal can wait",
      figure: { kind: "lent", percent: EXAMPLE_LENT },
    },
    { icon: "LockBulk", title: "Issuers keep powers", text: "Many stablecoin companies can freeze the tokens in any wallet. Most apps never say which ones can.", stat: "Freeze", caption: "a power many issuers keep", figure: { kind: "freeze" } },
    {
      icon: "ArrowsExchangeBulk",
      title: "Pool fees leave out the loss",
      text: `If SOL falls ${POOL_FALL * 100}%, a SOL / USDC pool with a ±${POOL_RANGE * 100}% range ends up ${poolLoss} behind simply holding the two tokens, before fees, and it stops earning fees.`,
      stat: poolLoss,
      caption: `behind holding after a ${POOL_FALL * 100}% fall`,
      figure: { kind: "pool", poolShare: 1 + impermanentLoss(1 - POOL_FALL, POOL_RANGE) },
    },
  ] satisfies { icon: IconName; title: string; text: string; stat: string; caption: string; figure: ProblemFigure }[],
};

/** What each problem card draws beside its figure; numbers are the card's own. */
export type ProblemFigure =
  | { kind: "rewards"; total: number; rewards: number }
  | { kind: "lent"; percent: number }
  | { kind: "freeze" }
  /** `poolShare` is the pool position's value as a share of simply holding, such as 0.825. */
  | { kind: "pool"; poolShare: number };

export type Feature = { id: string; name: string; icon: IconName; href: string; line: string; text: string };

export const FEATURES: Feature[] = [
  { id: "yield", name: "Yield finder", icon: "MoneybagBulk", href: "/earn", line: "Every way to earn on Solana, in one list.", text: "Lending, staking, pools, vaults and fixed yield for your dollars, SOL or BTC, ranked by yield, with safety, exit, fees and size on the same row." },
  { id: "weigh", name: "Weigh up", icon: "ScaleBulk", href: "/earn/weigh", line: "Two options, point by point.", text: "A small balance beam tips toward the option each point favours. Solwise never adds them up into a winner." },
  { id: "grow", name: "Grow", icon: "PlantBulk", href: "/earn/grow", line: "What really happened to the money.", text: "What an amount in a staking token or yield-bearing dollar did over every real 1, 3, 6 or 12 months of its history." },
  {
    id: "lp",
    name: "LP planner",
    icon: "ArrowsExchangeBulk",
    href: "/lp",
    line: "Fees against impermanent loss.",
    text: `Orca, Raydium and Meteora pools for a pair, with fees earned, the loss from price moves and the net result for a deposit made ${HISTORY_CHOICES.slice(0, -1).join(", ")} or ${HISTORY_CHOICES.at(-1)} days ago.`,
  },
  { id: "funding", name: "Funding & basis", icon: "CirclePercentageBulk", href: "/funding", line: "What traders pay to bet.", text: `Perp funding on each venue, set to one ${FUNDING_PERIOD_HOURS}-hour period so venues compare fairly, with basis and open interest.` },
  { id: "stable", name: "Stablecoins", icon: "CurrencyDollarBulk", href: "/stablecoins", line: "Who can freeze your dollars.", text: `The ${STABLECOIN_COUNT} largest stablecoins with their supply on Solana, and whether each issuer can freeze, take back, pause or mint.` },
  { id: "mood", name: "Market mood", icon: "ChartLineBulk", href: "/mood", line: "How the market feels today.", text: "Fear & Greed, trending coins, Solana gainers and losers, the hottest pools, and what moved since your last visit." },
  { id: "token", name: "Token check", icon: "ShieldBulk", href: "/token", line: "Paste a mint, get the facts.", text: "Can it be frozen? Can more be made? How much do the top 10 holders own? A safety score with its breakdown." },
  { id: "wallet", name: "Holdings", icon: "WalletBulk", href: "/wallet", line: "What a wallet could really sell for.", text: "Exit value per token, the money that earns nothing, and profit and loss per token traded on Solana." },
  { id: "loans", name: "Loans", icon: "BuildingBankBulk", href: "/wallet?section=loans", line: "How far before liquidation.", text: `Kamino and Jupiter Lend loans with their health, how far collateral can fall, and the repayment that brings health back to ${COMFORTABLE_HEALTH}.` },
];

export const SOLUTION = {
  title: "Every source in. Every risk out, next to the rate.",
  text: "Solwise reads CoinGecko, the lending platforms and the Solana chain, scores what it finds, and explains it in plain words in one place.",
  note: "Hover or tap a source to see where its data goes. Exponent, Jupiter Perps and Hylo feed their own options in the yield finder.",
};

/**
 * Each source, the features it feeds by feature id, and the CoinGecko id whose coin image is its logo. CoinGecko's own
 * logo is a local file; Project 0 has no coin on CoinGecko, so it shows its initials. */
export type Source = { name: string; what: string; logo: "coingecko" | { coinId: string } | { initials: string }; feeds: string[] };

export const SOURCES: Source[] = [
  { name: "CoinGecko API", what: "prices, pools, perps, holders", logo: "coingecko", feeds: ["yield", "lp", "funding", "stable", "mood", "token", "wallet", "loans"] },
  { name: "Kamino", what: "lending, vaults, loans", logo: { coinId: "kamino" }, feeds: ["yield", "loans"] },
  { name: "Jupiter Lend", what: "lending and loans", logo: { coinId: "jupiter-exchange-solana" }, feeds: ["yield", "loans"] },
  { name: "Save", what: "lending rates", logo: { coinId: "save" }, feeds: ["yield"] },
  { name: "Project 0", what: "lending rates", logo: { initials: "P0" }, feeds: ["yield"] },
  { name: "Solana chain", what: "token powers, pool fees", logo: { coinId: "solana" }, feeds: ["yield", "lp", "stable", "mood", "token"] },
];

export const FLOW_OUTPUTS = ["yield", "lp", "funding", "stable", "mood", "token", "wallet", "loans"];

const SAFE = RISK_LEVELS.find((level) => level.id === "safe")!;

export const STEPS = [
  { title: "Say what you hold", text: "Dollars, SOL, BTC or a mix. Solwise shows only the options that keep that exposure." },
  { title: "Pick a risk level", text: `Safe needs this: ${SAFE.rule.toLowerCase()}. Balanced and Everything show more.` },
  { title: "Compare on the same terms", text: "Yield, safety, exit, fees and size sit on one row, highest yield first." },
  { title: "Open the option", text: "Its safety breakdown, fees, 90-day price and its platform's detail are one click away." },
];

export const LEVELS = RISK_LEVELS.map((level) => ({ label: level.label, rule: level.rule }));

export const SAFETY = {
  title: "What the safety score looks at",
  lead: "Each option gets a score from 0 to 100% for the token you end up holding.",
  /** The five parts of `scoreSafety` in src/lib/safety.ts, in plain words, with their weights. */
  factors: [
    { label: "How steady its price was", weight: 30 },
    { label: "How easy it is to sell", weight: 25 },
    { label: "How big and how old it is", weight: 20 },
    { label: "How many people hold it", weight: 15 },
    { label: "Whether its issuer can freeze or take tokens", weight: 10 },
  ],
  note: "The score is Solwise's own, not a CoinGecko field. It does not cover bugs or hacks in a platform itself.",
};

export const LEARN = {
  title: "New to DeFi? Sol the owl explains it.",
  text: `${TOPICS.length} topics and ${lessonCount} short lessons, about ${typicalMinutes} minutes each: a comic strip, a hands-on playground, a quick quiz and a practice problem with hints.`,
  topics: TOPICS.map((topic) => ({ id: topic.id, title: topic.title, blurb: topic.blurb, lessons: topic.lessons.length, minutes: minutesOf(topic) })),
  /** What Sol says in turn: the first lesson's comic, line by line. */
  lines: TOPICS[0].lessons[0].panels.map((panel) => panel.say),
  first: "On your first visit, choose learner or pro. Learners get guided tours and words that explain themselves.",
};

/** The receipt's lines: what each part of the data is, and the plain fact behind it. */
export const TRUST = [
  { key: "Data", value: "Powered by Coingecko API", text: "Prices, pools, perps, holders, trending coins and Fear & Greed come from the CoinGecko API." },
  { key: "Wallet access", value: "Read only", text: "Solwise never asks you to connect a wallet or sign anything. Paste any address; it is never filled in for you." },
  { key: "Sources", value: "On every page", text: "Each page lists the sources it used, and how long each took, beside its title." },
  { key: "Scores", value: "Solwise's own, marked", text: "Safety scores, risk levels and LP estimates are computed by Solwise from CoinGecko and Solana data." },
];

export const FAQ = [
  { q: "Does Solwise hold or move my money?", a: "No. It only reads public data. It never asks you to connect a wallet or sign anything." },
  { q: "Where does the data come from?", a: "Mostly the CoinGecko API, plus lending platforms' own rates and reads from the Solana chain. Every page lists its sources beside its title." },
  { q: "Is the safety score a promise?", a: "No. It looks at the token you end up holding: its price, how easy it is to sell, its size, age and holders, and its issuer's powers. It does not cover bugs or hacks in a platform." },
  { q: "I'm new to DeFi. Where do I start?", a: `Choose "I'm learning" on your first visit. Tours and learning mode turn on, and the Learn hub has ${lessonCount} short lessons with Sol the owl.` },
  { q: "Which wallets can I check?", a: "Any Solana address. Paste it in to see its holdings, what they could sell for, and its Kamino and Jupiter Lend loans." },
];

export const CTA = { title: "See the risk before you chase the rate.", text: "Nothing to connect. Nothing to sign. Just the facts next to every rate." };

export const FOOT_NOTE =
  "Safety scores, risk levels and LP estimates are computed by Solwise; they are not CoinGecko fields. Built for the CoinGecko × Superteam Long Tail hackathon, December 2026.";
