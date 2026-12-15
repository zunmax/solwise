import type { Topic } from "../types";

export const TRADE: Topic = {
  id: "trade",
  title: "Perps, funding and basis",
  blurb: "See what traders are betting on and what it costs them, without placing a trade yourself.",
  lessons: [
    {
      id: "perps",
      title: "What a perp is",
      minutes: 10,
      summary: "A perp is a bet on a coin's price going up or down, without owning the coin and with no end date.",
      panels: [
        {
          say: "Say you think concert tickets will cost more next month. You could buy one now and resell it later. Or you could agree with a friend: if the price rises, they pay you the rise; if it falls, you pay them.",
          picture: { kind: "pair", left: { icon: "WalletBulk", label: "You" }, link: "deal", right: { icon: "WalletBulk", label: "Friend" } },
        },
        {
          say: "With that deal you never hold a ticket. Only the change in price matters. A perp is the same kind of deal, made about the price of a coin.",
          picture: { kind: "symbol", icon: "CirclePercentageBulk", label: "Only the change" },
        },
        {
          say: "A coin, or token, is a digital asset you can buy and sell, such as SOL, the coin of the Solana network. Its price is what one coin costs in dollars. An exchange is a marketplace where people trade, meaning buy and sell, coins.",
          picture: { kind: "pair", left: { icon: "CurrencyDollarBulk", label: "SOL coin" }, link: "on", right: { icon: "BuildingStoreBulk", label: "Exchange" } },
        },
        {
          say: "A perp, short for perpetual futures, is a bet, made on an exchange, that pays you the change in a coin's price. Futures are similar bets that end on a set date; a perp never does. It stays open until you close it.",
          picture: { kind: "symbol", icon: "Clock", label: "No end date" },
        },
        {
          say: "You pick a side. Going long means you gain if the price rises. Going short means you gain if the price falls, and you can do it without owning any of the coin.",
          picture: { kind: "pair", left: { icon: "TrendingUpBulk", label: "Long", tone: "good" }, link: "or", right: { icon: "TrendingDownBulk", label: "Short", tone: "bad" } },
        },
        {
          say: "I will use one running example: SOL costs $100 and you open a $1,000 long. It moves like holding 10 SOL. If SOL rises 10% to $110, your long gains $100.",
          picture: { kind: "coins", from: "$1,000", to: "$1,100", note: "SOL +10%" },
        },
        {
          say: "On most exchanges, every long is matched with a short. The trader holding that $1,000 short loses the same $100. If SOL falls to $90 instead, it flips: your long loses $100 and the short gains $100.",
          picture: {
            kind: "bars",
            items: [
              { label: "Long at $90", share: 1, value: "−$100", tone: "bad" },
              { label: "Short at $90", share: 1, value: "+$100", tone: "good" },
            ],
          },
        },
        {
          say: "Why do perps exist? I see three reasons: betting on a fall, which is hard with coins alone; betting bigger than your money allows; and protecting coins you already hold.",
          picture: { kind: "symbol", icon: "BulbBulk", label: "Why perps exist" },
        },
        {
          say: "Protection works like this. You hold 10 SOL worth $1,000 and open a $1,000 short. If SOL falls to $90, your coins lose $100 and the short gains $100, so your total stays about $1,000.",
          picture: { kind: "pair", left: { icon: "WalletBulk", label: "10 SOL" }, link: "plus", right: { icon: "ShieldBulk", label: "$1,000 short", tone: "good" } },
        },
        {
          say: "To open a perp, you put down a deposit called margin, also known as collateral. The exchange holds it to cover your losses. Say you put down $100 of margin for your $1,000 long.",
          picture: { kind: "symbol", icon: "LockBulk", label: "$100 margin" },
        },
        {
          say: "Many exchanges offer two ways to hold margin. With isolated margin, a set deposit backs one bet and is the most that bet can lose. With cross margin, your whole balance backs all your bets; I will use isolated margin from here.",
          picture: { kind: "pair", left: { icon: "ShieldBulk", label: "Isolated" }, link: "or", right: { icon: "WalletBulk", label: "Cross", tone: "warn" } },
        },
        {
          say: "Leverage is the size of the bet divided by your margin: $1,000 ÷ $100 = 10×. It lets a small deposit control a big bet, and it multiplies everything that follows.",
          picture: { kind: "grid", count: 10, caption: "$100 behind $1,000" },
        },
        {
          say: "Gains first. A 10% rise to $110 gains $100 on the $1,000 bet. Measured against your $100 of margin, that is a 100% gain: you doubled your money.",
          picture: { kind: "coins", from: "$100", to: "$200", note: "10×, +10%" },
        },
        {
          say: "Losses grow the same way. At 10×, every 1% move in SOL is 10% of your margin. A 5% dip to $95 already costs $50, half of your deposit.",
          picture: { kind: "coins", from: "$100", to: "$50", note: "SOL −5%", loss: true },
        },
        {
          say: "The exchange does not wait for your margin to reach zero. It asks you to keep a minimum, called maintenance margin, usually a small percent of the bet's size. The exact percent differs by exchange and by coin.",
          picture: { kind: "symbol", icon: "ScaleBulk", label: "Minimum margin" },
        },
        {
          say: "If your margin falls below that minimum, the exchange closes your bet by force. This is liquidation. The SOL price where it happens is your liquidation price.",
          picture: { kind: "symbol", icon: "AlertTriangleBulk", label: "Liquidation", tone: "bad" },
        },
        {
          say: "Say the minimum here is $10. Your $100 of margin can then take $90 of losses, which is $9 on each of your 10 SOL. So your liquidation price is about $91, not $90.",
          picture: { kind: "symbol", icon: "TrendingDownBulk", label: "Closed below $91", tone: "bad" },
        },
        {
          say: "Once you are liquidated, the $90 is lost, and some exchanges also keep part or all of the $10 left as a fee. Either way, most of your margin is gone.",
          picture: { kind: "coins", from: "$100", to: "$10 or less", note: "Liquidated", loss: true },
        },
        {
          say: "Less leverage pushes that price far away. With $500 of margin behind the same bet, which is 2×, and the same $10 minimum, you could take $490 of losses. Your liquidation price drops to about $51.",
          picture: {
            kind: "bars",
            items: [
              { label: "10× bet", share: 0.91, value: "$91", tone: "bad" },
              { label: "2× bet", share: 0.51, value: "$51", tone: "good" },
            ],
          },
        },
        {
          say: "Each time you open or close a bet, the exchange charges a trading fee: a percent of the full bet, not of your margin. Say it is 0.05%. Opening and closing your $1,000 long costs $0.50 each way, $1 in all.",
          picture: { kind: "slice", main: "$1,000 bet", cut: "$1 fees" },
        },
        {
          say: "Leverage multiplies this cost too. That $1 is 1% of your $100 margin, gone before SOL moves at all. A $100 bet without leverage would pay only $0.10.",
          picture: {
            kind: "bars",
            items: [
              { label: "10× bet", share: 1, value: "$1.00", tone: "bad" },
              { label: "No leverage", share: 0.1, value: "$0.10" },
            ],
          },
        },
        {
          say: "Holding a perp also has a running cost, called funding: a payment between longs and shorts every few hours. When it is positive, longs pay. At +0.01% every 8 hours, your $1,000 long pays $0.10 a time, $0.30 a day.",
          picture: { kind: "symbol", icon: "ReceiptDollarBulk", label: "Funding" },
        },
        {
          say: "Now the hard part: you can be right about the price and still lose. Take your 10× long at $100, with liquidation near $91. You expect SOL to reach $110 within a month.",
          picture: { kind: "symbol", icon: "TrendingUpBulk", label: "Expecting $110", tone: "good" },
        },
        {
          say: "Two days later, SOL dips to $90 for one hour. That passes $91, so your bet is closed by force and nearly all of your $100 margin is gone.",
          picture: { kind: "coins", from: "$100", to: "Under $10", note: "Dip to $90", loss: true },
        },
        {
          say: "Three weeks later, SOL reaches $110, just as you expected. But your bet no longer exists, so you gain nothing. The path the price took mattered as much as where it ended.",
          picture: { kind: "dots", caption: "Dip, then $110" },
        },
        {
          say: "At 2×, with $500 of margin, liquidation sat near $51, so the dip only showed a $100 loss on screen. The bet survived and, at $110, was $100 ahead before fees and funding.",
          picture: { kind: "symbol", icon: "ShieldBulk", label: "2× survived", tone: "good" },
        },
        {
          say: "A second case, where liquidation never comes close. You hold the $1,000 long for 60 days, and funding stays at +0.03% every 8 hours. That is $0.30 a payment, or $0.90 a day.",
          picture: { kind: "symbol", icon: "Clock", label: "60 days" },
        },
        {
          say: "After 60 days SOL is up 5% at $105, a $50 gain. But funding cost 60 × $0.90 = $54, and fees about $1. You were right about the price and still lost about $5.",
          picture: {
            kind: "bars",
            items: [
              { label: "Price gain", share: 0.93, value: "+$50", tone: "good" },
              { label: "Funding", share: 1, value: "−$54", tone: "bad" },
              { label: "Fees", share: 0.02, value: "−$1", tone: "bad" },
            ],
          },
        },
        {
          say: "While a bet is open, its gain or loss is unrealised: a figure on screen that changes with every price move. It becomes realised, real money in your balance, only when you close the bet.",
          picture: { kind: "symbol", icon: "ChartLineBulk", label: "Unrealised" },
        },
        {
          say: "Say your long shows +$50 at $105, but you wait and close at $103. You realise $30 before fees, not $50. The $50 was never yours until you closed.",
          picture: { kind: "coins", from: "$1,000", to: "$1,030", note: "Close at $103" },
        },
        {
          say: "Slippage is the gap between the price you see and the price you get. A large bet or a quiet market can use up the best prices on offer, so the rest is bought at worse ones.",
          picture: { kind: "symbol", icon: "ArrowsExchangeBulk", label: "Slippage", tone: "warn" },
        },
        {
          say: "Say you see SOL at $100, but your $1,000 long is bought at an average of $100.20. Across about 10 SOL, that is about $2 lost on entry, before the price has moved at all.",
          picture: { kind: "coins", from: "$1,000", to: "$998", note: "Slippage", loss: true },
        },
        {
          say: "The exchange itself is a risk. It can stall during a fast move, stop withdrawals or fail, and money held there can be lost. Exchanges that run as programs on a network such as Solana add the risk of a bug in that code.",
          picture: { kind: "symbol", icon: "BuildingBankBulk", label: "Venue risk", tone: "bad" },
        },
        {
          say: "A common mistake is to think leverage makes you more likely to win. It does not change where the price goes. It only makes each gain, each loss and each fee bigger compared with the money you put down.",
          picture: { kind: "symbol", icon: "ScaleBulk", label: "Bigger swings" },
        },
        {
          say: "On the Funding & basis page, the opening sentence lets you pick a coin, such as SOL, JUP or BTC. You see its perps on the venues, or exchanges, tracked by CoinGecko, a coin data site. The page places no trades.",
          picture: { kind: "symbol", icon: "LayoutDashboardBulk", label: "Funding & basis" },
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
      terms: ["perp", "margin", "leverage", "funding"],
    },
    {
      id: "funding",
      title: "Funding",
      minutes: 8,
      summary: "Funding is a small fee one side of a perp pays the other, keeping the perp's price near the real price.",
      panels: [
        {
          say: "Picture a deal between two people on a ticket's price: one gains if it rises, the other if it falls. If nearly everyone wants the rising side, that crowded side must offer a small payment to find takers.",
          picture: { kind: "pair", left: { icon: "TrendingUpBulk", label: "Crowded side" }, link: "pays", right: { icon: "TrendingDownBulk", label: "Other side" } },
        },
        {
          say: "Perps are like that. A perp is a bet, made on an exchange, a marketplace for coins, that pays the change in the price of a coin, a digital asset such as SOL. A long gains if the price rises, a short if it falls.",
          picture: { kind: "pair", left: { icon: "TrendingUpBulk", label: "Long", tone: "good" }, link: "or", right: { icon: "TrendingDownBulk", label: "Short", tone: "bad" } },
        },
        {
          say: "The coin's real price is called spot: what you pay for the coin itself right now. Futures, bets that end on a set date, settle at spot on that date, so the two prices meet. A perp never ends, so it needs another pull.",
          picture: { kind: "pair", left: { icon: "ChartCapsule", label: "Perp" }, link: "pulled to", right: { icon: "CurrencyDollarBulk", label: "Spot" } },
        },
        {
          say: "Without that pull, the perp's price could drift. If eager longs bid SOL's perp up to $101 while spot is $100, nothing in the bet itself brings the two back together.",
          picture: {
            kind: "bars",
            items: [
              { label: "Spot", share: 0.99, value: "$100" },
              { label: "Perp", share: 1, value: "$101", tone: "brand" },
            ],
          },
        },
        {
          say: "That pull is funding: a payment between longs and shorts at set times, such as every 8 hours. It is a percent of each bet's size. On most venues, meaning exchanges, it passes from trader to trader and the exchange keeps none.",
          picture: { kind: "symbol", icon: "ReceiptDollarBulk", label: "Funding" },
        },
        {
          say: "Step one: when the perp trades above spot, funding is positive, and longs pay shorts.",
          picture: { kind: "pair", left: { icon: "TrendingUpBulk", label: "Longs" }, link: "pay", right: { icon: "TrendingDownBulk", label: "Shorts" } },
        },
        {
          say: "Step two: paying makes a long more costly to hold, so some longs close by selling. Others open shorts to collect the payment. Both kinds of selling push the perp's price back down towards spot.",
          picture: { kind: "pair", left: { icon: "TrendingDownBulk", label: "More selling" }, link: "pushes", right: { icon: "ChartCapsule", label: "Perp to spot" } },
        },
        {
          say: "Step three works in reverse. When the perp trades below spot, funding is negative and shorts pay longs. That draws in buyers, who lift the perp back up.",
          picture: { kind: "pair", left: { icon: "TrendingDownBulk", label: "Shorts" }, link: "pay", right: { icon: "TrendingUpBulk", label: "Longs" } },
        },
        {
          say: "On most venues, the rate is worked out mainly from the gap between perp and spot, and worked out again every period. So it changes all the time, and it can flip from positive to negative between payments.",
          picture: { kind: "dots", caption: "The rate keeps moving" },
        },
        {
          say: "I will use one running example: you hold a $1,000 long and funding is +0.01% every 8 hours. Each payment is $1,000 × 0.01% = $0.10. You pay it, and the short on the other side receives it.",
          picture: { kind: "coins", from: "$1,000", to: "$999.90", note: "Pay 0.01%", loss: true },
        },
        {
          say: "Three payments a day make $0.30. A year has 365 × 3 = 1,095 payments, so 0.01% each comes to 10.95% a year, or $109.50, if the rate never changed.",
          picture: {
            kind: "bars",
            items: [
              { label: "Per 8h", share: 0.001, value: "$0.10" },
              { label: "Per day", share: 0.003, value: "$0.30" },
              { label: "Per year", share: 1, value: "$109.50", tone: "bad" },
            ],
          },
        },
        {
          say: "Venues that pay every hour make 24 × 365 = 8,760 payments a year. So 0.01% every hour is 87.6% a year. A rate that looks tiny per hour can be large over a year.",
          picture: { kind: "symbol", icon: "Clock", label: "8,760 a year" },
        },
        {
          say: "To go back, divide: 10.95% a year ÷ 1,095 = 0.01% every 8 hours. These yearly figures are plain multiplication, with no compounding, meaning no earning on earlier payments, and they assume the rate stays put.",
          picture: { kind: "symbol", icon: "CirclePercentageBulk", label: "Multiply, divide" },
        },
        {
          say: "Now a long that is right on price and still loses. Funding runs at +0.05% every 8 hours: $0.50 a payment on your $1,000 long, $1.50 a day, $45 over 30 days.",
          picture: { kind: "symbol", icon: "AlertTriangleBulk", label: "High funding", tone: "warn" },
        },
        {
          say: "Over those 30 days, SOL rises 3%, from $100 to $103, so the long gains $30. After $45 of funding, you are $15 down, even though SOL went your way.",
          picture: { kind: "coins", from: "$1,000", to: "$985", note: "Still down", loss: true },
        },
        {
          say: "For the short on the other side, that same $45 is income. It lost $30 on the price, so it ends $15 up. Some traders hold shorts mainly to collect funding like this.",
          picture: { kind: "coins", from: "$1,000", to: "$1,015", note: "Short gains" },
        },
        {
          say: "That income is not guaranteed. If funding flips to −0.05%, the short pays $1.50 a day instead of receiving it. Today's rate is no promise for tomorrow.",
          picture: { kind: "symbol", icon: "InfoCircle", label: "Not guaranteed" },
        },
        {
          say: "Funding is charged on the full bet, not on your margin, the deposit that backs it. Leverage is the bet divided by the margin, so a $1,000 bet on $100 of margin is 10×.",
          picture: { kind: "grid", count: 10, caption: "$100 behind $1,000" },
        },
        {
          say: "So at 10×, each $0.10 payment at +0.01% is 0.1% of your margin. A full year of it, $109.50, would cost more than your whole $100.",
          picture: {
            kind: "bars",
            items: [
              { label: "Margin", share: 0.91, value: "$100" },
              { label: "Yearly cost", share: 1, value: "$109.50", tone: "bad" },
            ],
          },
        },
        {
          say: "At the +0.05% rate from before, the 10× trader pays $45 in 30 days even if SOL never moves. That is almost half of the $100 margin, gone without any price change.",
          picture: { kind: "coins", from: "$100", to: "$55", note: "30 days, flat", loss: true },
        },
        {
          say: "Venues pay at different times, such as every 1, 4 or 8 hours, and one venue can set different times for different coins. So two raw rates cannot be compared as they are.",
          picture: { kind: "symbol", icon: "Clock", label: "Different timing" },
        },
        {
          say: "Solwise turns every rate into an 8-hour rate. 0.002% every hour becomes 0.016% per 8 hours, and 0.006% every 4 hours becomes 0.012%. Next to 0.01% every 8 hours, the hourly one turns out highest.",
          picture: {
            kind: "bars",
            items: [
              { label: "Every 1h", share: 1, value: "0.016%", tone: "brand" },
              { label: "Every 4h", share: 0.75, value: "0.012%" },
              { label: "Every 8h", share: 0.625, value: "0.010%" },
            ],
          },
        },
        {
          say: "Solwise then gives a yearly rate by multiplying the same way: 0.016% every 8 hours × 1,095 = 17.52% a year, if the rate never changed.",
          picture: { kind: "symbol", icon: "ChartLineBulk", label: "17.52% a year" },
        },
        {
          say: "A common mistake is to read positive funding as a sign the price will rise. It only shows that longs are keener right now and are paying for it. The yearly figure is no promise either.",
          picture: { kind: "symbol", icon: "InfoCircle", label: "Not a forecast" },
        },
        {
          say: "On the Funding & basis page, the Funding per 8h card averages the compared markets, meaning each perp on each venue, with bigger markets counting more. Its tag gives the yearly rate, and its sentence says who pays and the range of rates.",
          picture: { kind: "symbol", icon: "CirclePercentageBulk", label: "Funding per 8h" },
        },
        {
          say: "In the table below it, Every is how often a market pays, Venue rate is its own rate, and Per 8h is the compared rate. The Yearly bar grows right when longs pay and left when shorts pay.",
          picture: { kind: "symbol", icon: "ListBulk", label: "Funding by venue" },
        },
        {
          say: "Solwise compares only markets whose payment times it can confirm with the venue, or that always pay hourly. The card's sentence counts them, for example across 12 of 20 markets. The rest are left out, and an exchange whose payment times could not be read is named.",
          picture: { kind: "grid", count: 60, caption: "12 of 20 compared" },
        },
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
      minutes: 8,
      summary: "Basis is how far the perp's price sits above or below the coin's real price.",
      panels: [
        {
          say: "The same bag of coffee can cost $10.00 in one shop and $10.10 in the shop next door. The gap is small, but it has a reason, such as more buyers queuing at the second shop.",
          picture: { kind: "pair", left: { icon: "BuildingStoreBulk", label: "$10.00 here" }, link: "gap", right: { icon: "BuildingStoreBulk", label: "$10.10 there" } },
        },
        {
          say: "A coin, such as SOL, is a digital asset priced in dollars. A perp is a bet, made on an exchange, a marketplace for coins, that pays you the change in that price. Longs gain if it rises, shorts if it falls.",
          picture: { kind: "pair", left: { icon: "TrendingUpBulk", label: "Long", tone: "good" }, link: "or", right: { icon: "TrendingDownBulk", label: "Short", tone: "bad" } },
        },
        {
          say: "Spot is the price for buying the coin itself, paid and handed over straight away. If you buy 1 SOL on spot at $100, that SOL is yours.",
          picture: { kind: "symbol", icon: "CurrencyDollarBulk", label: "Spot $100" },
        },
        {
          say: "A perp has its own price, set by the latest trades between perp traders. It usually sits close to spot, but rarely exactly on it.",
          picture: { kind: "symbol", icon: "ChartCapsule", label: "Perp price" },
        },
        {
          say: "Which spot price, though? Most exchanges use an index price: an average of spot prices from several big exchanges, so one odd trade cannot swing it. Basis is usually measured against this index.",
          picture: { kind: "symbol", icon: "LayoutGridBulk", label: "Index price" },
        },
        {
          say: "Many exchanges also keep a mark price: their fair value for the perp, built largely from the index. They use it to value open bets and to decide liquidation, the forced closing of a bet, so one odd trade cannot close you out.",
          picture: { kind: "symbol", icon: "ShieldBulk", label: "Mark price" },
        },
        {
          say: "Basis is the gap between the perp and the coin, as a percent of the coin's price: perp price minus coin price, divided by coin price. Above zero, the perp costs more. Below zero, it costs less.",
          picture: { kind: "symbol", icon: "ScaleBulk", label: "Basis" },
        },
        {
          say: "I will use one running example: SOL's spot and index price are both $100, and its perp trades at $101. The gap is $1, and $1 ÷ $100 = 1%, so the basis is +1%.",
          picture: {
            kind: "bars",
            items: [
              { label: "Index", share: 0.99, value: "$100" },
              { label: "Perp", share: 1, value: "$101", tone: "brand" },
            ],
          },
        },
        {
          say: "Why pay $101 for a bet on a $100 coin? Because more traders want to be long than short. Eager buyers of the perp bid its price up above spot.",
          picture: { kind: "symbol", icon: "TrendingUpBulk", label: "Eager longs", tone: "good" },
        },
        {
          say: "It works the other way too. If the perp trades at $99 against a $100 index, the basis is −$1 ÷ $100 = −1%. Then bets on a fall are in demand, and sellers push the perp below spot.",
          picture: {
            kind: "bars",
            items: [
              { label: "Index", share: 1, value: "$100" },
              { label: "Perp", share: 0.99, value: "$99", tone: "bad" },
            ],
          },
        },
        {
          say: "Funding, a payment between longs and shorts at set times, leans against the gap. With a +1% basis, funding is usually positive, so longs pay shorts, which makes a long more costly to hold.",
          picture: { kind: "pair", left: { icon: "TrendingUpBulk", label: "Longs" }, link: "pay", right: { icon: "TrendingDownBulk", label: "Shorts" } },
        },
        {
          say: "A common mistake is to treat basis and funding as one thing. Basis is a price gap right now; funding is a payment made at set times. They usually point the same way, but not always.",
          picture: { kind: "symbol", icon: "InfoCircle", label: "Gap, not payment" },
        },
        {
          say: "Some traders try to earn the gap itself, without betting on where SOL goes. This is called a basis trade. It has two legs, meaning two matching trades.",
          picture: { kind: "symbol", icon: "ScaleBulk", label: "Basis trade" },
        },
        {
          say: "Leg one: buy 10 SOL on spot at $100, spending $1,000. On its own, this gains if SOL rises and loses if it falls.",
          picture: { kind: "symbol", icon: "WalletBulk", label: "Buy 10 SOL" },
        },
        {
          say: "Leg two: open a short on 10 SOL of perps at $101, a $1,010 bet. A short gains when the price falls, so whatever the coins lose, the short mostly gains, and the other way round.",
          picture: { kind: "pair", left: { icon: "WalletBulk", label: "10 SOL" }, link: "against", right: { icon: "TrendingDownBulk", label: "Short at $101" } },
        },
        {
          say: "Say both prices later meet at $110. The coins gain $100, and the short loses 10 × $9 = $90. About $10 is left: the $1 gap on 10 SOL.",
          picture: { kind: "coins", from: "$1,000", to: "$1,010", note: "Meet at $110" },
        },
        {
          say: "If they meet at $90 instead, the coins lose $100 and the short gains 10 × $11 = $110. Again $10 is left, so the direction of SOL did not matter.",
          picture: {
            kind: "bars",
            items: [
              { label: "Coins", share: 0.91, value: "−$100", tone: "bad" },
              { label: "Short", share: 1, value: "+$110", tone: "good" },
            ],
          },
        },
        {
          say: "While the gap is positive, funding is usually positive too, so the short receives it. At +0.01% every 8 hours on a $1,010 short, that is about $0.10 a payment, about $9 over 30 days if it held.",
          picture: { kind: "coins", from: "$1,000", to: "$1,009", note: "30d funding" },
        },
        {
          say: "Fees take a share. The trade needs four trades: buy and later sell the coins, open and later close the short. At 0.05% each, that is about $2 in all, so the $10 gap leaves about $8.",
          picture: { kind: "slice", main: "$10 gap", cut: "$2 fees" },
        },
        {
          say: "Risk one: the gap can widen before it closes. A perp has no end date, so nothing forces the prices to meet soon. If the perp climbs to $103 with the coin at $100, the trade shows a $20 loss for now.",
          picture: { kind: "coins", from: "$1,000", to: "$980", note: "Perp at $103", loss: true },
        },
        {
          say: "Risk two: funding can turn. If it flips to −0.01% every 8 hours, the short pays about $0.10 a payment instead of receiving it, and the trade slowly loses money.",
          picture: { kind: "pair", left: { icon: "TrendingDownBulk", label: "Shorts" }, link: "pay", right: { icon: "TrendingUpBulk", label: "Longs" } },
        },
        {
          say: "Risk three: leverage on the short. Margin is the deposit that backs a bet, and leverage is the bet divided by it. Backing the $1,010 short with only $101 of margin is 10×.",
          picture: { kind: "grid", count: 10, caption: "$101 behind $1,010" },
        },
        {
          say: "If SOL jumps to about $110 first, that short can be liquidated, even though the coins gained $100. The protection is gone, and a fall from there hits the coins with no protection.",
          picture: { kind: "range", inside: false, caption: "Short closed near $110" },
        },
        {
          say: "Risk four: the two legs often sit in two places, such as two different exchanges. If either place fails or freezes, one leg is stuck while the other still moves.",
          picture: { kind: "symbol", icon: "BuildingBankBulk", label: "Two places", tone: "bad" },
        },
        {
          say: "Watch the units too. Some perps cover 1,000 tokens, or coins, at once, such as 1000BONK, so their price is about 1,000 times BONK's. That is not a huge basis, only a different unit.",
          picture: { kind: "symbol", icon: "Stack2Bulk", label: "1,000 tokens" },
        },
        {
          say: "On the Funding & basis page, the table's Basis column shows how far each market, meaning one perp on one venue or exchange, trades from its own index price. Plus means above the index, minus means below.",
          picture: { kind: "symbol", icon: "ListBulk", label: "Basis column" },
        },
        {
          say: "The Perps against spot card sets the middle perp price of the markets Solwise compares for funding against the average spot price from CoinGecko, a coin data site. Its tag reads Above spot, Below spot or Almost level.",
          picture: { kind: "pair", left: { icon: "ChartCapsule", label: "Middle perp" }, link: "vs", right: { icon: "CurrencyDollarBulk", label: "Spot" } },
        },
        {
          say: "Almost level means the gap is under 0.05% either way. Perps priced 5% or more away from spot, such as 1000BONK, are left out of the card, because they cover more than one token.",
          picture: { kind: "symbol", icon: "Check", label: "Same units only" },
        },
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
      minutes: 8,
      summary: "Open interest is the total value of perp bets that are still open.",
      panels: [
        {
          say: "Think of a library. Loans made today counts every book that went out, while books on loan counts only those still out right now. A book borrowed and returned today adds to the first number, not the second.",
          picture: { kind: "symbol", icon: "BookBulk", label: "Still on loan" },
        },
        {
          say: "Perps have both numbers too. A perp is a bet, made on an exchange, a marketplace for coins, that pays the change in the price of a coin, a digital asset such as SOL. A long gains if it rises, a short if it falls.",
          picture: { kind: "pair", left: { icon: "TrendingUpBulk", label: "Long", tone: "good" }, link: "or", right: { icon: "TrendingDownBulk", label: "Short", tone: "bad" } },
        },
        {
          say: "Every perp bet has two sides. On most exchanges, a long you open is matched with someone's short of the same size. Your gain is their loss, and the other way round.",
          picture: { kind: "pair", left: { icon: "TrendingUpBulk", label: "Long" }, link: "matched", right: { icon: "TrendingDownBulk", label: "Short" } },
        },
        {
          say: "Open interest is the total size of all perp bets still open, like the books still on loan. Each long and its matching short count once, not twice.",
          picture: { kind: "symbol", icon: "Stack2Bulk", label: "Still open" },
        },
        {
          say: "Why watch it? It shows how much money rides on a coin's price through perps right now, and whether a price move has many bets behind it or only a few.",
          picture: { kind: "symbol", icon: "ChartLineBulk", label: "Why watch it" },
        },
        {
          say: "I will use one running example, with SOL at $100. Ana opens a $1,000 long and Ben opens the matching $1,000 short. Open interest is now $1,000, not $2,000.",
          picture: { kind: "pair", left: { icon: "TrendingUpBulk", label: "Ana $1,000", tone: "good" }, link: "matched", right: { icon: "TrendingDownBulk", label: "Ben $1,000", tone: "bad" } },
        },
        {
          say: "Next, Cara opens a $500 long and Dev opens the matching $500 short. That is a new bet with two new sides, so open interest rises to $1,500.",
          picture: {
            kind: "bars",
            items: [
              { label: "Before", share: 0.67, value: "$1,000" },
              { label: "After", share: 1, value: "$1,500", tone: "brand" },
            ],
          },
        },
        {
          say: "Then Ana sells her long to Eve, who is new. The bet only changed hands, and Ben's short is still there, so open interest stays at $1,500.",
          picture: { kind: "pair", left: { icon: "WalletBulk", label: "Ana" }, link: "passes to", right: { icon: "WalletBulk", label: "Eve" } },
        },
        {
          say: "Finally, Cara and Dev close their $500 bets by trading with each other. That bet is gone, so open interest falls back to $1,000.",
          picture: {
            kind: "bars",
            items: [
              { label: "Before", share: 1, value: "$1,500" },
              { label: "After", share: 0.67, value: "$1,000", tone: "bad" },
            ],
          },
        },
        {
          say: "Volume, the total size of all trades, counts each trade instead: $1,000 + $500 + $1,000 + $500 = $3,000. Open interest ended at $1,000. That is loans made today against books still out.",
          picture: {
            kind: "bars",
            items: [
              { label: "Volume", share: 1, value: "$3,000" },
              { label: "Still open", share: 0.33, value: "$1,000", tone: "brand" },
            ],
          },
        },
        {
          say: "So volume shows how busy trading was, and open interest shows how much is still riding. A day can be very busy while open interest hardly moves, if traders mostly pass bets around.",
          picture: { kind: "symbol", icon: "ArrowsExchangeBulk", label: "Busy, not bigger" },
        },
        {
          say: "Open interest in dollars is the coins in open bets times the price. Eve's long against Ben's short covers 10 SOL. If SOL rose 10% to $110, open interest would become $1,100 with no new bets at all.",
          picture: { kind: "coins", from: "$1,000", to: "$1,100", note: "SOL +10%" },
        },
        {
          say: "Beside the price, open interest gives hints about what traders are doing. They are hints, not rules, because the data does not show who opened or closed, or why.",
          picture: { kind: "symbol", icon: "BulbBulk", label: "Hints, not rules" },
        },
        {
          say: "Price up, and open interest up by more than the price explains: new bets are opening as it rises. That often means new money is joining the move.",
          picture: { kind: "pair", left: { icon: "TrendingUpBulk", label: "Price up", tone: "good" }, link: "with", right: { icon: "Stack2Bulk", label: "More bets" } },
        },
        {
          say: "Price up and open interest down: bets are closing as it rises. Often that is shorts buying back to cut their losses, and that buying itself lifts the price.",
          picture: {
            kind: "bars",
            items: [
              { label: "Price", share: 1, value: "Up", tone: "good" },
              { label: "Open bets", share: 0.5, value: "Down", tone: "bad" },
            ],
          },
        },
        {
          say: "Price down and open interest up: new bets are opening as it falls, often new shorts pressing on the price.",
          picture: {
            kind: "bars",
            items: [
              { label: "Price", share: 0.5, value: "Down", tone: "bad" },
              { label: "Open bets", share: 1, value: "Up", tone: "warn" },
            ],
          },
        },
        {
          say: "Price down and open interest down: bets are closing as it falls, often longs giving up or being closed by force.",
          picture: { kind: "pair", left: { icon: "TrendingDownBulk", label: "Price down", tone: "bad" }, link: "with", right: { icon: "Stack2Bulk", label: "Fewer bets" } },
        },
        {
          say: "Many of these bets use leverage. Margin is the deposit that backs a bet, and leverage is the bet divided by it. Back at $100, Eve's $1,000 long on $100 of margin is 10×.",
          picture: { kind: "grid", count: 10, caption: "$100 behind $1,000" },
        },
        {
          say: "The exchange makes you keep a minimum margin, and below it your bet is closed by force: liquidation. Say Eve's minimum is $10. She can lose $90, or $9 on each of her 10 SOL, so she is liquidated near $91.",
          picture: { kind: "coins", from: "$100", to: "$10", note: "Eve at $91", loss: true },
        },
        {
          say: "Now picture many traders like Eve. Say $50 million of 10× longs have liquidation prices near $91, while SOL trades at $93.",
          picture: { kind: "symbol", icon: "AlertTriangleBulk", label: "Crowded near $91", tone: "warn" },
        },
        {
          say: "A wave of selling pushes SOL to $91. The exchange closes those longs, usually by selling them into the market. That adds about $50 million of forced selling at once.",
          picture: { kind: "coins", from: "$93", to: "$91", note: "Forced selling", loss: true },
        },
        {
          say: "The forced selling pushes SOL lower, say to $88. Now longs with liquidation prices near $89 are closed too, which means yet more selling.",
          picture: {
            kind: "bars",
            items: [
              { label: "Round 1", share: 0.98, value: "$91", tone: "warn" },
              { label: "Round 2", share: 0.95, value: "$88", tone: "bad" },
            ],
          },
        },
        {
          say: "Each round of forced selling sets off the next. This chain is called a liquidation cascade. It can move the price far within minutes, and open interest drops sharply as bets are closed.",
          picture: { kind: "symbol", icon: "FlameBulk", label: "Cascade", tone: "bad" },
        },
        {
          say: "It works upwards too. Closing a short means buying, so a jump that liquidates shorts adds forced buying, which can lift the price further. This is called a short squeeze.",
          picture: { kind: "symbol", icon: "TrendingUpBulk", label: "Short squeeze", tone: "warn" },
        },
        {
          say: "A common mistake is to read high open interest as traders expecting a rise. Every open long has a short of the same size, so $1,000 of open interest is $1,000 long and $1,000 short.",
          picture: {
            kind: "bars",
            items: [
              { label: "Longs", share: 1, value: "$1,000", tone: "good" },
              { label: "Shorts", share: 1, value: "$1,000", tone: "bad" },
            ],
          },
        },
        {
          say: "What high open interest does hint at is size: more money riding on the price, often with leverage. If the price moves sharply, more bets can be forced shut, so the move can grow.",
          picture: { kind: "symbol", icon: "Stack2Bulk", label: "More at stake" },
        },
        {
          say: "On the Funding & basis page, the Open interest card adds up the coin's perp markets on CoinGecko, a coin data site. A market is one perp on one venue, or exchange. The card also counts venues and shows the last 24 hours of trading.",
          picture: { kind: "symbol", icon: "Stack2Bulk", label: "Open interest" },
        },
        {
          say: "Open interest by venue ranks up to the 12 largest venues. Compare them with care: in CoinGecko's data, Bybit, Bitget, MEXC and Hyperliquid come out at about half of their own figures.",
          picture: { kind: "symbol", icon: "InfoCircle", label: "Read with care" },
        },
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
