import type { Topic } from "../types";

export const WALLET: Topic = {
  id: "wallet",
  title: "Your wallet",
  blurb: "Check any Solana wallet: what it holds, what it could really be sold for, and what earns nothing.",
  lessons: [
    {
      id: "wallet",
      title: "What a wallet shows",
      minutes: 4,
      summary: "A Solana wallet address is public; anyone can paste it into Holdings to see what it holds.",
      panels: [
        { say: "Your wallet has an address on Solana, like a house number.", picture: { kind: "symbol", icon: "WalletBulk", label: "Your address" } },
        { say: "Anyone can look at what an address holds. It's public.", picture: { kind: "symbol", icon: "Search", label: "Public to read" } },
        { say: "That's how Solwise checks a wallet without you signing anything.", picture: { kind: "symbol", icon: "ShieldBulk", label: "No signing needed", tone: "good" } },
        {
          say: "Paste an address into Holdings to see its tokens, values and risks.",
          picture: { kind: "pair", left: { icon: "WalletBulk", label: "Address" }, link: "paste", right: { icon: "ListBulk", label: "Holdings" } },
        },
        { say: "Solwise never fills in an address for you. You choose what to check.", picture: { kind: "symbol", icon: "Check", label: "You choose", tone: "good" } },
      ],
      playground: {
        kind: "spot",
        prompt: "Which of these can anyone see from your wallet address? Tap them.",
        items: [
          { label: "Your token balances", detail: "How much of each token you hold", pick: true, why: "Balances are public on Solana." },
          { label: "Your past transfers", detail: "Tokens sent and received", pick: true, why: "Transfers are recorded on the chain for anyone to read." },
          { label: "Your recovery phrase", detail: "The secret words for your wallet", pick: false, why: "Never public. Never share it with anyone." },
          { label: "Your email address", detail: "How you log in to apps", pick: false, why: "An address holds tokens, not your email." },
        ],
      },
      quiz: [
        { question: "Can anyone read what a Solana address holds?", options: ["Yes, it's public", "No, it's secret"], answer: 0, why: "Balances and transfers on Solana are public." },
        { question: "Does Solwise need you to sign anything to check a wallet?", options: ["No", "Yes"], answer: 0, why: "It only reads public data, so there's nothing to sign." },
      ],
      practice: {
        question: "Someone asks for your recovery phrase to \"check your wallet\". What do you do?",
        answer: { kind: "choice", options: ["Never share it", "Share it, they need it", "Share half of it"], answer: 0 },
        hints: ["Checking a wallet needs only its public address.", "A recovery phrase gives full control of the wallet.", "Anyone who has it can take everything in it."],
        solution: "Never share it. Checking a wallet needs only the public address; the phrase gives away full control.",
      },
      section: { label: "Holdings", href: "/wallet" },
      terms: ["freeze"],
    },
    {
      id: "lookalikes",
      title: "Lookalike tokens",
      minutes: 4,
      summary: "A lookalike copies a famous coin's symbol to trick you; Solwise leaves it out of your wallet's value.",
      panels: [
        {
          say: "Anyone can make a token and call it USDC.",
          picture: { kind: "pair", left: { icon: "CurrencyDollarBulk", label: "Real USDC", tone: "good" }, link: "or", right: { icon: "AlertTriangleBulk", label: "Fake USDC", tone: "bad" } },
        },
        { say: "A lookalike is a token CoinGecko doesn't list that copies the symbol of one of the 250 biggest coins.", picture: { kind: "symbol", icon: "AlertTriangleBulk", label: "Copycat symbol", tone: "bad" } },
        { say: "Scammers send them to wallets, hoping you'll trust them.", picture: { kind: "symbol", icon: "WalletBulk", label: "Surprise tokens", tone: "warn" } },
        { say: "Solwise flags them and leaves them out of your wallet's value.", picture: { kind: "symbol", icon: "ShieldBulk", label: "Left out of value", tone: "good" } },
        { say: "A token you never bought? Don't touch it. It's often bait.", picture: { kind: "symbol", icon: "X", label: "Don't touch", tone: "bad" } },
      ],
      playground: {
        kind: "spot",
        prompt: "Spot the lookalikes. Tap the tokens that copy a famous symbol without being listed.",
        items: [
          { label: "USDC", detail: "Listed on CoinGecko, real mint", pick: false, why: "Listed with its real mint, so it's the real USDC." },
          { label: "USDC", detail: "Not listed, arrived on its own", pick: true, why: "A famous symbol on an unlisted token is a lookalike." },
          { label: "SOL", detail: "Solana's own coin", pick: false, why: "This is the real SOL." },
          { label: "JUP", detail: "Not listed, claims a big value", pick: true, why: "A copied symbol with no listing is a lookalike, whatever price it claims." },
          { label: "MYCAT", detail: "Not listed, its own name", pick: false, why: "It doesn't copy a famous symbol, so it isn't a lookalike. It can still be risky." },
        ],
      },
      quiz: [
        {
          question: "What makes a token a lookalike?",
          options: ["It's unlisted and copies a famous coin's symbol", "It's new", "It has a low price"],
          answer: 0,
          why: "Solwise calls an unlisted token with the symbol of one of the 250 biggest coins a lookalike.",
        },
        { question: "Does a lookalike count in your wallet's value on Solwise?", options: ["No", "Yes"], answer: 0, why: "Lookalikes are left out, so they never make you look richer." },
      ],
      practice: {
        question: "An unlisted token called USDT shows up in your wallet. What is it most likely?",
        answer: { kind: "choice", options: ["A lookalike", "The real USDT"], answer: 0 },
        hints: ["USDT is one of the biggest coins.", "The real USDT is listed, with its real mint.", "Is a token that copies a famous symbol without a listing the real one?"],
        solution: "A lookalike: it copies a famous symbol without being listed. Leave it alone.",
      },
      section: { label: "Holdings", href: "/wallet" },
      terms: ["exitValue"],
    },
    {
      id: "exit-value",
      title: "What you could really sell",
      minutes: 4,
      summary: "Exit value is how much of your wallet could be sold before prices fall 2%.",
      panels: [
        { say: "A token can be worth a lot on paper and still be hard to sell.", picture: { kind: "symbol", icon: "ReceiptDollarBulk", label: "Paper value" } },
        { say: "When few people are buying, a big sale pushes the price down.", picture: { kind: "symbol", icon: "TrendingDownBulk", label: "Big sale, lower price", tone: "bad" } },
        { say: "Solwise asks: how much could you sell before the price falls 2%?", picture: { kind: "symbol", icon: "ArrowsExchangeBulk", label: "Sellable within 2%" } },
        {
          say: "$40,000 on paper, but only $9,000 sellable, means most of it is stuck.",
          picture: {
            kind: "bars",
            items: [
              { label: "On paper", share: 1, value: "$40,000" },
              { label: "Sellable", share: 0.23, value: "$9,000", tone: "warn" },
            ],
          },
        },
        {
          say: "Green means all of it can be sold. Red means less than half.",
          picture: {
            kind: "bars",
            items: [
              { label: "All", share: 1, value: "green", tone: "good" },
              { label: "Half or more", share: 0.6, value: "amber", tone: "warn" },
              { label: "Under half", share: 0.3, value: "red", tone: "bad" },
            ],
          },
        },
      ],
      playground: { kind: "depth" },
      quiz: [
        {
          question: "You hold $20,000, and $5,000 is sellable within 2%. What share is sellable?",
          options: ["25%", "50%", "75%"],
          answer: 0,
          why: "$5,000 ÷ $20,000 = 25%.",
        },
        { question: "Less than half is sellable. What colour does Solwise show?", options: ["Red", "Green"], answer: 0, why: "Under half sellable shows red." },
      ],
      practice: {
        question: "You hold $12,000 of a token, and $3,000 can be sold within a 2% drop. What percent is sellable?",
        answer: { kind: "number", value: 25, unit: "%" },
        hints: ["The share is what's sellable divided by what you hold.", "That's $3,000 ÷ $12,000.", "$3,000 ÷ $12,000 = 0.25. Times 100, that's the percent."],
        solution: "$3,000 ÷ $12,000 = 25%, so most of it would be hard to sell.",
        nearMiss: [{ value: 4, message: "$12,000 ÷ $3,000 is upside down. Divide the sellable part by the whole." }],
      },
      section: { label: "Holdings", href: "/wallet" },
      terms: ["exitValue"],
    },
    {
      id: "idle-money",
      title: "Idle money",
      minutes: 4,
      summary: "Stablecoins, SOL and BTC that just sit in a wallet earn nothing; Solwise shows what they could earn.",
      panels: [
        { say: "Money that just sits in a wallet earns nothing.", picture: { kind: "coins", from: "$1,000", to: "$1,000", note: "1 year sitting" } },
        { say: "Solwise looks for stablecoins, SOL and BTC that are sitting idle.", picture: { kind: "symbol", icon: "WalletBulk", label: "Idle money" } },
        { say: "For each one, it finds the best Safe option in the Yield finder of the same kind: dollars stay in dollars, SOL stays in SOL.", picture: { kind: "symbol", icon: "ShieldBulk", label: "Best Safe option", tone: "good" } },
        { say: "$1,000 of USDC at 4% would earn about $40 in a year.", picture: { kind: "coins", from: "$1,000", to: "$1,040", note: "at 4%" } },
        { say: "Tokens that already earn, like JitoSOL or yield-paying stablecoins, are skipped. So are balances under $10.", picture: { kind: "symbol", icon: "InfoCircle", label: "Already earning? Skipped" } },
      ],
      playground: { kind: "jar", action: "lend", coinValue: 100, unit: "$", rate: 4, coins: 10 },
      quiz: [
        {
          question: "You have $2,000 of USDC doing nothing. At 5% a year, what could it earn?",
          options: ["$100", "$10", "$1,000"],
          answer: 0,
          why: "5% of $2,000 is $100.",
        },
        { question: "Why isn't JitoSOL counted as idle?", options: ["It already earns staking yield", "It's too small"], answer: 0, why: "Staking tokens already earn, so Solwise skips them." },
      ],
      practice: {
        question: "You hold $800 of USDC doing nothing. The best Safe option pays 4.5% a year. About how much would it earn in a year?",
        answer: { kind: "number", value: 36, unit: "$" },
        hints: ["Earnings are the balance times the rate.", "4.5% means $4.50 for every $100.", "$800 is 8 lots of $100."],
        solution: "8 × $4.50 = $36 a year, if the rate stays the same.",
        nearMiss: [{ value: 836, message: "$836 is the total. The question asks only what it earns." }],
      },
      section: { label: "Holdings", href: "/wallet" },
      terms: ["idle", "yield", "safety"],
    },
  ],
};
