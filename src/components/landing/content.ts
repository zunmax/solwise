import "server-only";

import type { IconName } from "@/components/icons/Icon";
import { formatPercent } from "@/lib/format";
import { impermanentLoss } from "@/lib/impermanentLoss";
import { LEARN_MINUTES, LESSON_COUNT, TOPICS } from "@/lib/learn/lessons";
import { COMFORTABLE_HEALTH } from "@/lib/loanHealth";
import { SAFETY_WEIGHTS } from "@/lib/safety";
import { HISTORY_CHOICES } from "@/server/lp/planner";
import { FUNDING_COINS, FUNDING_PERIOD_HOURS } from "@/lib/fundingCoins";
import { LP_PAIRS } from "@/lib/lpPairs";
import { RISK_LEVELS } from "@/lib/yieldFinder";
import { STABLECOIN_COUNT } from "@/server/coingecko/listings";

/** A 32% fall in SOL against a SOL / USDC position set ±10% around its entry price. */
const POOL_FALL = 0.32;
const POOL_RANGE = 0.1;
const poolLoss = formatPercent(Math.abs(impermanentLoss(1 - POOL_FALL, POOL_RANGE)) * 100);

/** Sentora's PYUSD vault on Kamino in DefiLlama's daily yields chart for 14 Dec 2026: 7.73% a year, 4.43 points of it
in token rewards, on about $99M deposited. */
const KAMINO_PYUSD = { rate: 7.7, rewards: 4.4 };

/** How many of the first lesson's opening lines Sol says in turn on the landing page. */
const LANDING_LINES = 3;

const minutesOf = (topic: (typeof TOPICS)[number]) => topic.lessons.reduce((sum, lesson) => sum + lesson.minutes, 0);
const typicalMinutes = Math.round(LEARN_MINUTES / LESSON_COUNT);

export const HERO = {
  /** The headline's word pairs, "Find a ___. See its ___.", each the thing a section finds and the fact it shows: the
  yield finder, LP planner, token check, funding page and loans, in that order. `tone` colours the fact by what it
  means: red for what can cost you, amber for a price to weigh, green for good, grey for a plain fact. */
  terms: [
    { find: "yield", see: "risk", tone: "bad" },
    { find: "pool", see: "loss", tone: "bad" },
    { find: "token", see: "holders", tone: "neutral" },
    { find: "perp", see: "cost", tone: "warn" },
    { find: "loan", see: "health", tone: "good" },
  ] satisfies { find: string; see: string; tone: "bad" | "warn" | "good" | "neutral" }[],
  sub: "One dashboard that grows with you: learn how lending, pools and staking work, then compare real Solana options by yield, safety, exit and fees. Read-only, built on CoinGecko API data and the Solana chain.",
};

/** A problem card's evidence: the case it states and where to check it. */
type ProblemSource = { label: string; href: string };

