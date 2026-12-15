import type { Topic } from "../types";

export const TRADE: Topic = {
  id: "trade",
  title: "Perps, funding and basis",
  blurb: "See what traders are betting on and what it costs them, without placing a trade yourself.",
  lessons: [
    {
      id: "perps",
      title: "What a perp is",
      minutes: 4,
      summary: "A perp is a bet on a coin's price going up or down, without owning the coin and with no end date.",
      panels: [
        { say: "A perp is a bet on a price, with no end date. You never own the coin itself.", picture: { kind: "symbol", icon: "CirclePercentageBulk", label: "A bet on price" } },
        {
          say: "Think the price will rise? Go long. Think it will fall? Go short.",
          picture: { kind: "pair", left: { icon: "TrendingUpBulk", label: "Long", tone: "good" }, link: "or", right: { icon: "TrendingDownBulk", label: "Short", tone: "bad" } },
        },
        { say: "A $1,000 long gains about $100 if SOL rises 10%.", picture: { kind: "coins", from: "$1,000", to: "$1,100", note: "SOL +10%" } },
        { say: "If SOL falls 10% instead, the same long loses about $100.", picture: { kind: "coins", from: "$1,000", to: "$900", note: "SOL −10%", loss: true } },
        {
          say: "Many traders use leverage: they bet more than they put in. With 10× leverage, a 10% move against them wipes out everything they put in.",
          picture: { kind: "symbol", icon: "AlertTriangleBulk", label: "Borrowed bets", tone: "bad" },
        },
      ],
      playground: { kind: "perp", mode: "pnl" },
      quiz: [
        { question: "You think SOL will fall. Which side do you take?", options: ["Long", "Short"], answer: 1, why: "A short gains when the price falls." },
        { question: "You open a $500 long and SOL rises 20%. About how much do you gain?", options: ["$100", "$20", "$500"], answer: 0, why: "20% of $500 is $100." },
      ],
      practice: {
        question: "You open a $2,000 short. SOL falls 5%. About how much do you gain?",
        answer: { kind: "number", value: 100, unit: "$" },
        hints: ["A short gains when the price falls.", "Your gain is the size of the bet times the move.", "5% of $2,000 is $2,000 × 5 ÷ 100."],
        solution: "$2,000 × 5% = $100 gained.",
        nearMiss: [{ value: 1900, message: "That's what a long would be worth. The short gains the $100 instead." }],
      },
      section: { label: "Funding & basis", href: "/funding" },
      terms: ["perp", "funding"],
    },
    {
      id: "funding",
      title: "Funding",
      minutes: 4,
      summary: "Funding is a small fee one side of a perp pays the other, keeping the perp's price near the real price.",
      panels: [
        { say: "Perps have a small fee that traders pay each other, called funding.", picture: { kind: "symbol", icon: "ReceiptDollarBulk", label: "Funding" } },
        {
          say: "When the perp costs more than the coin, longs pay shorts.",
          picture: { kind: "pair", left: { icon: "TrendingUpBulk", label: "Longs" }, link: "pay", right: { icon: "TrendingDownBulk", label: "Shorts" } },
        },
        {
          say: "When it costs less, shorts pay longs. That pull keeps the two prices close.",
          picture: { kind: "pair", left: { icon: "TrendingDownBulk", label: "Shorts" }, link: "pay", right: { icon: "TrendingUpBulk", label: "Longs" } },
        },
        {
          say: "Venues settle funding at different times, for example every 1, 4 or 8 hours. Solwise turns every rate into one 8-hour rate so you can compare them.",
          picture: {
            kind: "bars",
            items: [
              { label: "Every 1h", share: 0.33, value: "× 8" },
              { label: "Every 4h", share: 0.66, value: "× 2" },
              { label: "Every 8h", share: 1, value: "× 1", tone: "brand" },
            ],
          },
        },
        { say: "Negative funding means shorts pay longs. It usually means betting on a fall is in demand.", picture: { kind: "symbol", icon: "TrendingDownBulk", label: "Negative: shorts pay", tone: "bad" } },
      ],
      playground: { kind: "perp", mode: "funding" },
      quiz: [
        { question: "Funding is positive. Who pays?", options: ["Longs pay shorts", "Shorts pay longs"], answer: 0, why: "Positive funding means longs pay shorts." },
        {
          question: "A venue settles 0.01% funding every hour. What is that for 8 hours?",
          options: ["0.08%", "0.01%", "0.8%"],
          answer: 0,
          why: "8 hourly payments of 0.01% make 0.08%.",
        },
      ],
      practice: {
        question: "Funding is +10% a year on your $1,000 long. About how much do you pay in a year?",
        answer: { kind: "number", value: 100, unit: "$" },
        hints: ["Positive funding means longs pay.", "Your payment is your bet's size times the yearly rate.", "10% of $1,000 is $1,000 ÷ 10."],
        solution: "$1,000 × 10% = about $100 a year, if the rate stays the same.",
        nearMiss: [{ value: 10, message: "$10 is 1% of $1,000. Funding here is 10%." }],
      },
      section: { label: "Funding & basis", href: "/funding" },
      terms: ["funding", "perp"],
    },
    {
      id: "basis",
      title: "Basis",
      minutes: 4,
      summary: "Basis is how far the perp's price sits above or below the coin's real price.",
      panels: [
        {
          say: "Basis is the gap between the perp's price and the coin's real price.",
          picture: { kind: "pair", left: { icon: "CurrencyDollarBulk", label: "Coin $100" }, link: "gap", right: { icon: "CirclePercentageBulk", label: "Perp $101" } },
        },
        {
          say: "Perp at $101 and coin at $100: the basis is +1%.",
          picture: {
            kind: "bars",
            items: [
              { label: "Coin", share: 0.99, value: "$100" },
              { label: "Perp", share: 1, value: "$101", tone: "brand" },
            ],
          },
        },
        { say: "A positive basis means traders pay a little extra to be long.", picture: { kind: "symbol", icon: "TrendingUpBulk", label: "Eager longs", tone: "good" } },
        {
          say: "A negative basis means the perp is cheaper, often because traders are rushing to bet on a fall.",
          picture: { kind: "symbol", icon: "TrendingDownBulk", label: "Cheaper perp", tone: "bad" },
        },
        { say: "The Perps against spot card leaves out contracts priced for 1,000 tokens, like 1000BONK.", picture: { kind: "symbol", icon: "InfoCircle", label: "Same units only" } },
      ],
      playground: { kind: "perp", mode: "basis" },
      quiz: [
        { question: "The coin is $50 and its perp is $49. What is the basis?", options: ["−2%", "+2%", "0%"], answer: 0, why: "($49 − $50) ÷ $50 = −2%." },
        {
          question: "Basis is positive and funding is positive. What does that tell you?",
          options: ["Traders are eager to be long", "Almost everyone is short"],
          answer: 0,
          why: "Both point the same way: longs are paying extra to stay in.",
        },
      ],
      practice: {
        question: "SOL is $80 and its perp is $82. What is the basis, in percent?",
        answer: { kind: "number", value: 2.5, unit: "%" },
        hints: ["Basis is the gap divided by the coin's price.", "The gap is $82 − $80 = $2.", "$2 ÷ $80 = 0.025. Turn that into a percent."],
        solution: "$2 ÷ $80 = +2.5%.",
        nearMiss: [
          { value: 2, message: "$2 is the gap in dollars. Divide it by $80 to get a percent." },
          { value: 0.025, message: "That's the fraction. Multiply by 100 to get a percent." },
        ],
      },
      section: { label: "Funding & basis", href: "/funding" },
      terms: ["basis", "funding"],
    },
    {
      id: "open-interest",
      title: "Open interest",
      minutes: 4,
      summary: "Open interest is the total value of perp bets that are still open.",
      panels: [
        {
          say: "Every open long has a short on the other side.",
          picture: { kind: "pair", left: { icon: "TrendingUpBulk", label: "Long" }, link: "matched", right: { icon: "TrendingDownBulk", label: "Short" } },
        },
        { say: "Open interest adds up the value of all open longs. The shorts match them, so they aren't counted twice.", picture: { kind: "symbol", icon: "ChartLineBulk", label: "All open bets" } },
        {
          say: "New bets opened push it up. Bets closed bring it down.",
          picture: {
            kind: "bars",
            items: [
              { label: "Opened", share: 1, value: "+$400M", tone: "good" },
              { label: "Closed", share: 0.5, value: "−$200M", tone: "bad" },
            ],
          },
        },
        { say: "Price up and open interest up means new money is joining the move.", picture: { kind: "symbol", icon: "TrendingUpBulk", label: "New money", tone: "good" } },
        { say: "In CoinGecko's data, a few venues show about half their own open interest, so compare venues with care.", picture: { kind: "symbol", icon: "InfoCircle", label: "Read with care" } },
      ],
      playground: { kind: "perp", mode: "openInterest" },
      quiz: [
        {
          question: "The price stays flat and open interest goes from $2B to $2.4B. What happened?",
          options: ["$400M more in bets were opened than closed", "Prices doubled", "Bets were closed"],
          answer: 0,
          why: "With the price flat, a $400M rise means $400M more was opened than closed.",
        },
        {
          question: "Price rises but open interest falls. What is most likely?",
          options: ["Shorts are closing their bets", "New buyers are piling in"],
          answer: 0,
          why: "Fewer open bets while the price rises usually means shorts are closing.",
        },
      ],
      practice: {
        question: "Open interest is $3B. Traders open $500M of new bets and close $200M. What is it now, in billions?",
        answer: { kind: "number", value: 3.3, unit: "$B" },
        hints: ["New bets add to open interest.", "Closed bets take away from it.", "$3B + $0.5B − $0.2B."],
        solution: "$3B + $0.5B − $0.2B = $3.3B.",
        nearMiss: [{ value: 3.7, message: "Closed bets are taken away, not added." }],
      },
      section: { label: "Funding & basis", href: "/funding" },
      terms: ["openInterest", "perp"],
    },
  ],
};
