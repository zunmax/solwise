import type { Topic } from "../types";

export const MARKET: Topic = {
  id: "market",
  title: "Market mood",
  blurb: "Read how the whole market feels today, and why popular is not the same as safe.",
  lessons: [
    {
      id: "market-cap",
      title: "Market cap and Bitcoin's share",
      minutes: 4,
      summary: "Market cap is price times the coins in circulation; Bitcoin's share shows where the money is sitting.",
      panels: [
        { say: "Market cap is a coin's price times how many of its coins are in circulation.", picture: { kind: "symbol", icon: "ChartLineBulk", label: "Price × coins" } },
        {
          say: "1 million coins at $2 each make a $2M market cap.",
          picture: { kind: "pair", left: { icon: "MoneybagBulk", label: "1M coins" }, link: "× $2", right: { icon: "ChartLineBulk", label: "$2M", tone: "brand" } },
        },
        { say: "Add up every coin's market cap, and you get the size of the whole crypto market.", picture: { kind: "symbol", icon: "LayoutGridBulk", label: "The whole market" } },
        { say: "Bitcoin's share, shown as Dominance on Market mood, is the part of the whole market's value that is Bitcoin.", picture: { kind: "grid", count: 55, caption: "Example: 55% in Bitcoin" } },
        { say: "A rising Bitcoin share often means money is leaving smaller coins.", picture: { kind: "symbol", icon: "TrendingUpBulk", label: "Into Bitcoin" } },
      ],
      playground: { kind: "marketCap" },
      quiz: [
        { question: "A coin has 10 million coins at $0.50 each. What's its market cap?", options: ["$5M", "$50M", "$0.5M"], answer: 0, why: "10,000,000 × $0.50 = $5,000,000." },
        {
          question: "What does a tiny market cap mean?",
          options: ["A little money can move the price a lot", "The coin is always safe"],
          answer: 0,
          why: "A small coin usually has little trading behind it, so a few trades can swing its price.",
        },
      ],
      practice: {
        question: "A coin's market cap is $3M. Its price doubles and the number of coins stays the same. What's its market cap now, in millions?",
        answer: { kind: "number", value: 6, unit: "$M" },
        hints: ["Market cap is price times coins.", "The coins stay the same, and the price doubles.", "So the market cap doubles too: $3M × 2."],
        solution: "$3M × 2 = $6M.",
        nearMiss: [{ value: 3, message: "The price doubled, so the market cap doubles too." }],
      },
      section: { label: "Market mood", href: "/mood" },
      terms: ["marketCap"],
    },
    {
      id: "fear-greed",
      title: "Fear & Greed",
      minutes: 4,
      summary: "Fear & Greed reads the market's mood from 0 to 100; low means people are scared.",
      panels: [
        { say: "Fear & Greed is a mood meter for the whole market, from 0 to 100.", picture: { kind: "meter", zones: "mood", share: 0.5, caption: "0 to 100" } },
        {
          say: "Low numbers mean people are scared and selling. Up to 30 is extreme fear, and 31 to 45 is fear.",
          picture: { kind: "meter", zones: "mood", share: 0.12, caption: "Extreme fear" },
        },
        {
          say: "High numbers mean people are greedy and buying fast. 56 to 70 is greed, and above 70 is extreme greed. In between is neutral.",
          picture: { kind: "meter", zones: "mood", share: 0.85, caption: "Extreme greed" },
        },
        { say: "Each bar on the Market mood chart is one day. The latest is usually yesterday.", picture: { kind: "dots", caption: "One reading per day" } },
        { say: "Mood isn't a forecast. It shows how people feel right now.", picture: { kind: "symbol", icon: "InfoCircle", label: "Not a forecast" } },
      ],
      playground: { kind: "mood" },
      quiz: [
        { question: "The index reads 25. What's the mood?", options: ["Extreme fear", "Greed", "Neutral"], answer: 0, why: "Up to 30 is extreme fear." },
        { question: "The index reads 60. What's the mood?", options: ["Greed", "Fear"], answer: 0, why: "56 to 70 is greed." },
      ],
      practice: {
        question: "The index reads 50. Which band is it in?",
        answer: { kind: "choice", options: ["Fear", "Neutral", "Greed"], answer: 1 },
        hints: ["Up to 30 is extreme fear, and 31 to 45 is fear.", "46 to 55 is neutral.", "Is 50 between 46 and 55?"],
        solution: "50 is between 46 and 55, so the mood is neutral.",
      },
      section: { label: "Market mood", href: "/mood" },
      terms: ["fearGreed"],
    },
    {
      id: "trending",
      title: "Trending, gainers and losers",
      minutes: 4,
      summary: "Trending coins are the ones people look up most; attention is not a sign of safety.",
      panels: [
        { say: "Trending shows the coins people searched for most today.", picture: { kind: "symbol", icon: "FlameBulk", label: "Most searched" } },
        { say: "Lots of searches means attention. It doesn't mean safe.", picture: { kind: "symbol", icon: "AlertTriangleBulk", label: "Popular is not safe", tone: "warn" } },
        {
          say: "Gainers and losers show the Solana coins that moved most in a day.",
          picture: { kind: "pair", left: { icon: "TrendingUpBulk", label: "Gainers", tone: "good" }, link: "and", right: { icon: "TrendingDownBulk", label: "Losers", tone: "bad" } },
        },
        {
          say: "Solwise lists only coins with at least $50k traded, to skip tiny wild ones.",
          picture: {
            kind: "bars",
            items: [
              { label: "$20k traded", share: 0.3, value: "skipped" },
              { label: "$80k traded", share: 1, value: "listed", tone: "good" },
            ],
          },
        },
        { say: "Big jumps often reverse. Before you buy, check how much it trades and how safe it is.", picture: { kind: "symbol", icon: "ShieldBulk", label: "Check first", tone: "good" } },
      ],
      playground: {
        kind: "spot",
        prompt: "Which example coins trade enough to appear in Solwise's gainers list? Tap the ones with at least $50k traded in the last 24 hours.",
        items: [
          { label: "Coin A, up 40%", detail: "$12k traded in 24 hours", pick: false, why: "Under $50k traded, so it's left out." },
          { label: "Coin B, up 4%", detail: "$9.1M traded in 24 hours", pick: true, why: "Well over $50k traded." },
          { label: "Coin C, up 120%", detail: "$3k traded in 24 hours", pick: false, why: "A huge jump on tiny trading is easy to push around." },
          { label: "Coin D, up 6%", detail: "$2.4M traded in 24 hours", pick: true, why: "Plenty of trading, so it counts." },
          { label: "Coin E, up 18%", detail: "$51k traded in 24 hours", pick: true, why: "Just over $50k, so it counts." },
        ],
      },
      quiz: [
        { question: "A coin is trending. Does that make it safe?", options: ["No, it only means attention", "Yes"], answer: 0, why: "Trending counts searches, not safety." },
        {
          question: "Why does Solwise skip coins with under $50k traded?",
          options: ["Tiny coins swing wildly", "They cost too much"],
          answer: 0,
          why: "With so little trading, a few trades can make huge moves.",
        },
      ],
      practice: {
        question: "A coin rose 300% today on $2k of trading. Would it show in Solwise's gainers?",
        answer: { kind: "choice", options: ["No", "Yes"], answer: 0 },
        hints: ["Solwise needs at least $50k traded in a day.", "This coin traded $2k.", "Is $2k at least $50k?"],
        solution: "No. $2k is under the $50k minimum, so it's left out, however big the jump.",
      },
      section: { label: "Market mood", href: "/mood" },
      terms: ["marketCap"],
    },
  ],
};