export const PROBLEM = {
  title: "A big rate tells you half the story.",
  lead: "Yield pages lead with the number that sells. The facts that decide whether you get your money back sit in other apps, or nowhere at all. Each card below comes with its source.",
  items: [
    {
      icon: "AlertTriangleBulk",
      title: "Part of a rate can stop",
      text: `On 14 Dec 2026, Sentora's PYUSD vault on Kamino paid ${KAMINO_PYUSD.rate}% a year, and ${KAMINO_PYUSD.rewards} points of it were token rewards, which last only as long as the program does. Points, such as Jupiter Lend's, are not in the rate at all.`,
      stat: `${KAMINO_PYUSD.rate}%`,
      caption: `with ${KAMINO_PYUSD.rewards} points of it in rewards that can stop`,
      figure: { kind: "rewards", total: KAMINO_PYUSD.rate, rewards: KAMINO_PYUSD.rewards },
      source: { label: "DefiLlama, 14 Dec 2026", href: "https://defillama.com/yields/pool/36f636df-3783-5b1b-b1c9-493e72cc51f4" },
    },
    {
      icon: "WalletBulk",
      title: "Getting out is not a given",
      text: "When a lending pool is fully borrowed, savers wait. On 30 Oct 2026, Jupiter Lend's USDC vault held about $413.7M, yet only 8.44 USDC could be withdrawn. Kamino's own docs say it plainly: once everything is lent out, lenders cannot withdraw.",
      stat: "$8.44",
      caption: "free to withdraw from a $413.7M USDC vault",
      figure: { kind: "lent", percent: 100 },
      source: { label: "Unchained, 30 Oct 2026", href: "https://unchainedcrypto.com/jupiter-lends-414-million-usdc-vault-still-has-almost-nothing-free-to-withdraw/" },
    },
    {
      icon: "LockBulk",
      title: "Issuers keep powers",
      text: "USDC and USDT on Solana keep a freeze authority, and PYUSD has a permanent delegate that can move tokens out of any account. Tether alone has frozen more than $7.2 billion in over 10,100 wallets across its chains. Solwise reads these powers straight from each token's mint account.",
      stat: "Freeze",
      caption: "a power the largest issuers keep",
      figure: { kind: "freeze" },
      source: { label: "Tether, 14 Dec 2026", href: "https://tether.io/news/tether-froze-more-than-3-7-billion-in-illicit-assets-in-2026-from-north-koreas-binance-hack-to-irans-sanctioned-wallets/" },
    },
    {
      icon: "ArrowsExchangeBulk",
      title: "Pool fees leave out the loss",
      text: `On Ethereum, half of Uniswap v3 liquidity providers ended behind simply holding. The same maths applies on Solana: if SOL falls ${POOL_FALL * 100}%, a SOL / USDC position with a ±${POOL_RANGE * 100}% range ends ${poolLoss} behind holding the two tokens, before fees, and stops earning fees.`,
      stat: poolLoss,
      caption: `behind holding after a ${POOL_FALL * 100}% fall`,
      figure: { kind: "pool", poolShare: 1 + impermanentLoss(1 - POOL_FALL, POOL_RANGE) },
      source: { label: "Loesch et al., 2021", href: "https://arxiv.org/abs/2111.09192" },
    },
  ] satisfies { icon: IconName; title: string; text: string; stat: string; caption: string; figure: ProblemFigure; source: ProblemSource }[],
};

/** What each problem card draws beside its figure; numbers are the card's own. */
export type ProblemFigure =
  /** `total` and `rewards` are yearly percentages and may have one decimal; the drawing rounds them to whole cells. */
  | { kind: "rewards"; total: number; rewards: number }
  | { kind: "lent"; percent: number }
  | { kind: "freeze" }
  /** `poolShare` is the pool position's value as a share of simply holding, such as 0.825. */
  | { kind: "pool"; poolShare: number };

export type Feature = { id: string; name: string; icon: IconName; href: string; line: string; text: string };

export const FEATURES: Feature[] = [
  {
    id: "yield",
    name: "Yield finder",
    icon: "MoneybagBulk",
    href: "/earn",
    line: "The main ways to earn on Solana, in one list.",
    text: "Lending on Kamino, Jupiter Lend, Save and Project 0, liquid staking, vaults, DEX pools and fixed yield for your dollars, SOL or BTC, ranked by yield, with safety, exit, fees and size on the same row.",
  },
  { id: "weigh", name: "Weigh up", icon: "ScaleBulk", href: "/earn/weigh", line: "Two options, point by point.", text: "A small balance beam tips toward the option each point favours. Solwise never adds them up into a winner." },
  { id: "grow", name: "Grow", icon: "PlantBulk", href: "/earn/grow", line: "What really happened to the money.", text: "What an amount in a staking token or yield-bearing dollar did over every real 1, 3, 6 or 12-month stretch of the price history Solwise reads." },
  {
    id: "lp",
    name: "LP planner",
    icon: "ArrowsExchangeBulk",
    href: "/lp",
    line: "Fees against impermanent loss.",
    text: `Orca, Raydium and Meteora pools for ${LP_PAIRS.length} common pairs, with fees earned, the loss from price moves and the net result for a deposit made ${HISTORY_CHOICES.slice(0, -1).join(", ")} or ${HISTORY_CHOICES.at(-1)} days ago.`,
  },
  {
    id: "funding",
    name: "Funding & basis",
    icon: "CirclePercentageBulk",
    href: "/funding",
    line: "What traders pay to bet.",
    text: `Perp funding for ${FUNDING_COINS.length} coins, set to one ${FUNDING_PERIOD_HOURS}-hour period on every venue whose payment interval Solwise can confirm, with basis against spot and open interest.`,
  },
  { id: "stable", name: "Stablecoins", icon: "CurrencyDollarBulk", href: "/stablecoins", line: "Who can freeze your dollars.", text: `The ${STABLECOIN_COUNT} largest stablecoins with their supply on Solana, and whether each issuer can freeze, take back, pause or mint.` },
  { id: "mood", name: "Market mood", icon: "ChartLineBulk", href: "/mood", line: "How the market feels today.", text: "Fear & Greed, trending coins, Solana gainers and losers, the hottest pools, and what moved since your last visit." },
  { id: "token", name: "Token check", icon: "ShieldBulk", href: "/token", line: "Paste a mint, get the facts.", text: "Can it be frozen? Can more be made? How much do the top 10 holders own? A safety score with its breakdown, for any Solana token CoinGecko tracks." },
  { id: "wallet", name: "Holdings", icon: "WalletBulk", href: "/wallet", line: "What a wallet could really sell for.", text: "Exit value per token, the money that earns nothing, and profit and loss per token traded on Solana." },
  { id: "loans", name: "Loans", icon: "BuildingBankBulk", href: "/wallet?section=loans", line: "How far before liquidation.", text: `Kamino and Jupiter Lend loans with their health, how far collateral can fall, and the repayment that brings health back to ${COMFORTABLE_HEALTH}.` },
];

