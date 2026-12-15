import type { Topic } from "../types";

export const POOLS: Topic = {
  id: "pools",
  title: "Pools and trading fees",
  blurb: "Put two tokens in a pool, earn from every swap, and learn what price moves cost you.",
  lessons: [
    {
      id: "pools",
      title: "What a liquidity pool is",
      minutes: 4,
      summary: "A pool holds two tokens that traders swap between, and the people who fill it share the fees.",
      panels: [
        {
          say: "When people swap SOL for USDC, they usually trade with a pool, not a person.",
          picture: { kind: "pair", left: { icon: "MoneybagBulk", label: "SOL" }, link: "swap", right: { icon: "CurrencyDollarBulk", label: "USDC" } },
        },
        {
          say: "A pool is a pot that holds two tokens. Anyone can add to it.",
          picture: {
            kind: "bars",
            items: [
              { label: "SOL", share: 1, value: "$500K", tone: "brand" },
              { label: "USDC", share: 1, value: "$500K" },
            ],
          },
        },
        {
          say: "You add both tokens, the same dollar value of each.",
          picture: { kind: "pair", left: { icon: "MoneybagBulk", label: "$5,000 SOL" }, link: "and", right: { icon: "CurrencyDollarBulk", label: "$5,000 USDC" } },
        },
        { say: "Now you're a liquidity provider, or LP. You own a slice of the pool and earn that slice of the fees paid to LPs.", picture: { kind: "slice", main: "The pool", cut: "Your share" } },
        { say: "Solwise skips pools under $50k and matches tokens by address, never by name.", picture: { kind: "symbol", icon: "ShieldBulk", label: "No copycat pools", tone: "good" } },
      ],
      playground: { kind: "poolShare", focus: "share" },
      quiz: [
        {
          question: "What do you add to a SOL / USDC pool?",
          options: ["Only SOL", "SOL and USDC, the same value of each", "Only dollars"],
          answer: 1,
          why: "A pool needs both tokens, so you add the same value of each.",
        },
        {
          question: "Your deposit is 1% of the pool. What share of the LP fees do you earn?",
          options: ["1%", "10%", "All of them"],
          answer: 0,
          why: "Your share of the fees matches your share of the pool.",
        },
      ],
      practice: {
        question: "You add $10,000, and the pool now holds $2M in total. What percent of the pool is yours?",
        answer: { kind: "number", value: 0.5, unit: "%" },
        hints: ["Your share is your deposit divided by the whole pool.", "$10,000 ÷ $2,000,000 = 0.005.", "0.005 as a percent is 0.5%."],
        solution: "$10,000 ÷ $2M = 0.5% of the pool.",
        nearMiss: [{ value: 5, message: "Check the zeros: $2M is 2,000,000, so the share is 0.005, or 0.5%." }],
      },
      section: { label: "LP planner", href: "/lp" },
      terms: ["reserve", "swapFee"],
    },
    {
      id: "fees",
      title: "Where pool earnings come from",
      minutes: 4,
      summary: "Every swap pays the pool a small fee, and LPs share most of it; busier pools pay more.",
      panels: [
        { say: "Every swap in a pool pays a small fee, like a toll on a bridge.", picture: { kind: "symbol", icon: "ReceiptDollarBulk", label: "Swap fee", tone: "brand" } },
        {
          say: "A 0.25% fee on a $1,000 swap is $2.50.",
          picture: { kind: "pair", left: { icon: "ArrowsExchangeBulk", label: "$1,000 swap" }, link: "pays", right: { icon: "ReceiptDollarBulk", label: "$2.50 fee", tone: "brand" } },
        },
        { say: "Most of the fee goes to the people in the pool. The platform may keep the rest.", picture: { kind: "slice", main: "To LPs", cut: "Platform" } },
        {
          say: "Busy pools collect more. A pool with a lower fee but lots of trading can pay more.",
          picture: {
            kind: "bars",
            items: [
              { label: "0.25%, quiet", share: 0.42, value: "$500 a day" },
              { label: "0.04%, busy", share: 1, value: "$1,200 a day", tone: "brand" },
            ],
          },
        },
        { say: "Your part is your share of what goes to LPs. Past fees are a guide, not a promise.", picture: { kind: "symbol", icon: "InfoCircle", label: "A guide, not a promise" } },
      ],
      playground: { kind: "poolShare", focus: "fees" },
      quiz: [
        { question: "A pool charges 0.25%. What's the fee on a $2,000 swap?", options: ["$5", "$0.50", "$25"], answer: 0, why: "0.25% of $2,000 is $5." },
        {
          question: "Which pool can pay you more?",
          options: ["A low-fee pool nobody uses", "A low-fee pool with lots of trading", "They always pay the same"],
          answer: 1,
          why: "Earnings come from fees on trades, so a busy pool can pay more even with a lower fee.",
        },
      ],
      practice: {
        question: "A pool trades $1M in a day with a 0.3% fee, all paid to LPs. You own 2% of it. What do you earn that day?",
        answer: { kind: "number", value: 60, unit: "$" },
        hints: ["First find the pool's fees: 0.3% of $1M.", "0.3% of $1,000,000 is $3,000.", "Your 2% of $3,000 is $3,000 × 2 ÷ 100."],
        solution: "$1M × 0.3% = $3,000 in fees. Your 2% of that is $60.",
        nearMiss: [{ value: 3000, message: "$3,000 is the whole pool's fees. Your part is 2% of it." }],
      },
      section: { label: "LP planner", href: "/lp" },
      terms: ["swapFee", "toLps", "reserve"],
    },
    {
      id: "impermanent-loss",
      title: "Impermanent loss",
      minutes: 5,
      summary: "If a pool's two tokens move apart in price, you end up with less than if you had just held them.",
      panels: [
        {
          say: "A pool keeps its two tokens balanced, like a seesaw.",
          picture: { kind: "pair", left: { icon: "MoneybagBulk", label: "SOL" }, link: "balance", right: { icon: "CurrencyDollarBulk", label: "USDC" } },
        },
        { say: "When SOL's price goes up, traders buy SOL from the pool.", picture: { kind: "symbol", icon: "TrendingUpBulk", label: "SOL goes up", tone: "good" } },
        {
          say: "So you end up with less SOL and more USDC than you put in.",
          picture: {
            kind: "bars",
            items: [
              { label: "SOL", share: 0.7, value: "less", tone: "warn" },
              { label: "USDC", share: 1, value: "more" },
            ],
          },
        },
        {
          say: "Compared with just holding, you have a bit less. That gap is impermanent loss.",
          picture: { kind: "coins", from: "$15,000 held", to: "$14,142 pool", note: "SOL doubles", loss: true },
        },
        { say: "If prices come back, the gap shrinks. Fees have to beat it.", picture: { kind: "symbol", icon: "ReceiptDollarBulk", label: "Fees must win", tone: "brand" } },
      ],
      playground: { kind: "priceMove", withFees: false },
      quiz: [
        {
          question: "SOL doubles against USDC. Compared with holding, the pool has:",
          options: ["About 5.7% less", "Exactly the same", "Twice as much"],
          answer: 0,
          why: "A price that doubles, or halves, leaves the pool about 5.7% behind holding.",
        },
        {
          question: "Two dollar stablecoins share a pool. How much impermanent loss?",
          options: ["Little or none", "A lot"],
          answer: 0,
          why: "Their prices move together, so the gap stays tiny.",
        },
      ],
      practice: {
        question: "You put $5,000 of SOL and $5,000 of USDC in a pool. SOL doubles. What would just holding be worth?",
        answer: { kind: "number", value: 15000, unit: "$" },
        hints: ["Holding means you still have both tokens, untouched.", "Your SOL doubles: $5,000 becomes $10,000.", "Add the USDC, which stays at $5,000."],
        solution: "$10,000 of SOL plus $5,000 of USDC is $15,000. The pool would hold about $14,142.",
        nearMiss: [
          { value: 20000, message: "Only the SOL doubled. The USDC stays at $5,000." },
          { value: 14142, message: "That's the pool. The question asks what holding is worth." },
        ],
      },
      section: { label: "LP planner", href: "/lp" },
      terms: ["impermanentLoss", "net"],
    },
    {
      id: "ranges",
      title: "Concentrated ranges",
      minutes: 4,
      summary: "Some pools let you pick a price range; you earn more inside it and nothing outside it.",
      panels: [
        { say: "Some pools let you pick a price range, like a fence around the price.", picture: { kind: "range", inside: true, caption: "Range $50 to $70" } },
        { say: "Inside the fence, your money does more trading and earns more fees.", picture: { kind: "symbol", icon: "TrendingUpBulk", label: "More fees inside", tone: "good" } },
        { say: "When the price jumps outside, you earn nothing at all.", picture: { kind: "range", inside: false, caption: "Outside: no fees" } },
        {
          say: "If SOL falls below your range, you hold only SOL. If it rises above, you hold only USDC.",
          picture: {
            kind: "bars",
            items: [
              { label: "SOL", share: 1, value: "all of it", tone: "warn" },
              { label: "USDC", share: 0.04, value: "none" },
            ],
          },
        },
        {
          say: "A narrow fence earns more, but the price leaves it sooner and a move costs you more.",
          picture: {
            kind: "bars",
            items: [
              { label: "Narrow", share: 1, value: "more fees", tone: "brand" },
              { label: "Wide", share: 0.5, value: "steadier" },
            ],
          },
        },
      ],
      playground: { kind: "range" },
      quiz: [
        {
          question: "SOL leaves your range. What do you earn?",
          options: ["Nothing until it comes back", "Double fees", "The same as before"],
          answer: 0,
          why: "A concentrated pool earns only while the price is inside your range.",
        },
        {
          question: "Which range earns more while the price stays inside?",
          options: ["A narrow one", "A wide one"],
          answer: 0,
          why: "A narrow range puts your money to work harder, but the price leaves it sooner.",
        },
      ],
      practice: {
        question: "Your range is $50 to $70. SOL drops to $45. What do you hold now?",
        answer: { kind: "choice", options: ["Only SOL", "Only USDC", "Half of each"], answer: 0 },
        hints: ["When SOL's price falls, traders sell SOL into the pool.", "Below your range, all your USDC has been swapped for SOL.", "So you hold the token that fell."],
        solution: "Below the range your position is all SOL, the token that did worse, and it earns no fees until SOL comes back.",
      },
      section: { label: "LP planner", href: "/lp" },
      terms: ["inRange", "impermanentLoss"],
    },
    {
      id: "planner",
      title: "Reading the LP planner",
      minutes: 4,
      summary: "The Net column is fees earned minus impermanent loss over the period you pick; positive means the pool beat holding.",
      panels: [
        { say: "The LP planner asks one question: would this pool have beaten just holding?", picture: { kind: "symbol", icon: "ArrowsExchangeBulk", label: "Pool or hold?" } },
        { say: "First it adds up the fees your deposit would have earned, here over 30 days.", picture: { kind: "coins", from: "$10,000", to: "+$130 fees", note: "30 days" } },
        {
          say: "Then it takes away the loss from prices moving apart.",
          picture: {
            kind: "bars",
            items: [
              { label: "Fees earned", share: 1, value: "+$130", tone: "good" },
              { label: "Impermanent loss", share: 0.2, value: "−$25", tone: "bad" },
            ],
          },
        },
        { say: "What's left is Net. Positive means the pool beat holding.", picture: { kind: "symbol", icon: "Check", label: "Net +$105", tone: "good" } },
        { say: "It looks back 30, 90 or 180 days, whichever you pick. The future can be different.", picture: { kind: "symbol", icon: "Clock", label: "Past, not future" } },
      ],
      playground: { kind: "priceMove", withFees: true },
      quiz: [
        {
          question: "Fees earned are +$90 and impermanent loss is −$120. What is Net?",
          options: ["−$30", "+$210", "+$30"],
          answer: 0,
          why: "$90 − $120 = −$30, so holding would have been better.",
        },
        {
          question: "In range shows 5 of 30 days. What does that mean?",
          options: ["Your position earned fees on only 5 days", "It earned every day"],
          answer: 0,
          why: "A concentrated pool earns only on days the price ends inside your range.",
        },
      ],
      practice: {
        question: "Fees earned are $210 and impermanent loss is $45. What is Net?",
        answer: { kind: "number", value: 165, unit: "$" },
        hints: ["Net is fees earned minus impermanent loss.", "Start with the $210 of fees.", "Take away the $45 loss."],
        solution: "$210 − $45 = $165, so the pool beat holding.",
        nearMiss: [{ value: 255, message: "Impermanent loss is taken away, not added." }],
      },
      section: { label: "LP planner", href: "/lp" },
      terms: ["feesEarned", "impermanentLoss", "net"],
    },
  ],
};
