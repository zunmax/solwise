import { RISK_LEVELS } from "@/lib/yieldFinder";
import type { Topic } from "../types";

const [SAFE, BALANCED] = RISK_LEVELS;

export const EARN: Topic = {
  id: "earn",
  title: "Earn on your tokens",
  blurb: "Lend, stake or deposit, and learn what a yearly rate really pays and how safe it is.",
  lessons: [
    {
      id: "yield",
      title: "What a yield is",
      minutes: 4,
      summary: "A yield is what your money earns in a year, written as a percent of what you put in.",
      panels: [
        {
          say: "When you lend money, someone else gets to use it for a while.",
          picture: { kind: "pair", left: { icon: "WalletBulk", label: "You" }, link: "lend $1,000", right: { icon: "BuildingBankBulk", label: "Borrower" } },
        },
        {
          say: "It's like lending your bike. Your friend pays you a little rent to use it.",
          picture: { kind: "pair", left: { icon: "BuildingBankBulk", label: "Borrower" }, link: "pays extra", right: { icon: "WalletBulk", label: "You", tone: "good" } },
        },
        { say: "That extra money, counted over one whole year, is called the yield.", picture: { kind: "coins", from: "$1,000", to: "$1,040", note: "1 year" } },
        { say: "It's written as a percent. 4% means $4 extra for every $100.", picture: { kind: "grid", count: 4, caption: "4 of every $100" } },
        {
          say: "When lots of people want to borrow, the rate goes up. When few do, it goes down. Some rates add rewards on top, which can stop at any time.",
          picture: {
            kind: "bars",
            items: [
              { label: "Few borrow", share: 0.3, value: "2%" },
              { label: "Many borrow", share: 1, value: "7%", tone: "brand" },
            ],
          },
        },
        {
          say: "Yearly fees and the platform's cut are already taken out of the rate. Fees to put money in or take it out are not, so check the Fees column.",
          picture: { kind: "slice", main: "Your yield", cut: "Platform's cut" },
        },
      ],
      playground: { kind: "jar", action: "lend", coinValue: 100, unit: "$", rate: 4, coins: 10 },
      quiz: [
        {
          question: "You lend $1,000 at 4% a year. About how much do you have after a year?",
          options: ["$1,004", "$1,040", "$1,400"],
          answer: 1,
          why: "4% of $1,000 is $40, so you end with about $1,040.",
        },
        {
          question: "A rate says 9% a year: 4% from borrowers and 5% from rewards. What can happen?",
          options: ["The rewards stop, so you earn less", "It pays 9% forever", "Rewards make it risk-free"],
          answer: 0,
          why: "Rewards are extras the platform adds. They can end at any time, and their price can fall.",
        },
      ],
      practice: {
        question: "Sam lends $500 at 6% a year. How much does Sam have after a year?",
        answer: { kind: "number", value: 530, unit: "$" },
        hints: ["6% means $6 extra for every $100.", "$500 is 5 lots of $100, so the extra is 5 × $6.", "5 × $6 = $30 extra. Now add it to the $500."],
        solution: "$500 × 6% = $30 extra, so Sam has $530.",
        nearMiss: [
          { value: 30, message: "$30 is the extra. Add it to the $500 Sam lent." },
          { value: 506, message: "6% of $500 is more than $6. Every $100 earns $6." },
        ],
      },
      section: { label: "Yield finder", href: "/earn" },
      terms: ["yield", "fees"],
    },
    {
      id: "safety",
      title: "The safety score",
      minutes: 4,
      summary: "Solwise scores the token you end up holding, out of 100%, so a high rate never hides a weak token.",
      panels: [
        { say: "A big rate means little if the token you hold can break.", picture: { kind: "symbol", icon: "AlertTriangleBulk", label: "High rate, weak token?", tone: "warn" } },
        { say: "So Solwise gives most options a safety score, from 0 to 100%.", picture: { kind: "symbol", icon: "ShieldBulk", label: "Safety score", tone: "good" } },
        {
          say: "It's like a report card with five subjects. Some count more than others.",
          picture: {
            kind: "bars",
            items: [
              { label: "Steady price", share: 1, value: "30" },
              { label: "Easy to sell", share: 0.83, value: "25" },
              { label: "Size, age", share: 0.67, value: "20" },
              { label: "Holders", share: 0.5, value: "15" },
              { label: "Controls", share: 0.33, value: "10" },
            ],
          },
        },
        {
          say: "A steady token that is easy to sell and widely held scores high. A shaky one scores low.",
          picture: {
            kind: "bars",
            items: [
              { label: "Steady token", share: 0.9, value: "90%", tone: "good" },
              { label: "Shaky token", share: 0.35, value: "35%", tone: "bad" },
            ],
          },
        },
        { say: "If a token falls more than 5% below its expected price, its score stops at 20%.", picture: { kind: "symbol", icon: "LockBulk", label: "Capped at 20%", tone: "bad" } },
        { say: "The score rates the token, not the app's code. It can't see bugs or hacks.", picture: { kind: "symbol", icon: "InfoCircle", label: "Not about bugs" } },
      ],
      playground: { kind: "safety" },
      quiz: [
        {
          question: "What does the safety score rate?",
          options: ["The token you end up holding", "The app's code", "Your wallet"],
          answer: 0,
          why: "It scores the token you end up holding, so it can't see bugs or hacks in the app.",
        },
        {
          question: "Which part counts the most?",
          options: ["Holders", "Steady price", "Controls"],
          answer: 1,
          why: "Price stability is worth 30 of the 100 points, the most of any part.",
        },
      ],
      practice: {
        question: "A made-up token scores 100 on steady price, worth 30 points, and 0 on the other four parts. What is its score?",
        answer: { kind: "number", value: 30, unit: "%" },
        hints: [
          "Each part's score is multiplied by its points.",
          "100 × 30 = 3,000. The other parts add nothing.",
          "Divide by all the points together, which is 100.",
        ],
        solution: "100 × 30 ÷ 100 = 30%. One strong part can't carry a weak token.",
        nearMiss: [{ value: 100, message: "Only one of the five parts scored. The others pull it down." }],
      },
      section: { label: "Yield finder", href: "/earn" },
      terms: ["safety", "marketCap"],
    },
    {
      id: "risk-levels",
      title: "Safe, Balanced and Everything",
      minutes: 4,
      summary: "Three risk levels decide which options the Yield finder shows; pick the one that matches the risk you accept.",
      panels: [
        {
          say: "The Yield finder has three risk levels. Each one lets in more options.",
          picture: {
            kind: "bars",
            items: [
              { label: "Safe", share: 0.35, value: "fewest", tone: "good" },
              { label: "Balanced", share: 0.65, value: "more", tone: "brand" },
              { label: "Everything", share: 1, value: "all", tone: "warn" },
            ],
          },
        },
        {
          say: `Safe is the strictest. Its rule: ${SAFE.rule}. It also leaves out curated vaults, fixed-yield tokens and isolated markets, because the score can't see their main risk.`,
          picture: { kind: "symbol", icon: "ShieldBulk", label: "Safe", tone: "good" },
        },
        {
          say: "Free to exit means less than 95% is lent out, at least $1M can leave now, and no one is waiting in line.",
          picture: { kind: "symbol", icon: "ArrowsExchangeBulk", label: "Free to exit", tone: "good" },
        },
        { say: `Balanced lets in a bit more. Its rule: ${BALANCED.rule}. Unscored means Solwise had too little data to score it.`, picture: { kind: "symbol", icon: "CirclePercentageBulk", label: "Balanced", tone: "brand" } },
        { say: "Everything shows all options, even ones with warnings. Read before you pick.", picture: { kind: "symbol", icon: "AlertTriangleBulk", label: "Everything", tone: "warn" } },
      ],
      playground: { kind: "riskLevel" },
      quiz: [
        {
          question: "You want the fewest risks. Which risk level fits?",
          options: ["Everything", "Safe", "Balanced"],
          answer: 1,
          why: "Safe shows only options that pass Solwise's strictest rule. It still can't rule out bugs or hacks.",
        },
        {
          question: "A lending market is 98% lent out. Can it count as Safe?",
          options: ["Yes", "No, your money may not be free to leave"],
          answer: 1,
          why: "At 95% or more lent out, withdrawals may have to wait, so it never counts as Safe.",
        },
      ],
      practice: {
        question: "An option scores 80% and holds $4M. Which is the strictest risk level that still shows it?",
        answer: { kind: "choice", options: ["Safe", "Balanced", "Everything"], answer: 1 },
        hints: [
          "Safe needs a score of 75% or more and $10M or more in it.",
          "This option has 80%, but only $4M in it.",
          "Balanced needs 55% or more and at least $1M. Does it pass?",
        ],
        solution: "It fails Safe because $4M is under $10M, but it passes Balanced: 80% and more than $1M.",
      },
      section: { label: "Yield finder", href: "/earn" },
      terms: ["safety", "size", "exit"],
    },
    {
      id: "staking",
      title: "Liquid staking",
      minutes: 4,
      summary: "Stake SOL to help run Solana and earn more SOL, while keeping a token you can swap back.",
      panels: [
        {
          say: "Solana is run by computers called validators. Staking means locking SOL to help them.",
          picture: { kind: "pair", left: { icon: "WalletBulk", label: "Your SOL" }, link: "stake", right: { icon: "ShieldBulk", label: "Validator" } },
        },
        { say: "For helping, Solana pays you a little more SOL.", picture: { kind: "coins", from: "10 SOL", to: "10.7 SOL", note: "1 year at 7%" } },
        {
          say: "Liquid staking hands you a token, like JitoSOL, that you can swap back for SOL any time, at about its value.",
          picture: { kind: "pair", left: { icon: "MoneybagBulk", label: "SOL" }, link: "swap", right: { icon: "ShieldBulk", label: "JitoSOL", tone: "good" } },
        },
        {
          say: "That token is worth a little more SOL every few days.",
          picture: {
            kind: "bars",
            items: [
              { label: "Today", share: 0.93, value: "10.0 SOL" },
              { label: "In a year", share: 1, value: "10.7 SOL", tone: "brand" },
            ],
          },
        },
        { say: "But you still hold SOL. If SOL's price falls, your dollars fall too.", picture: { kind: "coins", from: "$1,000", to: "$800", note: "SOL falls 20%", loss: true } },
      ],
      playground: { kind: "jar", action: "stake", coinValue: 1, unit: "SOL", rate: 7, coins: 10 },
      quiz: [
        { question: "What do you earn from staking SOL?", options: ["More SOL", "Dollars", "Nothing"], answer: 0, why: "Solana pays stakers in SOL." },
        {
          question: "SOL's price falls 30%. What happens to your staked SOL in dollars?",
          options: ["It falls too", "It stays the same", "It doubles"],
          answer: 0,
          why: "You still hold SOL, so its dollar value moves with SOL's price.",
        },
      ],
      practice: {
        question: "You stake 20 SOL at 7% a year. How much SOL do you have after a year?",
        answer: { kind: "number", value: 21.4, unit: "SOL" },
        hints: ["7% means 7 extra SOL for every 100 SOL.", "For 20 SOL, the extra is 20 × 7 ÷ 100.", "That's 1.4 SOL extra. Add it to your 20 SOL."],
        solution: "20 × 7% = 1.4 SOL extra, so you have 21.4 SOL.",
        nearMiss: [{ value: 1.4, message: "1.4 SOL is the extra. Add it to the 20 SOL you staked." }],
      },
      section: { label: "Yield finder, SOL", href: "/earn?exposure=sol" },
      terms: ["yield", "safety"],
    },
    {
      id: "exit",
      title: "Getting your money out",
      minutes: 4,
      summary: "Exit shows how much can leave an option at once; a high yield is no use if you can't get out.",
      panels: [
        {
          say: "A lending market is like a big shared jar of money.",
          picture: { kind: "pair", left: { icon: "WalletBulk", label: "You" }, link: "deposit", right: { icon: "BuildingBankBulk", label: "Shared jar" } },
        },
        {
          say: "Borrowers take money out of the jar. You can only take back what's left.",
          picture: {
            kind: "bars",
            items: [
              { label: "Lent out", share: 1, value: "$48M", tone: "warn" },
              { label: "Free to leave", share: 0.04, value: "$2M", tone: "good" },
            ],
          },
        },
        { say: "When almost all of it is borrowed, you wait for borrowers to pay back.", picture: { kind: "symbol", icon: "Clock", label: "Wait in line", tone: "warn" } },
        { say: "Solwise shows how much can leave at once in the Exit column.", picture: { kind: "symbol", icon: "ArrowsExchangeBulk", label: "Exit", tone: "brand" } },
        { say: "A market 95% or more lent out gets a Tight badge.", picture: { kind: "symbol", icon: "AlertTriangleBulk", label: "Tight", tone: "warn" } },
      ],
      playground: { kind: "lendingPool" },
      quiz: [
        {
          question: "A market holds $50M and $48M is lent out. How much can leave right now?",
          options: ["$50M", "$2M", "$48M"],
          answer: 1,
          why: "Only money that isn't lent out can leave: $50M − $48M = $2M.",
        },
        {
          question: "What does a Tight badge mean?",
          options: ["The market is nearly fully lent out", "The rate is fixed", "It has no fees"],
          answer: 0,
          why: "Tight means 95% or more is lent out, or people are already waiting to withdraw.",
        },
      ],
      practice: {
        question: "A market holds $80M and 90% of it is lent out. How much is free to withdraw?",
        answer: { kind: "number", value: 8, unit: "$M" },
        hints: ["90% lent out means 10% is still free.", "10% of $80M is $80M ÷ 10.", "$80M ÷ 10 = $8M."],
        solution: "10% of $80M is free, so $8M can leave right now.",
        nearMiss: [{ value: 72, message: "$72M is the part lent out. The free part is what's left." }],
      },
      section: { label: "Yield finder", href: "/earn" },
      terms: ["exit", "utilization", "size"],
    },
  ],
};