export const SOLUTION = {
  title: "Many sources in. The risk out, next to the rate.",
  text: "Solwise reads the CoinGecko API, including GeckoTerminal's on-chain pools, holders and wallet balances, plus the lending platforms' own rates and the Solana chain itself. It scores what it finds and explains it in plain words, in one place.",
  note: "Hover or tap a source to see where its data goes. Exponent, Jupiter Perps and Hylo feed their own options in the yield finder.",
};

/** Each source, the features it feeds by feature id, and the CoinGecko id whose coin image is its logo. CoinGecko's own
logo is a local file; Project 0 has no coin on CoinGecko, so it shows its initials. */
export type Source = { name: string; what: string; logo: "coingecko" | { coinId: string } | { initials: string }; feeds: string[] };

export const SOURCES: Source[] = [
  { name: "CoinGecko API", what: "prices, pools, perps, wallets", logo: "coingecko", feeds: ["yield", "lp", "funding", "stable", "mood", "token", "wallet", "loans"] },
  { name: "Kamino", what: "lending, vaults, loans", logo: { coinId: "kamino" }, feeds: ["yield", "wallet", "loans"] },
  { name: "Jupiter Lend", what: "lending and loans", logo: { coinId: "jupiter-exchange-solana" }, feeds: ["yield", "wallet", "loans"] },
  { name: "Save", what: "lending rates", logo: { coinId: "save" }, feeds: ["yield"] },
  { name: "Project 0", what: "lending rates", logo: { initials: "P0" }, feeds: ["yield"] },
  { name: "Solana chain", what: "token powers, pool fees", logo: { coinId: "solana" }, feeds: ["yield", "lp", "stable", "token", "wallet"] },
];

export const FLOW_OUTPUTS = ["yield", "lp", "funding", "stable", "mood", "token", "wallet", "loans"];

const [SAFE_LEVEL, BALANCED_LEVEL, ALL_LEVEL] = RISK_LEVELS;

/** A rule as it reads mid-sentence: only its first letter lower-cased, so amounts such as "$10M" keep their case. */
const midSentence = (rule: string) => rule.charAt(0).toLowerCase() + rule.slice(1);

export const STEPS = [
  { title: "Say what you hold", text: "Dollars, SOL, BTC or a mix. Solwise shows only the options that keep that exposure." },
  { title: "Pick a risk level", text: `Safe needs this: ${midSentence(SAFE_LEVEL.rule)}. Balanced and Everything show more.` },
  { title: "Compare on the same terms", text: "Yield, safety, exit, fees and size sit on one row, highest yield first." },
  { title: "Open the option", text: "Its safety breakdown, fees and 90-day price are one click away, with its platform's markets where it has them." },
];

export const LEVELS = RISK_LEVELS.map((level) => ({ label: level.label, rule: level.rule }));

export const SAFETY = {
  title: "What the safety score looks at",
  lead: "Options get a score from 0 to 100% for the token you end up holding. The score is Solwise's own, worked out from CoinGecko and Solana data, and every part of it is shown.",
  /** The five parts of `scoreSafety` in src/lib/safety.ts, in plain words, with their weights. */
  factors: [
    { label: "How steady its price was", weight: SAFETY_WEIGHTS.stability },
    { label: "How easy it is to sell", weight: SAFETY_WEIGHTS.exit },
    { label: "How big and how old it is", weight: SAFETY_WEIGHTS.size },
    { label: "How many people hold it", weight: SAFETY_WEIGHTS.holders },
    { label: "Whether its issuer can freeze, pause or take tokens", weight: SAFETY_WEIGHTS.controls },
  ],
  note: "The score is Solwise's own, not a CoinGecko field. It does not cover bugs or hacks in a platform itself.",
};

