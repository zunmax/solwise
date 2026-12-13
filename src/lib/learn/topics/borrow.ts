import { AT_RISK_HEALTH, COMFORTABLE_HEALTH } from "@/lib/loanHealth";
import type { Topic } from "../types";

export const BORROW: Topic = {
  id: "borrow",
  title: "Borrowing and loans",
  blurb: "Lock tokens, borrow against them, and learn how to keep a loan away from liquidation.",
  lessons: [
    {
      id: "collateral",
      title: "Collateral and debt",
      minutes: 4,
      summary: "To borrow, you lock tokens as collateral; what you owe is your debt.",
      panels: [
        { say: "To borrow, you first lock something up. That's your collateral.", picture: { kind: "symbol", icon: "LockBulk", label: "Collateral" } },
        {
          say: "Lock $10,000 of SOL, and the lender lets you borrow against it.",
          picture: { kind: "pair", left: { icon: "LockBulk", label: "$10,000 SOL" }, link: "borrow", right: { icon: "CurrencyDollarBulk", label: "USDC" } },
        },
        { say: "Max LTV is the most you can borrow, as a share of what you locked.", picture: { kind: "grid", count: 75, caption: "Max LTV 75%" } },
        {
          say: "At a 75% max LTV, $10,000 lets you borrow up to $7,500.",
          picture: {
            kind: "bars",
            items: [
              { label: "Locked", share: 1, value: "$10,000" },
              { label: "Most you can borrow", share: 0.75, value: "$7,500", tone: "brand" },
            ],
          },
        },
        { say: "What you borrow is your debt. If SOL falls, the loan gets riskier.", picture: { kind: "symbol", icon: "AlertTriangleBulk", label: "Debt", tone: "warn" } },
      ],
      playground: { kind: "health", mode: "borrow" },
      quiz: [
        {
          question: "You lock $2,000 and the max LTV is 50%. What's the most you can borrow?",
          options: ["$1,000", "$2,000", "$500"],
          answer: 0,
          why: "50% of $2,000 is $1,000.",
        },
        { question: "Your collateral's price falls. Your loan gets:", options: ["Riskier", "Safer"], answer: 0, why: "Less collateral behind the same debt means less room before liquidation." },
      ],
      practice: {
        question: "You lock $8,000 of SOL and the max LTV is 70%. What's the most you can borrow?",
        answer: { kind: "number", value: 5600, unit: "$" },
        hints: ["Max LTV is a share of what you locked.", "70% of $8,000 is $8,000 × 70 ÷ 100.", "$8,000 × 0.7."],
        solution: "$8,000 × 70% = $5,600.",
        nearMiss: [{ value: 2400, message: "$2,400 is the part you can't borrow. The question asks for the 70%." }],
      },
      section: { label: "Loans", href: "/wallet?section=loans" },
      terms: ["collateral", "debt", "maxLtv"],
    },
    {
      id: "health",
      title: "Loan health",
      minutes: 4,
      summary: "Health compares what you locked with what you owe; below 1 the loan can be liquidated.",
      panels: [
        { say: "Health tells you how safe a loan is, like a battery level.", picture: { kind: "meter", zones: "health", share: 0.9, caption: "Health 1.5" } },
        {
          say: "Take your collateral, times the share the lender counts.",
          picture: { kind: "pair", left: { icon: "LockBulk", label: "$10,000" }, link: "× 75%", right: { icon: "Check", label: "$7,500 counted" } },
        },
        { say: "Divide by what you owe. $7,500 ÷ $5,000 = 1.5.", picture: { kind: "symbol", icon: "Activity", label: "Health 1.5", tone: "good" } },
        {
          say: `${COMFORTABLE_HEALTH} and up is Healthy. Under ${AT_RISK_HEALTH} is At risk.`,
          picture: { kind: "meter", zones: "health", share: 0.45, caption: `At risk under ${AT_RISK_HEALTH}` },
        },
        { say: "Below 1, the lender can sell your collateral.", picture: { kind: "meter", zones: "health", share: 0.12, caption: "Below 1: liquidation" } },
      ],
      playground: { kind: "health", mode: "drop" },
      quiz: [
        {
          question: "Collateral $6,000, limit 80%, debt $4,000. What is the health?",
          options: ["1.2", "1.5", "0.8"],
          answer: 0,
          why: "$6,000 × 80% = $4,800, and $4,800 ÷ $4,000 = 1.2.",
        },
        {
          question: "You have three loans. Which health does Solwise show first?",
          options: ["The lowest", "The highest", "The average"],
          answer: 0,
          why: "The lowest health is the loan in the most danger.",
        },
      ],
      practice: {
        question: "Collateral is $12,000, the liquidation limit is 75%, and the debt is $6,000. What is the health?",
        answer: { kind: "number", value: 1.5, unit: "" },
        hints: ["Health is collateral × limit ÷ debt.", "$12,000 × 75% = $9,000.", "Now divide $9,000 by the $6,000 debt."],
        solution: "$9,000 ÷ $6,000 = 1.5: Healthy.",
        nearMiss: [{ value: 2, message: "$12,000 ÷ $6,000 forgets the 75% limit. Count only $9,000." }],
      },
      section: { label: "Loans", href: "/wallet?section=loans" },
      terms: ["health", "collateral", "debt"],
    },
    {
      id: "liquidation",
      title: "Liquidation",
      minutes: 4,
      summary: "When health falls below 1, the lender sells part of your collateral to repay itself.",
      panels: [
        { say: "If health drops below 1, the loan can be liquidated.", picture: { kind: "meter", zones: "health", share: 0.1, caption: "Below 1" } },
        {
          say: "A bot repays part of your debt and takes some of your collateral.",
          picture: { kind: "pair", left: { icon: "Activity", label: "Bot" }, link: "takes", right: { icon: "LockBulk", label: "Your SOL", tone: "bad" } },
        },
        { say: "It takes it at a discount, so you lose more than the debt it covers.", picture: { kind: "slice", main: "Your SOL", cut: "Discount" } },
        { say: "Prices can drop fast, even at night. A liquidation can't be undone.", picture: { kind: "symbol", icon: "Clock", label: "Fast and final", tone: "bad" } },
        { say: "Keep health well above 1, so one dip doesn't sink you.", picture: { kind: "meter", zones: "health", share: 0.85, caption: "Keep room" } },
      ],
      playground: { kind: "health", mode: "liquidation" },
      quiz: [
        {
          question: "Your health is 0.95. What can happen?",
          options: ["Part of your collateral can be sold", "Nothing yet", "Your debt disappears"],
          answer: 0,
          why: "Below 1, the lender can sell some of your collateral to repay itself.",
        },
        {
          question: "Prices recover after a liquidation. Do you get the sold collateral back?",
          options: ["No", "Yes"],
          answer: 0,
          why: "What was sold stays sold. A liquidation can't be undone.",
        },
      ],
      practice: {
        question: "Your collateral is $10,000 with a 75% limit. How much debt puts health at exactly 1?",
        answer: { kind: "number", value: 7500, unit: "$" },
        hints: ["At health 1, the counted collateral equals the debt.", "Counted collateral is $10,000 × 75%.", "That's $7,500, so a $7,500 debt gives health 1."],
        solution: "$10,000 × 75% = $7,500. A debt of $7,500 puts health at exactly 1.",
        nearMiss: [{ value: 10000, message: "The lender counts only 75% of your collateral." }],
      },
      section: { label: "Loans", href: "/wallet?section=loans" },
      terms: ["liquidation", "health"],
    },
    {
      id: "staying-safe",
      title: "Keeping a loan safe",
      minutes: 4,
      summary: `Repay a little or add collateral to lift health back to ${COMFORTABLE_HEALTH}; Solwise shows how much to repay.`,
      panels: [
        { say: "Is health getting low? There are two ways to fix it.", picture: { kind: "symbol", icon: "BulbBulk", label: "Two fixes", tone: "brand" } },
        {
          say: "Fix one: pay back some of the debt.",
          picture: {
            kind: "bars",
            items: [
              { label: "Debt now", share: 1, value: "$6,000", tone: "warn" },
              { label: "After repaying", share: 0.83, value: "$5,000", tone: "good" },
            ],
          },
        },
        {
          say: "Fix two: lock up more collateral.",
          picture: { kind: "pair", left: { icon: "LockBulk", label: "More SOL" }, link: "add", right: { icon: "Activity", label: "Higher health", tone: "good" } },
        },
        { say: `Solwise shows how much to repay to bring health back to ${COMFORTABLE_HEALTH}.`, picture: { kind: "symbol", icon: "ReceiptDollarBulk", label: `Repay to ${COMFORTABLE_HEALTH}`, tone: "brand" } },
        { say: "Check your loans after big price moves.", picture: { kind: "symbol", icon: "Clock", label: "Check often" } },
      ],
      playground: { kind: "health", mode: "repay" },
      quiz: [
        { question: "Which one raises your health?", options: ["Paying back some debt", "Borrowing more"], answer: 0, why: "Less debt behind the same collateral means higher health." },
        {
          question: "Your health is already 1.8. How much does Solwise say to repay?",
          options: ["Nothing", "All of it"],
          answer: 0,
          why: `Above ${COMFORTABLE_HEALTH}, no repayment is needed.`,
        },
      ],
      practice: {
        question: "Collateral is $10,000 with a 75% limit, and the debt is $6,000. How much must you repay to reach health 1.5?",
        answer: { kind: "number", value: 1000, unit: "$" },
        hints: [
          "At health 1.5, the debt equals the counted collateral divided by 1.5.",
          "Counted collateral is $7,500, so the target debt is $7,500 ÷ 1.5 = $5,000.",
          "You owe $6,000 now. How much takes you down to $5,000?",
        ],
        solution: "$6,000 − $5,000 = $1,000 to repay.",
        nearMiss: [{ value: 5000, message: "$5,000 is the debt you want to end with. Repay the difference from $6,000." }],
      },
      section: { label: "Loans", href: "/wallet?section=loans" },
      terms: ["health", "debt"],
    },
  ],
};
