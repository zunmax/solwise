import type { Topic } from "../types";

export const POOLS: Topic = {
  id: "pools",
  title: "Pools and trading fees",
  blurb: "Put two tokens in a pool, earn from every swap, and learn what price moves cost you.",
  lessons: [
    {
      id: "pools",
      title: "What a liquidity pool is",
      minutes: 9,
      summary: "A pool holds two tokens that traders swap between, and the people who fill it share the fees.",
      panels: [
        {
          say: "Picture a currency exchange desk at an airport. It keeps a drawer of pounds and a drawer of euros, so you can swap one for the other the moment you land.",
          picture: { kind: "pair", left: { icon: "CurrencyDollarBulk", label: "Pounds" }, link: "swap", right: { icon: "CurrencyDollarBulk", label: "Euros" } },
        },
        {
          say: "Crypto has the same need. A token is a piece of digital money recorded on a blockchain, a public record of who owns what that anyone can check.",
          picture: { kind: "symbol", icon: "Stack2Bulk", label: "Digital tokens", tone: "brand" },
        },
        {
          say: "Solana is one such blockchain. SOL is its own coin, and USDC is a token built to stay worth one US dollar. To swap means to trade one token straight for another.",
          picture: { kind: "pair", left: { icon: "MoneybagBulk", label: "SOL" }, link: "swap", right: { icon: "CurrencyDollarBulk", label: "USDC" } },
        },
        {
          say: "Most exchanges you may know use an order book: a list of offers such as \"I will buy 2 SOL at $99\" and \"I will sell 3 SOL at $101\". A trade happens when a buyer's offer meets a seller's.",
          picture: {
            kind: "bars",
            items: [
              { label: "Buy at $99", share: 0.6, value: "2 SOL", tone: "good" },
              { label: "Sell at $101", share: 0.9, value: "3 SOL", tone: "warn" },
            ],
          },
        },
        {
          say: "An order book works when professional traders, called market makers, keep posting fresh offers on both sides as prices change. For a little-known token, often nobody does, and your order just waits.",
          picture: { kind: "symbol", icon: "Clock", label: "No match yet", tone: "warn" },
        },
        {
          say: "On a blockchain, every new or changed offer is a transaction that must be recorded, and each one costs a small network fee. So many exchanges there use a simpler idea that needs nobody posting offers: the pool.",
          picture: { kind: "symbol", icon: "Activity", label: "Every change costs" },
        },
        {
          say: "A liquidity pool is a pot holding two tokens, run by a program on Solana: code that trades with anyone, at any hour, with nobody behind the counter. Liquidity just means tokens ready to be traded.",
          picture: {
            kind: "bars",
            items: [
              { label: "SOL", share: 1, value: "$500K", tone: "brand" },
              { label: "USDC", share: 1, value: "$500K" },
            ],
          },
        },
        {
          say: "Exchanges built from such programs are called DEXes, short for decentralised exchanges: a pool's tokens are held by its program, not by a company. Orca, Raydium and Meteora are DEXes on Solana where anyone can add to a pool.",
          picture: { kind: "symbol", icon: "LayoutGridBulk", label: "Orca, Raydium, Meteora" },
        },
        {
          say: "The tokens in a pool come from ordinary people called liquidity providers, or LPs. They deposit their tokens so that traders always find something to swap against.",
          picture: { kind: "pair", left: { icon: "WalletBulk", label: "You, an LP" }, link: "deposit", right: { icon: "Stack2Bulk", label: "The pool" } },
        },
        {
          say: "Why would anyone do that? Every trader pays a small fee on each swap, and much of it is shared among the LPs. The trader is paying for a trade that happens at once.",
          picture: { kind: "symbol", icon: "ReceiptDollarBulk", label: "Fee per swap", tone: "brand" },
        },
        {
          say: "Here is an example. Other LPs have already put in 4,950 SOL and 495,000 USDC. With SOL at $100, you add 50 SOL and 5,000 USDC: $5,000 of each, $10,000 in all.",
          picture: { kind: "pair", left: { icon: "MoneybagBulk", label: "50 SOL" }, link: "and", right: { icon: "CurrencyDollarBulk", label: "5,000 USDC" } },
        },
        {
          say: "The pool now holds 5,000 SOL and 500,000 USDC. All the money in a pool, both tokens together, is its reserve: here $1,000,000. Your $10,000 is 1% of it.",
          picture: { kind: "grid", count: 1, caption: "You own 1 of every 100" },
        },
        {
          say: "In return, a basic pool gives you LP tokens, a receipt for your share. Earlier LPs hold 99,000 of them for their $990,000; your $10,000 gets 1,000 new ones, so you hold 1,000 of 100,000: 1%.",
          picture: { kind: "pair", left: { icon: "WalletBulk", label: "1,000 LP tokens" }, link: "of", right: { icon: "Stack2Bulk", label: "100,000 in all" } },
        },
        {
          say: "To leave, you hand the LP tokens back and receive 1% of whatever the pool holds at that moment. Whoever holds the LP tokens owns the share, so they need the same care as the money itself.",
          picture: { kind: "symbol", icon: "LockBulk", label: "Keep receipts safe", tone: "warn" },
        },
        {
          say: "Pools with price ranges, which have their own lesson, give you a position record instead of LP tokens, because each LP's position there is different.",
          picture: { kind: "symbol", icon: "ListBulk", label: "Position record" },
        },
        {
          say: "Why the same value of each? A basic pool sets its price from what it holds: 500,000 USDC ÷ 5,000 SOL is $100 per SOL. Adding both tokens in that same ratio leaves the price where it was.",
          picture: { kind: "pair", left: { icon: "CurrencyDollarBulk", label: "500,000 USDC" }, link: "÷", right: { icon: "MoneybagBulk", label: "5,000 SOL" } },
        },
        {
          say: "A basic pool, called a constant-product pool, follows one rule: its SOL amount times its USDC amount must stay the same after each trade, fees aside. Here that is 5,000 × 500,000, or 2.5 billion.",
          picture: { kind: "symbol", icon: "ScaleBulk", label: "One fixed rule", tone: "brand" },
        },
        {
          say: "A trader sells the pool 10 SOL. With 5,010 SOL inside, the rule lets the pool keep only about 499,002 USDC, so it pays out about 998, before the fee. SOL's price in the pool slips to about $99.60.",
          picture: { kind: "pair", left: { icon: "MoneybagBulk", label: "10 SOL in" }, link: "pays out", right: { icon: "CurrencyDollarBulk", label: "998 USDC" } },
        },
        {
          say: "Bigger trades move the price more. Selling 500 SOL would pay out about 45,455 USDC, an average of $90.91 each, and leave the pool's price at about $82.64. This slide is called price impact.",
          picture: {
            kind: "bars",
            items: [
              { label: "Sell 10 SOL", share: 1, value: "$99.80 each" },
              { label: "Sell 500 SOL", share: 0.91, value: "$90.91 each", tone: "warn" },
            ],
          },
        },
        {
          say: "That is why a bigger reserve matters to traders. The same 500 SOL sold into a pool ten times larger, 50,000 SOL and 5,000,000 USDC, would leave its price at about $98.03 instead of $82.64.",
          picture: {
            kind: "bars",
            items: [
              { label: "$1M pool", share: 0.84, value: "$82.64", tone: "warn" },
              { label: "$10M pool", share: 1, value: "$98.03", tone: "good" },
            ],
          },
        },
        {
          say: "The fee comes on top. At 0.25%, 0.025 SOL of the 10 is the fee, so the trader gets about 995.51 USDC instead of 998. In many basic pools the LPs' part of the fee stays inside, so every slice grows.",
          picture: { kind: "coins", from: "998 USDC", to: "995.51 USDC", note: "0.25% fee", loss: true },
        },
        {
          say: "A common mix-up: the pool keeps no box with your 50 SOL in it. You own 1% of everything inside, so after that trade your slice is 50.1 SOL and about 4,990 USDC.",
          picture: {
            kind: "bars",
            items: [
              { label: "Your SOL", share: 1, value: "50.1 SOL", tone: "brand" },
              { label: "Your USDC", share: 1, value: "4,990 USDC" },
            ],
          },
        },
        {
          say: "How does a pool keep up with the market? Go back to 5,000 SOL and 500,000 USDC: if SOL rises to $101 elsewhere, the pool still says $100 until someone trades with it, because it has no news feed.",
          picture: { kind: "pair", left: { icon: "BuildingStoreBulk", label: "Pool: $100" }, link: "gap", right: { icon: "ChartLineBulk", label: "Market: $101" } },
        },
        {
          say: "A trader spots the gap, buys about 24.81 SOL from the pool for 2,493.78 USDC, and sells it elsewhere at $101 for about $2,506. Profiting from a price gap like this, about $12 here before fees, is called arbitrage.",
          picture: { kind: "coins", from: "$2,494", to: "$2,506", note: "Buy low, sell high" },
        },
        {
          say: "After that trade the pool holds about 4,975 SOL and 502,494 USDC, so its price is $101, the same as everywhere else. Traders racing for such gaps keep every busy pool close to the market.",
          picture: { kind: "symbol", icon: "Check", label: "Back in line", tone: "good" },
        },
        {
          say: "Notice who sold that SOL a little cheap: the pool, which means its LPs. This is the root of impermanent loss, the gap between your slice and simply holding your tokens, which has its own lesson.",
          picture: { kind: "symbol", icon: "AlertTriangleBulk", label: "LPs sold cheap", tone: "warn" },
        },
        {
          say: "A pool is only as sound as its tokens. If one of them collapses, traders sell it into the pool and take out the other token, until the pool holds mostly the token that collapsed.",
          picture: {
            kind: "bars",
            items: [
              { label: "Good token", share: 0.15, value: "little left" },
              { label: "Bad token", share: 1, value: "mostly this", tone: "bad" },
            ],
          },
        },
        {
          say: "Say you put $5,000 of a token and $5,000 of USDC into a pool, and the token falls 90%. Holding would leave you $5,500. Your slice would be worth about $3,162, because the pool kept buying the falling token.",
          picture: { kind: "coins", from: "$10,000", to: "$3,162", note: "Token −90%", loss: true },
        },
        {
          say: "Anyone can create a token or a pool, including fakes that copy a well-known name. Every token has a unique address, like a serial number, and only that address proves which token is real.",
          picture: { kind: "symbol", icon: "ShieldBulk", label: "Check the address", tone: "good" },
        },
        {
          say: "The pool's program is code, and code can have bugs or be attacked, and some platforms can change how their pools work. These risks sit on top of everything else, and the LP planner does not measure them.",
          picture: { kind: "symbol", icon: "LockBulk", label: "Code can fail", tone: "bad" },
        },
        {
          say: "On the LP planner, you pick a pair of tokens. Solwise finds up to six of the busiest pools on Orca, Raydium and Meteora holding exactly those two, matched by address, and skips any under $50,000.",
          picture: { kind: "pair", left: { icon: "Search", label: "Your pair" }, link: "finds", right: { icon: "Stack2Bulk", label: "Six pools, max", tone: "good" } },
        },
        {
          say: "The Pool reserves card adds up the money in all those pools. In the table, the Reserve column shows each pool's size, and the Pool cell names its type with a button to copy its address.",
          picture: { kind: "symbol", icon: "Stack2Bulk", label: "Pool reserves", tone: "brand" },
        },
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
      minutes: 9,
      summary: "Every swap pays the pool a small fee, and LPs share most of it; busier pools pay more.",
      panels: [
        {
          say: "Think of a toll road. Every car pays a small toll, and the road's owners earn from the traffic: the busier the road, the more they collect.",
          picture: { kind: "symbol", icon: "ReceiptDollarBulk", label: "Toll per trip" },
        },
        {
          say: "A liquidity pool, a pot of tokens kept ready for trading, works the same way. Its two tokens are digital money, such as SOL, the Solana network's coin, and USDC, worth one US dollar. Traders swap one for the other.",
          picture: { kind: "pair", left: { icon: "MoneybagBulk", label: "SOL" }, link: "swap", right: { icon: "CurrencyDollarBulk", label: "USDC" } },
        },
        {
          say: "The toll is the swap fee: a small percentage of every trade, paid by the trader to the pool. A 0.25% fee on a $1,000 swap is $2.50.",
          picture: { kind: "pair", left: { icon: "ArrowsExchangeBulk", label: "$1,000 swap" }, link: "pays", right: { icon: "ReceiptDollarBulk", label: "$2.50 fee", tone: "brand" } },
        },
        {
          say: "Why does the trader pay it? The trade happens at once, at any hour, without waiting for another person who wants the opposite side. The fee is the price of that.",
          picture: { kind: "symbol", icon: "Clock", label: "Trade any time", tone: "good" },
        },
        {
          say: "Someone has to fill the pool: liquidity providers, or LPs, people who deposit both tokens. Their tokens are traded against all day, and price moves can cost them, so the fees are their pay.",
          picture: { kind: "pair", left: { icon: "WalletBulk", label: "LPs" }, link: "fill", right: { icon: "Stack2Bulk", label: "The pool" } },
        },
        {
          say: "Each fee is split. Part goes to the LPs, and the platform that runs the pool keeps the rest. At 84% to LPs, a $2.50 fee pays them $2.10 and the platform $0.40.",
          picture: { kind: "slice", main: "LPs: $2.10", cut: "Platform: $0.40" },
        },
        {
          say: "Volume is the total value of all swaps in a period. Take a pool whose reserve, all the money in it, is $1,000,000, and which sees $400,000 of swaps in a day. At 0.25%, traders pay $1,000 in fees.",
          picture: { kind: "symbol", icon: "CirclePercentageBulk", label: "$1,000 in fees", tone: "brand" },
        },
        {
          say: "84% of that, $840, goes to the LPs. Your part matches your slice of the pool: with $10,000 in a $1,000,000 pool you own 1%, so you earn $8.40 that day.",
          picture: {
            kind: "bars",
            items: [
              { label: "Pool's fees", share: 1, value: "$1,000" },
              { label: "To LPs", share: 0.84, value: "$840", tone: "good" },
              { label: "Yours", share: 0.0084, value: "$8.40", tone: "brand" },
            ],
          },
        },
        {
          say: "If trading stayed exactly that busy, 30 days would pay you $252. Real pools rarely stay that steady: volume rises and falls with the market.",
          picture: { kind: "dots", caption: "Volume changes daily" },
        },
        {
          say: "To compare options, people turn this into a yearly rate called APR, short for annual percentage rate: a year of earnings as a percent of the money put in, without reinvesting them.",
          picture: { kind: "symbol", icon: "CirclePercentageBulk", label: "A yearly rate" },
        },
        {
          say: "The pool pays its LPs $840 a day. Over 365 days that is $306,600, which is 30.66% of its $1,000,000 reserve. So the pool's fee APR is about 30.7%.",
          picture: { kind: "coins", from: "$1,000,000", to: "+$306,600", note: "One year of fees" },
        },
        {
          say: "Put simply, fee APR is daily volume ÷ reserve × fee × LPs' share × 365. Here that is 0.4 × 0.25% × 84% × 365, which again gives about 30.7%.",
          picture: { kind: "symbol", icon: "ListBulk", label: "Four inputs" },
        },
        {
          say: "The reserve matters as much as the trading. If the same day's swaps went through a $2,000,000 pool, your $10,000 would be 0.5% of it, earning $4.20 a day, and the fee APR would halve to about 15.3%.",
          picture: {
            kind: "bars",
            items: [
              { label: "$1M pool", share: 1, value: "30.7%", tone: "brand" },
              { label: "$2M pool", share: 0.5, value: "15.3%" },
            ],
          },
        },
        {
          say: "So a lower fee can still pay more. Of two $1,000,000 pools, one charges 0.25% on $200,000 of daily swaps, making $500; the other charges 0.04% on $3,000,000, making $1,200.",
          picture: {
            kind: "bars",
            items: [
              { label: "0.25%, quiet", share: 0.42, value: "$500 a day" },
              { label: "0.04%, busy", share: 1, value: "$1,200 a day", tone: "brand" },
            ],
          },
        },
        {
          say: "A common mix-up: a higher fee rate does not by itself mean more income. Fees pay only when trades happen, and a pricier pool may see fewer of them.",
          picture: { kind: "symbol", icon: "CirclePercentageBulk", label: "Rate, not income", tone: "warn" },
        },
        {
          say: "The same two tokens often have several pools, each charging a different fee, such as 0.04% in one and 0.25% in another. These levels are called fee tiers, and each tier is a separate pool with its own LPs and volume.",
          picture: { kind: "symbol", icon: "Stack2Bulk", label: "Fee tiers" },
        },
        {
          say: "Pairs that barely move against each other, like two dollar tokens, usually sit in low tiers. Pairs that swing a lot often use higher ones, because their LPs take more risk from price moves.",
          picture: {
            kind: "bars",
            items: [
              { label: "Calm pair", share: 0.2, value: "low fee" },
              { label: "Wild pair", share: 1, value: "higher fee", tone: "warn" },
            ],
          },
        },
        {
          say: "Fees are not always fixed. DLMM pools on Meteora, one of Solana's exchanges, charge a base fee and add a variable fee on top when prices move fast, so their income jumps on wild days.",
          picture: { kind: "symbol", icon: "Activity", label: "Rises when wild" },
        },
        {
          say: "Some newer Meteora pools do the opposite: they launch with a high fee that falls over time on a schedule. A fee seen on day one may not last.",
          picture: { kind: "symbol", icon: "TrendingDownBulk", label: "Falls over time" },
        },
        {
          say: "Volume swings far more than fees do. One busy day can make a 24-hour volume figure several times its usual size, and an APR worked out from that one day looks far too good.",
          picture: { kind: "symbol", icon: "FlameBulk", label: "One busy day", tone: "warn" },
        },
        {
          say: "Say our pool usually trades $400,000 a day but did $2,000,000 yesterday. From yesterday alone, its fee APR would read 153.3%, five times its usual 30.7%.",
          picture: {
            kind: "bars",
            items: [
              { label: "Usual day", share: 0.2, value: "30.7%" },
              { label: "Busy day", share: 1, value: "153.3%", tone: "warn" },
            ],
          },
        },
        {
          say: "Averaging the last 7 days, six usual ones and the busy one, gives about $628,571 a day and a fee APR of about 48.2%: still lifted by the spike, but far closer to normal.",
          picture: {
            kind: "bars",
            items: [
              { label: "Usual", share: 0.2, value: "30.7%" },
              { label: "7-day avg", share: 0.31, value: "48.2%", tone: "brand" },
              { label: "24 hours", share: 1, value: "153.3%", tone: "warn" },
            ],
          },
        },
        {
          say: "Volume can also be faked. In wash trading, someone swaps back and forth with themselves to make a pool look busy and its APR look high. That volume reflects no real demand and can stop at any moment.",
          picture: { kind: "symbol", icon: "ArrowsExchangeBulk", label: "Fake busyness", tone: "bad" },
        },
        {
          say: "A warning sign is a pool that trades far more than its own size every day. A $100,000 pool reporting $3,000,000 of swaps a day would be turning over 30 times daily.",
          picture: {
            kind: "bars",
            items: [
              { label: "Reserve", share: 0.04, value: "$100K" },
              { label: "Daily volume", share: 1, value: "$3M", tone: "bad" },
            ],
          },
        },
        {
          say: "On Solwise's Yield finder page, a busy pool's yield is its fee APR after the platform's cut, from the last 7 days' average volume. Pools that trade more than 10 times their reserve a day are left out.",
          picture: { kind: "symbol", icon: "ShieldBulk", label: "7-day average", tone: "good" },
        },
        {
          say: "Even a fair fee APR counts only fees. It assumes the pool's size and trading stay the same, and it leaves out losses from price moves, which the Yield finder shows separately for pools whose tokens move apart.",
          picture: { kind: "symbol", icon: "InfoCircle", label: "Only fees" },
        },
        {
          say: "Those price moves can cost you more than the fees bring in, and a token in the pool can collapse or the platform's code can fail. The next lessons cover the price-move cost in full.",
          picture: { kind: "pair", left: { icon: "ReceiptDollarBulk", label: "Fees in", tone: "good" }, link: "minus", right: { icon: "TrendingDownBulk", label: "Price-move cost", tone: "bad" } },
        },
        {
          say: "The LP planner's Fee tiers card shows the lowest and highest fee of the pools found, read from each pool's own record on Solana, with a tag saying how many fees could be read.",
          picture: { kind: "symbol", icon: "ReceiptDollarBulk", label: "Fee tiers card", tone: "brand" },
        },
        {
          say: "For DLMM pools it shows only the base fee, so their real income can be higher. A pool whose fee Solwise could not read shows Unknown.",
          picture: { kind: "symbol", icon: "InfoCircle", label: "Base fee only", tone: "warn" },
        },
        {
          say: "In the pool table, Fee is the swap fee, To LPs is the share the LPs keep, Reserve is all the money in the pool, and Avg daily volume is its average day of swaps.",
          picture: { kind: "symbol", icon: "ListBulk", label: "Table columns" },
        },
        {
          say: "Fees earned puts it together: your share of each pool once your deposit joins today's reserve, times what the pool paid its LPs over the days you chose. It is an estimate from past trading, not a promise.",
          picture: { kind: "pair", left: { icon: "Stack2Bulk", label: "Your share" }, link: "times", right: { icon: "ReceiptDollarBulk", label: "LPs' fees", tone: "good" } },
        },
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
      minutes: 9,
      summary: "If a pool's two tokens move apart in price, you end up with less than if you had just held them.",
      panels: [
        {
          say: "Imagine selling something you own a little at a time while its price climbs. When the climb ends, you have more money than you started with, but less than if you had kept it all until the top.",
          picture: { kind: "symbol", icon: "TrendingUpBulk", label: "Selling while rising" },
        },
        {
          say: "A liquidity pool, a pot of tokens kept ready for trading, does this to you by itself. It holds two tokens, pieces of digital money; traders swap one for the other and pay a small fee, and liquidity providers, or LPs, own slices of it.",
          picture: { kind: "pair", left: { icon: "WalletBulk", label: "LPs" }, link: "own", right: { icon: "Stack2Bulk", label: "The pool" } },
        },
        {
          say: "Impermanent loss is the gap between what your slice of the pool is worth and what the same tokens would be worth if you had just held them, before counting any fees.",
          picture: { kind: "pair", left: { icon: "Stack2Bulk", label: "In the pool" }, link: "against", right: { icon: "WalletBulk", label: "Just holding" } },
        },
        {
          say: "Here is how it happens. SOL, the Solana network's coin, costs $100, and USDC is a token that stays at $1. A pool holds 5,000 SOL and 500,000 USDC, and 1% is yours: 50 SOL and 5,000 USDC.",
          picture: {
            kind: "bars",
            items: [
              { label: "Your SOL", share: 1, value: "$5,000", tone: "brand" },
              { label: "Your USDC", share: 1, value: "$5,000" },
            ],
          },
        },
        {
          say: "A basic pool follows one rule: its SOL amount times its USDC amount stays fixed, here 5,000 × 500,000, which is 2.5 billion. Its price is simply USDC ÷ SOL, so $100.",
          picture: { kind: "symbol", icon: "ScaleBulk", label: "One fixed rule" },
        },
        {
          say: "Now SOL doubles to $200 everywhere else. The pool still says $100, because a pool only changes its price when someone trades with it.",
          picture: { kind: "symbol", icon: "TrendingUpBulk", label: "SOL now $200", tone: "good" },
        },
        {
          say: "Traders spot the bargain. They buy cheap SOL from the pool and sell it elsewhere for more, a trade called arbitrage. Each purchase takes SOL out, puts USDC in, and pushes the pool's price up.",
          picture: { kind: "pair", left: { icon: "BuildingStoreBulk", label: "Pool: $100" }, link: "buy, sell", right: { icon: "ChartLineBulk", label: "Market: $200" } },
        },
        {
          say: "They stop when the pool's price reaches $200. That happens at about 3,536 SOL and 707,107 USDC: SOL times USDC is still 2.5 billion, and 707,107 ÷ 3,536 is about $200.",
          picture: {
            kind: "bars",
            items: [
              { label: "SOL before", share: 1, value: "5,000" },
              { label: "SOL after", share: 0.71, value: "3,536", tone: "warn" },
            ],
          },
        },
        {
          say: "Your 1% is now about 35.36 SOL and 7,071 USDC. At $200 a SOL, that is $7,071 plus $7,071: $14,142 in all.",
          picture: { kind: "pair", left: { icon: "MoneybagBulk", label: "35.36 SOL" }, link: "and", right: { icon: "CurrencyDollarBulk", label: "7,071 USDC" } },
        },
        {
          say: "Had you just held your 50 SOL and 5,000 USDC, you would have $10,000 of SOL plus $5,000: $15,000. The pool is about $858, or 5.7%, behind. That gap is the impermanent loss.",
          picture: { kind: "coins", from: "$15,000 held", to: "$14,142 pool", note: "SOL doubles", loss: true },
        },
        {
          say: "Why? On the way up, the pool sold 14.64 of your SOL for about 2,071 USDC, an average of about $141 each. Holding would have kept those SOL until they were worth $200.",
          picture: { kind: "pair", left: { icon: "MoneybagBulk", label: "14.64 SOL" }, link: "sold for", right: { icon: "CurrencyDollarBulk", label: "2,071 USDC" } },
        },
        {
          say: "There is a shortcut for any basic pool. If one token's price ends r times where it started against the other, the pool is worth 2 × √r ÷ (1 + r) of what holding is, where √ means square root.",
          picture: { kind: "symbol", icon: "BulbBulk", label: "The shortcut", tone: "brand" },
        },
        {
          say: "For SOL doubling, r is 2: 2 × 1.414 ÷ 3 = 0.943. So the pool keeps 94.3% of holding's $15,000, about $14,142, matching the step-by-step sum.",
          picture: { kind: "symbol", icon: "Check", label: "94.3% of holding", tone: "good" },
        },
        {
          say: "It works the other way too. If SOL halves to $50, r is 0.5, traders sell SOL into the pool, and you end up with about 70.71 SOL and 3,536 USDC: $7,071, against $7,500 for holding.",
          picture: { kind: "symbol", icon: "TrendingDownBulk", label: "Halves: also 5.7%", tone: "bad" },
        },
        {
          say: "The bigger the move between the two tokens, the bigger the gap: a 10% rise costs about 0.11%, a 50% rise 2%, doubling 5.7%, fourfold 20%. Two tokens that both stay near $1 barely drift apart, so they lose almost nothing.",
          picture: {
            kind: "bars",
            items: [
              { label: "+10%", share: 0.01, value: "−0.11%" },
              { label: "+50%", share: 0.1, value: "−2%" },
              { label: "×2", share: 0.29, value: "−5.7%", tone: "warn" },
              { label: "×4", share: 1, value: "−20%", tone: "bad" },
            ],
          },
        },
        {
          say: "It is called impermanent because the gap depends only on where the price ends up, not the path it took. If SOL returns to $100, your slice is back to 50 SOL and 5,000 USDC, and the gap is gone.",
          picture: { kind: "symbol", icon: "Clock", label: "Gap can close" },
        },
        {
          say: "It becomes permanent when you withdraw while prices are apart. Take your slice out with SOL at $200 and you leave with 35.36 SOL and 7,071 USDC; the $858 gap is then locked in for good.",
          picture: { kind: "symbol", icon: "LockBulk", label: "Locked in", tone: "bad" },
        },
        {
          say: "Fees sit on the other side of the scale. Say your slice earned $3,000 in fees over a year in which SOL doubled. $14,142 plus $3,000 is $17,142, beating holding's $15,000 by $2,142.",
          picture: {
            kind: "bars",
            items: [
              { label: "Holding", share: 0.875, value: "$15,000" },
              { label: "Pool + fees", share: 1, value: "$17,142", tone: "good" },
            ],
          },
        },
        {
          say: "Now say SOL rose fourfold, to $400, instead: holding would be worth 50 × $400 + $5,000 = $25,000. The pool keeps 2 × 2 ÷ 5 = 80% of that, $20,000, so the same $3,000 of fees leaves you $2,000 behind.",
          picture: {
            kind: "bars",
            items: [
              { label: "Holding", share: 1, value: "$25,000" },
              { label: "Pool + fees", share: 0.92, value: "$23,000", tone: "bad" },
            ],
          },
        },
        {
          say: "So fees win when trading is busy and prices stay fairly calm, while big, lasting moves can outrun them. A high fee APR, the yearly fee rate, cannot tell you on its own which of the two will happen.",
          picture: { kind: "symbol", icon: "ScaleBulk", label: "Fees against moves" },
        },
        {
          say: "Impermanent loss is not the only way to lose. Picture a pool of SOL and another token, call it ABC, with $5,000 of each. If both fall by half, their prices do not move apart, so impermanent loss is zero.",
          picture: { kind: "pair", left: { icon: "TrendingDownBulk", label: "SOL −50%", tone: "bad" }, link: "and", right: { icon: "TrendingDownBulk", label: "ABC −50%", tone: "bad" } },
        },
        {
          say: "Yet your slice is now worth $5,000, the same as holding: you lost half your money, and no impermanent loss figure shows it. Fees would have to be enormous to make up a fall like that.",
          picture: { kind: "coins", from: "$10,000", to: "$5,000", note: "Both fall 50%", loss: true },
        },
        {
          say: "If instead SOL falls 20% and ABC 60%, they also drift apart. Holding is worth $4,000 + $2,000 = $6,000, and the pool about 5.7% less, $5,657: down $4,343 from your $10,000.",
          picture: {
            kind: "bars",
            items: [
              { label: "Put in", share: 1, value: "$10,000" },
              { label: "Holding", share: 0.6, value: "$6,000", tone: "warn" },
              { label: "Pool", share: 0.57, value: "$5,657", tone: "bad" },
            ],
          },
        },
        {
          say: "The worst case is one token collapsing. In an ABC and USDC pool with $5,000 of each, if ABC falls 90%, holding leaves $5,500, but your slice is about $3,162, a 42.5% gap.",
          picture: { kind: "coins", from: "$5,500 held", to: "$3,162 pool", note: "ABC −90%", loss: true },
        },
        {
          say: "That gap is so big because the pool kept buying ABC all the way down, swapping your USDC into the falling token at every step.",
          picture: { kind: "symbol", icon: "AlertTriangleBulk", label: "Bought the fall", tone: "bad" },
        },
        {
          say: "Whatever the prices do, the code that runs the pool can also fail through a bug or an attack. No impermanent loss figure includes that risk either.",
          picture: { kind: "symbol", icon: "ShieldBulk", label: "Code risk", tone: "warn" },
        },
        {
          say: "A common mix-up: impermanent loss does not always mean you lost money. In our first example your slice grew from $10,000 to $14,142; it just grew less than holding. Fees earned meanwhile may or may not make up the gap.",
          picture: { kind: "symbol", icon: "ReceiptDollarBulk", label: "Fees must win", tone: "brand" },
        },
        {
          say: "On Solwise's Yield finder page, pools whose two tokens move apart also show Price moves: a yearly loss estimated from the last 30 days of price swings, for a basic pool.",
          picture: { kind: "symbol", icon: "TrendingDownBulk", label: "Yearly price loss", tone: "warn" },
        },
        {
          say: "On the LP planner, the Price move card shows how far the first token moved against the second over your chosen days, and flags moves of 5% or more.",
          picture: { kind: "symbol", icon: "ChartLineBulk", label: "Price move", tone: "warn" },
        },
        {
          say: "The Impermanent loss column uses only the price on the first and last day, like the shortcut, and shows the result in dollars for your deposit.",
          picture: { kind: "pair", left: { icon: "Clock", label: "First day" }, link: "to", right: { icon: "Clock", label: "Last day" } },
        },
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
      minutes: 8,
      summary: "Some pools let you pick a price range; you earn more inside it and nothing outside it.",
      panels: [
        {
          say: "A street seller who sets up where the crowd is sells far more than one spread thinly across town. But when the crowd moves on, a seller in the wrong spot sells nothing.",
          picture: { kind: "symbol", icon: "BuildingStoreBulk", label: "Where trade happens" },
        },
        {
          say: "A liquidity pool is a pot of tokens, pieces of digital money, kept ready for trading, such as SOL, the Solana network's coin, and USDC, a dollar token. Traders swap one for the other and pay a fee.",
          picture: { kind: "pair", left: { icon: "MoneybagBulk", label: "SOL" }, link: "swap", right: { icon: "CurrencyDollarBulk", label: "USDC" } },
        },
        {
          say: "Liquidity providers, or LPs, fill the pool and share those fees. In a basic pool, their tokens are spread across every possible price, from almost zero to sky-high. Most wait at prices SOL may never reach, so they rarely do any work.",
          picture: { kind: "symbol", icon: "LayoutGridBulk", label: "Spread thin" },
        },
        {
          say: "Concentrated liquidity changes that. You pick a price range, a lowest and a highest price, and your tokens are used only for trades between them. While the price sits inside, you are in range.",
          picture: { kind: "range", inside: true, caption: "Range $50 to $70" },
        },
        {
          say: "Say SOL is at $60, and you put $10,000 into a SOL and USDC pool with a range of $50 to $70. You start with some of each token; the exact mix depends on where $60 sits in your range.",
          picture: { kind: "symbol", icon: "WalletBulk", label: "$10,000 at $60" },
        },
        {
          say: "Packed into that band, the same $10,000 gives traders about 12 times as much to swap against near $60 as it would spread over every price, called full range. In the same pool, that earns about 12 times the fees while SOL stays inside.",
          picture: {
            kind: "bars",
            items: [
              { label: "Full range", share: 0.08, value: "1×" },
              { label: "$50 to $70", share: 1, value: "about 12×", tone: "brand" },
            ],
          },
        },
        {
          say: "The narrower the band, the stronger this effect. A range of ±10%, from 10% below to 10% above the starting price, packs your money about 20 times as tightly as full range; ±5% packs it about 40 times.",
          picture: {
            kind: "bars",
            items: [
              { label: "±40%", share: 0.13, value: "5×" },
              { label: "±10%", share: 0.5, value: "20×" },
              { label: "±5%", share: 1, value: "40×", tone: "brand" },
            ],
          },
        },
        {
          say: "Other LPs pack their money too, so your share of each fee depends on how your band compares with theirs, not only on your own choice.",
          picture: { kind: "symbol", icon: "LayoutGridBulk", label: "Others pack too" },
        },
        {
          say: "Inside the range, trades slowly change your mix. As SOL rises, traders buy your SOL with USDC; as it falls, they sell you SOL for your USDC.",
          picture: { kind: "pair", left: { icon: "TrendingUpBulk", label: "SOL rises" }, link: "you get", right: { icon: "CurrencyDollarBulk", label: "More USDC" } },
        },
        {
          say: "If SOL falls below $50, all of your USDC has been swapped into SOL. At $45, you hold only SOL, about 175 of it, worth about $7,887.",
          picture: {
            kind: "bars",
            items: [
              { label: "SOL", share: 1, value: "about 175", tone: "warn" },
              { label: "USDC", share: 0.04, value: "none" },
            ],
          },
        },
        {
          say: "If SOL climbs above $70 instead, all of your SOL has been sold for USDC. Either way you are out of range: none of your tokens sit at the price where trades now happen, so you earn no fees at all.",
          picture: { kind: "range", inside: false, caption: "Outside: no fees" },
        },
        {
          say: "At $80, for example, you would hold about 10,368 USDC and no SOL. Just holding what you put in would be worth about $11,533, because your position sold all its SOL before the price got there.",
          picture: { kind: "coins", from: "$11,533 held", to: "$10,368 yours", note: "SOL at $80", loss: true },
        },
        {
          say: "Falling hurts the same way. At $45, just holding what you put in would be worth about $8,850, so you are about 10.9% behind. A basic, full-range position would be only about 1% behind.",
          picture: {
            kind: "bars",
            items: [
              { label: "Your range", share: 1, value: "−10.9%", tone: "bad" },
              { label: "Full range", share: 0.09, value: "−1%" },
            ],
          },
        },
        {
          say: "Losses also grow faster inside a narrow band. If SOL slips 10%, a ±15% position falls about 1.9% behind holding, a ±40% one about 0.7%, and a full-range one only about 0.14%.",
          picture: {
            kind: "bars",
            items: [
              { label: "±15%", share: 1, value: "−1.9%", tone: "bad" },
              { label: "±40%", share: 0.38, value: "−0.7%", tone: "warn" },
              { label: "Full range", share: 0.07, value: "−0.14%" },
            ],
          },
        },
        {
          say: "That is the other side of packing. A ±15% range packs your money about 14 times as tightly, and for a small move its loss against holding is about 14 times bigger too.",
          picture: { kind: "symbol", icon: "ScaleBulk", label: "Same multiplier" },
        },
        {
          say: "That is the trade-off. A narrow range earns more each day the price stays inside, but the price leaves it sooner and a move costs you more. A wide range earns less, but more steadily.",
          picture: {
            kind: "bars",
            items: [
              { label: "Narrow", share: 1, value: "more fees", tone: "brand" },
              { label: "Wide", share: 0.5, value: "steadier" },
            ],
          },
        },
        {
          say: "A common mix-up: out of range does not mean your money is gone. It sits in the pool as one token, earning nothing, and starts earning again if the price comes back inside.",
          picture: { kind: "symbol", icon: "LockBulk", label: "Parked, not gone" },
        },
        {
          say: "To earn again sooner, you can rebalance: withdraw, swap part of your tokens into the other one, and open a new range around the new price.",
          picture: { kind: "symbol", icon: "ArrowsExchangeBulk", label: "Rebalance", tone: "brand" },
        },
        {
          say: "Rebalancing costs money. At $45 your position is about 175 SOL, worth $7,887. Swapping about half into USDC at a 0.25% fee costs about $9.86, plus small fees for recording each step on Solana.",
          picture: { kind: "pair", left: { icon: "MoneybagBulk", label: "$3,943 of SOL" }, link: "fee", right: { icon: "ReceiptDollarBulk", label: "$9.86" } },
        },
        {
          say: "It also makes the loss real. Your position trails holding by about $964 at $45; once you withdraw, that gap is locked in, and each later rebalance can lock in another.",
          picture: { kind: "coins", from: "$8,850 held", to: "$7,887 yours", note: "Locked in", loss: true },
        },
        {
          say: "A narrow range needs rebalancing more often, so these costs repeat. Solwise's fee figures do not include them.",
          picture: { kind: "symbol", icon: "ReceiptDollarBulk", label: "Costs repeat", tone: "warn" },
        },
        {
          say: "A falling token is the worst case here. As it drops through your range, your position buys it with all your other token, and below the range you hold only the token that fell.",
          picture: { kind: "symbol", icon: "TrendingDownBulk", label: "Only the faller", tone: "bad" },
        },
        {
          say: "As with any pool, the platform's code can also have bugs or be attacked. That risk comes on top of every price effect here.",
          picture: { kind: "symbol", icon: "ShieldBulk", label: "Code risk", tone: "warn" },
        },
        {
          say: "On the LP planner, you set the range in the sentence at the top. ±10%, the default, means from 10% below to 10% above the price on the first day of the period you chose.",
          picture: { kind: "symbol", icon: "ChartCapsule", label: "±10% range", tone: "brand" },
        },
        {
          say: "Pools with ranges are the concentrated kinds, such as Orca Whirlpool, Raydium CLMM and Meteora DLMM. For them, the In range column counts the days whose closing price, the last price of the day, was inside your range.",
          picture: { kind: "grid", count: 60, caption: "In range 18 of 30 days" },
        },
        {
          say: "Fees are counted only on those days, so in range 18 of 30 days earns 18 thirtieths of the pool's usual fees. The badge is green when every day was inside, amber for more than half, and red otherwise.",
          picture: { kind: "symbol", icon: "Clock", label: "Fees: 18 days", tone: "warn" },
        },
        {
          say: "The Impermanent loss column uses your range too, so a narrow range shows a bigger loss for the same price move, just as in the examples above.",
          picture: { kind: "symbol", icon: "TrendingDownBulk", label: "Range-aware loss" },
        },
        {
          say: "One limit: nobody publishes how wide other LPs set their ranges, so the planner assumes yours is about as wide as the pool's typical one. A narrower range would really earn more on good days. Basic pools show Full range.",
          picture: { kind: "symbol", icon: "InfoCircle", label: "An estimate" },
        },
        {
          say: "The planner also assumes you never rebalance: it keeps the range set on the first day for the whole period, and it counts no swap or recording costs of your own.",
          picture: { kind: "symbol", icon: "InfoCircle", label: "No rebalancing", tone: "warn" },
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
      minutes: 8,
      summary: "The Net column is fees earned minus impermanent loss over the period you pick; positive means the pool beat holding.",
      panels: [
        {
          say: "Before switching to a new energy tariff, you might rework last year's bills at the new prices to see whether it would have saved you money. The LP planner does the same for a pool.",
          picture: { kind: "symbol", icon: "ReceiptDollarBulk", label: "Rework past bills" },
        },
        {
          say: "A liquidity pool holds two tokens kept ready for trading: digital money such as SOL, the Solana network's coin, and USDC, a dollar token. Traders swap one for the other and pay a fee; liquidity providers, or LPs, put in both and share it.",
          picture: { kind: "pair", left: { icon: "WalletBulk", label: "You, an LP" }, link: "deposit", right: { icon: "Stack2Bulk", label: "The pool" } },
        },
        {
          say: "But there is also impermanent loss: how far your slice falls behind just holding the tokens you put in, when their prices move apart. So the real question is whether the fees beat it.",
          picture: { kind: "pair", left: { icon: "ReceiptDollarBulk", label: "Fees", tone: "good" }, link: "beat", right: { icon: "TrendingDownBulk", label: "The loss?", tone: "bad" } },
        },
        {
          say: "You ask it in one sentence at the top: If I put $10,000 into SOL / USDC pools with a ±10% price range, here is how the last 30 days would have gone.",
          picture: { kind: "symbol", icon: "LayoutDashboardBulk", label: "Your question", tone: "brand" },
        },
        {
          say: "Every part can be changed. The amount has quick choices of $1,000, $10,000 and $100,000, or you can type any figure from $100 to $10,000,000.",
          picture: {
            kind: "bars",
            items: [
              { label: "$1,000", share: 0.01, value: "quick pick" },
              { label: "$10,000", share: 0.1, value: "default", tone: "brand" },
              { label: "$100,000", share: 1, value: "quick pick" },
            ],
          },
        },
        {
          say: "There are six pairs of tokens: SOL / USDC, JUP / SOL, JitoSOL / SOL, BONK / SOL, RAY / SOL and SOL / USDT, where USDT is another dollar token. The period can be 30, 90 or 180 days back.",
          picture: { kind: "symbol", icon: "ListBulk", label: "Six pairs" },
        },
        {
          say: "The price range is a band from below to above the first day's price, and it only matters for pools that use one. ±10% means from 10% below to 10% above.",
          picture: { kind: "range", inside: true, caption: "A ±10% price range" },
        },
        {
          say: "The planner then gathers three things: up to six of the busiest pools holding exactly your two tokens, each pool's swap fee read from Solana, and each pool's daily trading and the pair's daily price from CoinGecko, a crypto data service.",
          picture: { kind: "symbol", icon: "Search", label: "Pools, fees, prices" },
        },
        {
          say: "The Pool reserves card adds up the money in those pools, leaving out any under $50,000. A reserve is all the money in a pool, both tokens together.",
          picture: { kind: "symbol", icon: "Stack2Bulk", label: "Pool reserves" },
        },
        {
          say: "The Fee tiers card shows the lowest and highest swap fee among the pools, with a tag saying how many of their fees could be read.",
          picture: { kind: "pair", left: { icon: "ReceiptDollarBulk", label: "Lowest fee" }, link: "to", right: { icon: "ReceiptDollarBulk", label: "Highest fee", tone: "brand" } },
        },
        {
          say: "The Price move card shows the first token's price in the second today and how much it changed since the first day. A move of 5% or more is tagged amber, because it brings real impermanent loss.",
          picture: { kind: "symbol", icon: "ChartLineBulk", label: "Price move", tone: "warn" },
        },
        {
          say: "Below the cards, the table has one row per pool. The Pool cell shows its name, its type, such as Orca Whirlpool, and a button to copy its address; the type says unknown when its fee cannot be read.",
          picture: { kind: "symbol", icon: "LayoutGridBulk", label: "Row per pool" },
        },
        {
          say: "Fee is the share of each swap the pool charges. To LPs is the share of that fee the LPs keep after the platform's cut. Either shows Unknown when Solwise could not read it.",
          picture: { kind: "slice", main: "To LPs", cut: "Platform" },
        },
        {
          say: "Reserve is the money in the pool today. Avg daily volume is the average value swapped per day over your period.",
          picture: {
            kind: "bars",
            items: [
              { label: "Reserve", share: 1, value: "$3M" },
              { label: "Daily volume", share: 0.22, value: "$650K", tone: "brand" },
            ],
          },
        },
        {
          say: "In range shows Full range for basic pools. For pools with ranges it shows how many days closed inside your range, in green, amber or red.",
          picture: { kind: "grid", count: 60, caption: "18 of 30 days in range" },
        },
        {
          say: "Now the money columns. Take one pool with $3,000,000 in it, $650,000 of swaps on an average day, a 0.25% fee, and 80% of that fee to LPs. Each day, traders pay $1,625 in fees and the LPs get $1,300.",
          picture: {
            kind: "bars",
            items: [
              { label: "Pool's fees", share: 1, value: "$1,625" },
              { label: "To LPs", share: 0.8, value: "$1,300", tone: "good" },
            ],
          },
        },
        {
          say: "Your $10,000 is about one three-hundredth of that pool's reserve. Over 30 days, that is about 30 × $1,300 ÷ 300, or $130. That is the Fees earned column.",
          picture: { kind: "coins", from: "$10,000", to: "+$130 fees", note: "30 days" },
        },
        {
          say: "Next it compares the price on the first day with the price on the last. Say the move left the pool 0.25% behind holding. On your $10,000, the Impermanent loss column shows about −$25.",
          picture: {
            kind: "bars",
            items: [
              { label: "Fees earned", share: 1, value: "+$130", tone: "good" },
              { label: "Loss", share: 0.19, value: "−$25", tone: "bad" },
            ],
          },
        },
        {
          say: "Net is fees earned minus impermanent loss: $130 − $25 = +$105. Positive means the pool would have beaten just holding; negative means holding would have won.",
          picture: { kind: "symbol", icon: "Check", label: "Net +$105", tone: "good" },
        },
        {
          say: "A bigger move changes the answer. Had the prices drifted far enough apart to leave the pool 2% behind, the loss would be about −$200, and Net about $130 − $200 = −$70.",
          picture: {
            kind: "bars",
            items: [
              { label: "Fees", share: 0.65, value: "+$130", tone: "good" },
              { label: "Loss", share: 1, value: "−$200", tone: "bad" },
              { label: "Net", share: 0.35, value: "−$70", tone: "bad" },
            ],
          },
        },
        {
          say: "For pools with a price range, fees count only on days the closing price, the day's last price, was inside it. In range 18 of 30 days would cut the $130 to $78.",
          picture: { kind: "pair", left: { icon: "ReceiptDollarBulk", label: "$130 in all" }, link: "18 of 30", right: { icon: "ReceiptDollarBulk", label: "$78", tone: "warn" } },
        },
        {
          say: "A common mix-up: a positive Net is not a profit on your $10,000. It only compares the pool with holding. If SOL fell, both could be worth less than you put in while Net stays positive.",
          picture: { kind: "symbol", icon: "AlertTriangleBulk", label: "Not a profit", tone: "warn" },
        },
        {
          say: "Below the table, Fees earned by pool ranks the pools by those estimates, and a chart shows the first token's price in the second over your period.",
          picture: { kind: "pair", left: { icon: "ListBulk", label: "Fees by pool" }, link: "and", right: { icon: "ChartLineBulk", label: "Price chart" } },
        },
        {
          say: "Why are these only estimates? Fees use each day's trading over the period but the pool's size today, so a pool that grew or shrank a lot over 90 or 180 days is estimated less well.",
          picture: { kind: "symbol", icon: "InfoCircle", label: "Size from today" },
        },
        {
          say: "A pool younger than your period earns only from its first day. And only each day's closing price is checked, so a day spent mostly inside your range but closing outside counts as out of range.",
          picture: { kind: "dots", caption: "Only closes count" },
        },
        {
          say: "For ranges, the planner assumes yours is about as wide as the pool's typical one. For DLMM pools on Meteora, one of Solana's exchanges, it counts only the base fee, though more is added when prices move fast.",
          picture: { kind: "symbol", icon: "InfoCircle", label: "Assumptions", tone: "warn" },
        },
        {
          say: "It also leaves out costs and risks of your own: fees for getting in, rebalancing and getting out, a token in the pair collapsing, and the platform's code failing.",
          picture: { kind: "symbol", icon: "ShieldBulk", label: "Not counted", tone: "warn" },
        },
        {
          say: "The info notes on the page say it plainly: these are Solwise's own estimates from past data, not financial advice.",
          picture: { kind: "symbol", icon: "BookBulk", label: "Not advice" },
        },
        {
          say: "Everything here looks back over the last 30, 90 or 180 days. The next 30 can be quite different, so read Net as how a pool behaved, not as a forecast.",
          picture: { kind: "symbol", icon: "Clock", label: "Past, not future" },
        },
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