export const LEARN = {
  title: "New to DeFi? Sol the owl explains it.",
  text: `${TOPICS.length} topics and ${LESSON_COUNT} short lessons, about ${typicalMinutes} minutes each: a comic strip, a hands-on playground, a quick quiz and a practice problem with hints.`,
  topics: TOPICS.map((topic) => ({ id: topic.id, title: topic.title, blurb: topic.blurb, lessons: topic.lessons.length, minutes: minutesOf(topic) })),
  /** What Sol says in turn: the opening of the first lesson's comic, which makes sense without the worked example after it. */
  lines: TOPICS[0].lessons[0].panels.slice(0, LANDING_LINES).map((panel) => panel.say),
  first: `On your first visit, choose "I'm learning" or "I know DeFi". Learners get learning mode, where words like yield or funding explain themselves.`,
};

export const FAQ = [
  {
    q: "Who is Solwise for?",
    a: "Anyone with money on Solana: holders deciding where to earn on dollars, SOL or BTC, liquidity providers sizing a pool position, traders watching funding, borrowers checking how close a loan is to liquidation, and people new to DeFi who want each idea explained before they risk anything.",
  },
  {
    q: "Is it free? Do I need an account?",
    a: "It is free, and there is no sign-up. Open any page and the data is there; to check a wallet or a token, paste its address.",
  },
  {
    q: "Does Solwise hold or move my money?",
    a: "No. It only reads public data and never asks you to connect a wallet or sign anything, so there is nothing to approve and nothing a bad signature could drain. Chainalysis estimates that scams and fraud took $17 billion from crypto users in 2025.",
  },
  {
    q: `What do ${SAFE_LEVEL.label}, ${BALANCED_LEVEL.label} and ${ALL_LEVEL.label} mean?`,
    a: `They are the yield finder's risk levels. ${SAFE_LEVEL.label} shows only options with ${midSentence(SAFE_LEVEL.rule)}. ${BALANCED_LEVEL.label} lowers the bar to ${midSentence(BALANCED_LEVEL.rule)}. ${ALL_LEVEL.label} shows ${midSentence(ALL_LEVEL.rule)}.`,
  },
  {
    q: 'What does "exit" mean?',
    a: "How much of your money you could get out. For lending, it is the cash not lent out right now; for a token you would hold, how much its busiest pools could pay for it; for a vault, it depends on the markets it lends to.",
  },
  {
    q: "How fresh is the data?",
    a: "Prices, loans and funding refresh within about 20 seconds, wallet balances within a minute, rates and market lists within about 5 minutes, pools, holders and token charts within 15 minutes, and daily price history and slow-changing facts such as issuer powers within 6 hours. Each data page lists its sources beside its title.",
  },
  {
    q: "What does the CoinGecko API do here?",
    a: "It is the main data source: prices and market data, GeckoTerminal's on-chain pools and their daily history, token details with GeckoTerminal's score, top holders, wallet balances and profit and loss, perp funding and open interest, trending coins and news.",
  },
  {
    q: "How does it use Solana?",
    a: "Its yields, pools, tokens, wallets and loans are all on Solana, and Solwise also reads the chain itself: mint accounts for freeze, mint, pause and take-back powers, pool accounts for swap fees, stake pools for staking fees, and the Jupiter Perps and Hylo accounts. Paste any Solana address into Holdings to see what it holds and what that could sell for, or into Loans to see its Kamino and Jupiter Lend loans.",
  },
  {
    q: "Is the safety score a promise?",
    a: "No. It is Solwise's own score, not a CoinGecko field. It looks at the token you end up holding: its price, how easy it is to sell, its size, age and holders, and its issuer's powers. It does not cover bugs or hacks in a platform itself.",
  },
  {
    q: "Is this financial advice?",
    a: "No. Solwise shows data, its own scores and its own estimates from past data, so you can see the risk before you decide. The decision, and the money, stay yours.",
  },
  { q: "I'm new to DeFi. Where do I start?", a: `Choose "I'm learning" on your first visit. Learning mode turns on, so words like yield or funding explain themselves, and the Learn hub has ${LESSON_COUNT} short lessons with Sol the owl.` },
];

export const CTA = { title: "See the risk before you chase the rate.", text: "Nothing to connect. Nothing to sign. Just the facts next to the rate." };

export const FOOT_TAGLINE = "One dashboard for Solana DeFi: yields, pools, funding, tokens and wallets, each with its risk in plain words.";
