import type { Topic } from "../types";

export const STABLECOINS: Topic = {
  id: "stablecoins",
  title: "Stablecoins",
  blurb: "Tokens built to stay at a dollar, and the powers their issuers keep over your wallet.",
  lessons: [
    {
      id: "stablecoins",
      title: "What a stablecoin is",
      minutes: 4,
      summary: "A stablecoin is a token built to hold a steady price, usually one dollar.",
      panels: [
        { say: "A stablecoin is a token that tries to stay at one dollar.", picture: { kind: "symbol", icon: "CurrencyDollarBulk", label: "Aims for $1", tone: "good" } },
        {
          say: "Most dollar stablecoins, like USDC, are backed by real money a company holds for every token.",
          picture: { kind: "pair", left: { icon: "CurrencyDollarBulk", label: "$1 paid in" }, link: "makes", right: { icon: "MoneybagBulk", label: "1 token" } },
        },
        {
          say: "Big customers can hand tokens back to the company for dollars. Most people sell them near $1 on an exchange.",
          picture: { kind: "pair", left: { icon: "MoneybagBulk", label: "1 token" }, link: "returns", right: { icon: "CurrencyDollarBulk", label: "$1 back", tone: "good" } },
        },
        {
          say: "SOL's price jumps around. Your stablecoins stay near $1.",
          picture: {
            kind: "bars",
            items: [
              { label: "SOL", share: 0.6, value: "up and down", tone: "warn" },
              { label: "USDC", share: 1, value: "near $1", tone: "good" },
            ],
          },
        },
        { say: "Not every stablecoin aims for a dollar. EURC follows the euro.", picture: { kind: "symbol", icon: "InfoCircle", label: "EURC follows the euro" } },
      ],
      playground: { kind: "peg", mode: "value" },
      quiz: [
        { question: "What does a dollar stablecoin try to do?", options: ["Stay at $1", "Double every year"], answer: 0, why: "It's built to hold a steady price of one dollar." },
        {
          question: "You hold 500 USDC and SOL falls 20%. About what is your USDC worth?",
          options: ["$500", "$400"],
          answer: 0,
          why: "USDC aims for $1 each, so SOL's fall doesn't change it.",
        },
      ],
      practice: {
        question: "You swap $750 of SOL for USDC at $1 each. Then SOL falls 10%. What is your USDC worth now?",
        answer: { kind: "number", value: 750, unit: "$" },
        hints: ["USDC aims to stay at $1 each.", "Your swap gave you 750 USDC.", "SOL's fall doesn't change what USDC is worth."],
        solution: "Your 750 USDC is still worth about $750.",
        nearMiss: [{ value: 675, message: "That would be true if you still held SOL. You swapped to USDC." }],
      },
      section: { label: "Stablecoins", href: "/stablecoins" },
      terms: ["marketCap", "freeze"],
    },
    {
      id: "depeg",
      title: "When a stablecoin depegs",
      minutes: 4,
      summary: "A stablecoin that drifts away from its target price has depegged; the further it drifts, the more it matters.",
      panels: [
        {
          say: "Depeg means a stablecoin drifts away from $1.",
          picture: {
            kind: "bars",
            items: [
              { label: "Normal", share: 1, value: "$1.00", tone: "good" },
              { label: "Depegged", share: 0.9, value: "$0.96", tone: "bad" },
            ],
          },
        },
        { say: "$0.998 is a normal wiggle. $0.96 means something is wrong.", picture: { kind: "symbol", icon: "AlertTriangleBulk", label: "$0.96 means trouble", tone: "bad" } },
        { say: "It happens when people doubt the money behind it, or can't cash out fast enough.", picture: { kind: "symbol", icon: "Clock", label: "Doubt and delays", tone: "warn" } },
        {
          say: "Watch the gap between exchanges. A wide gap means some markets are stressed.",
          picture: {
            kind: "bars",
            items: [
              { label: "Exchange A", share: 0.9, value: "$0.97", tone: "warn" },
              { label: "Exchange B", share: 1, value: "$1.00" },
            ],
          },
        },
        { say: "Solwise hides prices older than 15 minutes, so you never read an old one.", picture: { kind: "symbol", icon: "Clock", label: "Fresh prices only", tone: "good" } },
      ],
      playground: { kind: "peg", mode: "spread" },
      quiz: [
        { question: "A dollar stablecoin trades at $0.95. Is that normal?", options: ["No, it has depegged", "Yes, it's a normal wiggle"], answer: 0, why: "Five cents off is far more than a normal wiggle." },
        {
          question: "One exchange says $0.97 and another says $1.00. What does the gap suggest?",
          options: ["Some markets are stressed", "Everything is fine"],
          answer: 0,
          why: "A wide gap between exchanges means some markets are under pressure.",
        },
      ],
      practice: {
        question: "You hold 2,000 of a dollar stablecoin. It depegs to $0.95. What are they worth?",
        answer: { kind: "number", value: 1900, unit: "$" },
        hints: ["Value is the number of coins times the price.", "That's 2,000 × $0.95.", "2,000 × 0.95 = 1,900."],
        solution: "2,000 × $0.95 = $1,900, so you'd be down $100.",
        nearMiss: [{ value: 100, message: "$100 is how much you lose. The question asks what they're worth." }],
      },
      section: { label: "Stablecoins", href: "/stablecoins" },
      terms: ["exitValue"],
    },
    {
      id: "issuer-powers",
      title: "Issuer powers",
      minutes: 4,
      summary: "Many stablecoin issuers can mint new tokens, and can freeze, take back or pause tokens, even ones in your wallet.",
      panels: [
        { say: "The company behind a stablecoin can keep special powers.", picture: { kind: "symbol", icon: "CrownBulk", label: "Issuer powers" } },
        { say: "Freeze: your tokens can't move until they let them go.", picture: { kind: "symbol", icon: "LockBulk", label: "Freeze", tone: "warn" } },
        { say: "Take back: they can move or burn tokens in any wallet.", picture: { kind: "symbol", icon: "AlertTriangleBulk", label: "Take back", tone: "bad" } },
        {
          say: "Pause stops everyone's transfers at once. Mint makes new tokens.",
          picture: { kind: "pair", left: { icon: "LockBulk", label: "Pause" }, link: "and", right: { icon: "CurrencyDollarBulk", label: "Mint" } },
        },
        { say: "Solwise reads these powers from Solana. Unknown isn't the same as no.", picture: { kind: "symbol", icon: "InfoCircle", label: "Unknown is not no" } },
      ],
      playground: { kind: "powers" },
      quiz: [
        {
          question: "An issuer can freeze. What does that mean?",
          options: ["They can stop your tokens from moving", "They can make your tokens grow"],
          answer: 0,
          why: "A frozen token can't be sent or sold until the issuer lets it go.",
        },
        {
          question: "A power shows Unknown. Should you read it as No?",
          options: ["No, the chain couldn't confirm it", "Yes"],
          answer: 0,
          why: "Unknown means Solana couldn't confirm either way.",
        },
      ],
      practice: {
        question: "Which power lets an issuer remove tokens from your wallet?",
        answer: { kind: "choice", options: ["Freeze", "Take back", "Mint"], answer: 1 },
        hints: ["Freeze stops tokens moving, but leaves them in your wallet.", "Mint creates new tokens for the issuer.", "One power can move or burn tokens in any wallet."],
        solution: "Take back, called a permanent delegate on Solana, can move or burn tokens in any wallet.",
      },
      section: { label: "Stablecoins", href: "/stablecoins" },
      terms: ["freeze", "takeBack", "pause", "mint"],
    },
  ],
};
