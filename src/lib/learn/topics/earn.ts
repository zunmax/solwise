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
      minutes: 8,
      summary: "A yield is what your money earns in a year, written as a percent of what you put in.",
      panels: [
        { say: "Cash left in a drawer earns nothing. Put $1,000 away today, and a year later it is still exactly $1,000.", picture: { kind: "coins", from: "$1,000", to: "$1,000", note: "In a drawer" } },
        {
          say: "Lending means letting someone else use your money for a while. They pay you interest, a fee for using it, and what you earn over a whole year is your yield.",
          picture: { kind: "pair", left: { icon: "WalletBulk", label: "You" }, link: "lend", right: { icon: "BuildingBankBulk", label: "Borrower" } },
        },
        { say: "A yield is written as a percent of what you put in. 4% a year means $4 extra for every $100.", picture: { kind: "grid", count: 4, caption: "4 of every $100" } },
        {
          say: "On Solana, a public network for digital money, yields come from four places. They are interest from borrowers, pay for helping run the network, fees from traders, and extra coins that apps hand out.",
          picture: { kind: "symbol", icon: "LayoutGridBulk", label: "Four sources", tone: "brand" },
        },
        {
          say: "Let's start with interest. Borrowers want money now, for example to trade, without selling things they already own.",
          picture: { kind: "pair", left: { icon: "WalletBulk", label: "Borrower" }, link: "pays", right: { icon: "MoneybagBulk", label: "Lenders", tone: "good" } },
        },
        { say: "To borrow, they lock up something worth more than the loan. If its value falls too far, the app sells it to repay the lenders.", picture: { kind: "symbol", icon: "LockBulk", label: "Locked up" } },
        { say: "Lending apps put everyone's money in one shared pot. Say 100 people, you included, put in $1,000 each: $100,000 in all.", picture: { kind: "symbol", icon: "BuildingBankBulk", label: "Pot: $100,000", tone: "brand" } },
        {
          say: "Borrowers take $50,000 from the pot and pay 10% a year on it. That brings in $5,000 of interest.",
          picture: {
            kind: "bars",
            items: [
              { label: "Put in", share: 1, value: "$100,000" },
              { label: "Borrowed", share: 0.5, value: "$50,000", tone: "brand" },
            ],
          },
        },
        { say: "The app keeps a cut for running the market, say 20%. That's $1,000, which leaves $4,000 for the lenders.", picture: { kind: "slice", main: "Lenders $4,000", cut: "App $1,000" } },
        { say: "$4,000 shared across $100,000 is 4%. Your $1,000 earns $40, so after a year you have $1,040.", picture: { kind: "coins", from: "$1,000", to: "$1,040", note: "1 year at 4%" } },
        {
          say: "Borrowers pay 10%, yet lenders get 4%. Only half the pot is lent out, the app takes its cut, and every lender shares what's left.",
          picture: {
            kind: "bars",
            items: [
              { label: "Borrowers", share: 1, value: "10%", tone: "warn" },
              { label: "Lenders", share: 0.4, value: "4%", tone: "good" },
            ],
          },
        },
        {
          say: "If borrowers take $80,000 at the same 10%, $8,000 comes in. After the 20% cut, lenders share $6,400, which is 6.4%.",
          picture: {
            kind: "bars",
            items: [
              { label: "Half lent", share: 0.625, value: "4%" },
              { label: "80% lent", share: 1, value: "6.4%", tone: "brand" },
            ],
          },
        },
        {
          say: "So a lending rate is variable: it moves all the time with borrowing. That's why Solwise ranks options by their 7-day average, where the app publishes one.",
          picture: { kind: "dots", caption: "7-day average" },
        },
        {
          say: "The second source is staking: people back the computers that run Solana, and the network pays them in new SOL, Solana's own coin. The staking lesson explains how.",
          picture: { kind: "symbol", icon: "ShieldBulk", label: "Staking rewards", tone: "brand" },
        },
        {
          say: "The third is trading fees. A trading pool holds two tokens, which are digital coins, and people swap one for the other, paying a small fee each time.",
          picture: { kind: "pair", left: { icon: "MoneybagBulk", label: "Coin A" }, link: "swap", right: { icon: "Stack2Bulk", label: "Coin B" } },
        },
        {
          say: "Say a pool holds $1M, and traders swap $200,000 a day at a 0.1% fee. That's $200 a day for the people who filled the pool.",
          picture: { kind: "symbol", icon: "ArrowsExchangeBulk", label: "$200 a day" },
        },
        { say: "Over 365 days, $200 a day is $73,000, which is 7.3% of the pool. Busy weeks pay more and quiet weeks pay less.", picture: { kind: "coins", from: "$1M", to: "$1.073M", note: "1 year of fees" } },
        {
          say: "The catch: a pool's two coins can move apart in price, and that costs the people in it. Solwise estimates that yearly cost and shows it under the yield as Price moves.",
          picture: { kind: "symbol", icon: "TrendingDownBulk", label: "Price moves", tone: "warn" },
        },
        {
          say: "The fourth source is rewards: extra coins an app hands out to attract money. A 9% yield can be 4% interest plus 5% rewards.",
          picture: {
            kind: "bars",
            items: [
              { label: "Interest", share: 0.44, value: "4%" },
              { label: "Rewards", share: 0.56, value: "5%", tone: "warn" },
              { label: "Total", share: 1, value: "9%", tone: "brand" },
            ],
          },
        },
        {
          say: "Rewards can stop at any time. If they stop on day one, $1,000 earns $40 in a year instead of $90.",
          picture: {
            kind: "bars",
            items: [
              { label: "Expected", share: 1, value: "$90" },
              { label: "If stopped", share: 0.44, value: "$40", tone: "bad" },
            ],
          },
        },
        { say: "Rewards are often paid in a separate reward coin, whose price can fall. If it halves, $50 of rewards is worth only $25.", picture: { kind: "coins", from: "$50", to: "$25", note: "Price halves", loss: true } },
        { say: "Rates come in two kinds. APR, the annual percentage rate, counts simple interest: 12% APR on $1,000 is $120 a year.", picture: { kind: "coins", from: "$1,000", to: "$1,120", note: "12% APR" } },
        {
          say: "Compounding means interest that earns interest. Paid as 1% each month and left in, 12% APR grows $1,000 to $1,126.83 in a year.",
          picture: {
            kind: "bars",
            items: [
              { label: "Simple", share: 0.99, value: "$1,120" },
              { label: "Compounded", share: 1, value: "$1,126.83", tone: "brand" },
            ],
          },
        },
        {
          say: "APY, the annual percentage yield, counts that compounding. So 12% APR paid monthly is 12.68% APY: the same deal, written as a bigger number.",
          picture: { kind: "symbol", icon: "CirclePercentageBulk", label: "12.68% APY", tone: "brand" },
        },
        {
          say: "Lending apps add interest every moment, so Solwise shows lending rates as APYs. A trading pool's figure stays a fee APR, marked 'Fees over 7 days', or 'Price moves' when its two tokens drift apart.",
          picture: { kind: "pair", left: { icon: "BuildingBankBulk", label: "Lending APY" }, link: "vs", right: { icon: "ArrowsExchangeBulk", label: "Pool APR" } },
        },
        { say: "A yearly rate is earned bit by bit, not paid on day one. After one month, $1,000 at 4% has earned only about $3.", picture: { kind: "coins", from: "$1,000", to: "$1,003", note: "1 month at 4%" } },
        { say: "Some fees are taken before you see the yield. If an app keeps 10% of a 5% yield, the rate shown is 4.5%.", picture: { kind: "slice", main: "You 4.5%", cut: "App 0.5%" } },
        { say: "Fees to put money in or take it out are not in the yield. A 0.1% exit fee on $1,000 costs $1 when you leave.", picture: { kind: "symbol", icon: "ReceiptDollarBulk", label: "Exit fee: $1" } },
        { say: "Your yield is paid in the token you hold. Lend SOL and you earn more SOL, not dollars, so SOL's price still matters.", picture: { kind: "symbol", icon: "MoneybagBulk", label: "Paid in SOL" } },
        { say: "Say 10 SOL is worth $1,000 at $100 each. A 6% yield grows it to 10.6 SOL in a year.", picture: { kind: "coins", from: "10 SOL", to: "10.6 SOL", note: "1 year at 6%" } },
        { say: "If SOL's price falls 20% to $80, your 10.6 SOL is worth $848. You earned more SOL, yet lost $152 in dollars.", picture: { kind: "coins", from: "$1,000", to: "$848", note: "SOL at $80", loss: true } },
        {
          say: "A yield is not a promise. If borrowers' locked-up coins can't cover their loans, or an app has a bug or is hacked, you can lose money.",
          picture: { kind: "symbol", icon: "AlertTriangleBulk", label: "Not a promise", tone: "warn" },
        },
        {
          say: "So a higher yield is not simply better. It may hide rewards that stop, a coin that falls, or a pool losing to price moves.",
          picture: { kind: "symbol", icon: "ScaleBulk", label: "Look behind it" },
        },
        {
          say: "On the Yield finder, the Yield column shows each rate with what it's based on underneath. Check the Fees column for fees to move money in or out.",
          picture: { kind: "symbol", icon: "ListBulk", label: "Yield finder", tone: "brand" },
        },
        {
          say: "The Highest yield card skips options with no safety score, Solwise's check of the token, and options with a warning or under $1M in them.",
          picture: { kind: "symbol", icon: "CrownBulk", label: "Highest yield", tone: "brand" },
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
      minutes: 8,
      summary: "Solwise scores the token you end up holding, out of 100%, so a high rate never hides a weak token.",
      panels: [
        {
          say: "Before you buy a used car, you check more than the price: its history, its mileage, who owned it. A low price on a broken car is no bargain.",
          picture: { kind: "symbol", icon: "Search", label: "Check first" },
        },
        {
          say: "Earning works the same way. On Solana, a public network for digital money, you end up holding a token, a digital coin, or a claim on one. A high yield, what you earn in a year, means little if that token breaks.",
          picture: { kind: "pair", left: { icon: "WalletBulk", label: "You" }, link: "hold", right: { icon: "MoneybagBulk", label: "Token" } },
        },
        {
          say: "So Solwise gives most options a safety score: its own check of the token you'd hold, from 0 to 100%. Higher means fewer warning signs. It uses data from CoinGecko, a site that tracks coin prices, and the token's own record on Solana.",
          picture: { kind: "symbol", icon: "ShieldBulk", label: "Safety score", tone: "good" },
        },
        {
          say: "A list sorted by yield shows the rate, but not whether the token behind it is sound. The score sits beside the rate, so you see both at once.",
          picture: { kind: "pair", left: { icon: "CirclePercentageBulk", label: "Yield" }, link: "beside", right: { icon: "ShieldBulk", label: "Safety", tone: "good" } },
        },
        {
          say: "It works like a report card with five subjects. Each subject gets a mark out of 100, and some subjects are worth more points than others.",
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
          say: "Steady price, 30 points: over 90 days, how far did it ever fall below its expected price? For a plain digital dollar that is $1; for a token that earns, it is the trend it usually follows. A dollar coin is judged in dollars; a staking token, which grows in SOL, Solana's own coin, is judged in SOL.",
          picture: { kind: "symbol", icon: "ChartLineBulk", label: "Steady price" },
        },
        {
          say: "A fall of 0.5% or less scores 100. A fall of up to 2% scores 70, up to 5% scores 40, and anything deeper scores 0.",
          picture: {
            kind: "bars",
            items: [
              { label: "0.5% fall", share: 1, value: "100", tone: "good" },
              { label: "2% fall", share: 0.7, value: "70", tone: "good" },
              { label: "5% fall", share: 0.4, value: "40", tone: "warn" },
              { label: "Deeper", share: 0, value: "0", tone: "bad" },
            ],
          },
        },
        {
          say: "Easy to sell, 25 points: how much money waits in its five busiest trading pools, the pots people swap coins through, to buy it from you. That is what a seller could actually receive.",
          picture: { kind: "pair", left: { icon: "MoneybagBulk", label: "Token" }, link: "sell into", right: { icon: "ArrowsExchangeBulk", label: "Pools" } },
        },
        {
          say: "$1M or more waiting scores 100, from $250,000 scores 70, from $50,000 scores 40, and less scores 10. If buyers' money is under 5% of those pools, this part scores at most 20.",
          picture: {
            kind: "bars",
            items: [
              { label: "$1M+", share: 1, value: "100", tone: "good" },
              { label: "$250k+", share: 0.7, value: "70", tone: "good" },
              { label: "$50k+", share: 0.4, value: "40", tone: "warn" },
              { label: "Less", share: 0.1, value: "10", tone: "bad" },
            ],
          },
        },
        {
          say: "Size and age, 20 points: its market cap, the price times all the tokens out there, and how long it has traded. Size counts for 12 of the 20 points and age for 8.",
          picture: { kind: "pair", left: { icon: "Stack2Bulk", label: "Size" }, link: "and", right: { icon: "Clock", label: "Age" } },
        },
        {
          say: "Size scores 100 from $500M, 75 from $100M, 50 from $10M, 25 from $1M, and 0 below. Age scores 100 from two years, 70 from one, 40 from six months, and 10 below.",
          picture: {
            kind: "bars",
            items: [
              { label: "$500M+", share: 1, value: "100", tone: "good" },
              { label: "$100M+", share: 0.75, value: "75", tone: "good" },
              { label: "$10M+", share: 0.5, value: "50", tone: "warn" },
              { label: "$1M+", share: 0.25, value: "25", tone: "bad" },
            ],
          },
        },
        {
          say: "Holders, 15 points: how many wallets, the accounts that hold tokens, own some. 50,000 or more scores 100, from 5,000 scores 70, from 1,000 scores 40, and fewer scores 10.",
          picture: { kind: "symbol", icon: "WalletBulk", label: "Holders" },
        },
        {
          say: "Controls, 10 points: can the company that issued the token freeze people's tokens, pause all transfers, or take tokens back? None of these scores 100, freeze or pause scores 50, and take back scores 20.",
          picture: { kind: "symbol", icon: "LockBulk", label: "Controls" },
        },
        {
          say: "A warning from CoinGecko about the token takes 30 more off this part. If Solwise can't confirm the issuer's powers, it counts them as halfway, 50, and if it can't read the token on Solana at all, the token isn't scored, so a failed check never helps.",
          picture: { kind: "symbol", icon: "InfoCircle", label: "Warnings count" },
        },
        {
          say: "Let me score a made-up token. Over 90 days it fell at most 0.5%, $500,000 waits to buy it, it's worth $200M, it has traded for 3 years, 20,000 wallets hold it, and its issuer can freeze tokens.",
          picture: { kind: "symbol", icon: "BulbBulk", label: "Made-up token", tone: "brand" },
        },
        {
          say: "That gives steady price 100, easy to sell 70, size and age 85, holders 70, and controls 50. Size and age is 85 because size scores 75 and age 100, weighted 12 to 8.",
          picture: {
            kind: "bars",
            items: [
              { label: "Steady price", share: 1, value: "100", tone: "good" },
              { label: "Easy to sell", share: 0.7, value: "70", tone: "good" },
              { label: "Size, age", share: 0.85, value: "85", tone: "good" },
              { label: "Holders", share: 0.7, value: "70", tone: "good" },
              { label: "Controls", share: 0.5, value: "50", tone: "warn" },
            ],
          },
        },
        {
          say: "Multiply each mark by its points and add them up: 3,000 + 1,750 + 1,700 + 1,050 + 500 = 8,000. Divide by the 100 points in total, and it scores 80%.",
          picture: { kind: "grid", count: 80, caption: "80 of 100" },
        },
        {
          say: "Solwise rounds the score to the nearest 5 and adds a badge: Strong from 75%, Fair from 55%, Weak from 35%, and Poor below that. Our token is Strong.",
          picture: {
            kind: "bars",
            items: [
              { label: "Poor", share: 0.3, value: "<35%", tone: "bad" },
              { label: "Weak", share: 0.45, value: "35%+", tone: "warn" },
              { label: "Fair", share: 0.65, value: "55%+", tone: "brand" },
              { label: "Strong", share: 0.85, value: "75%+", tone: "good" },
            ],
          },
        },
        {
          say: "If CoinGecko has no figure for a subject, or the price simply moves with the market, as SOL's does, that subject is left out and the rest count for more. Fewer than three subjects means Not scored.",
          picture: { kind: "symbol", icon: "InfoCircle", label: "Not scored" },
        },
        {
          say: "One rule beats the sum. If the token falls more than 5% below its expected price, or its app is paused, the score is capped at 20%.",
          picture: { kind: "symbol", icon: "LockBulk", label: "Capped at 20%", tone: "bad" },
        },
        {
          say: "Say our token fell 8% below its expected price. Its steady price mark drops to 0, so it would score 50%. The cap holds it at 20%, Poor, so a broken price can't be averaged away.",
          picture: {
            kind: "bars",
            items: [
              { label: "Sum", share: 0.5, value: "50%", tone: "warn" },
              { label: "Capped", share: 0.2, value: "20%", tone: "bad" },
            ],
          },
        },
        {
          say: "A Strong token can still be risky. Our 80% token's issuer can freeze anyone's tokens, yet that shows only as 50 in one small subject. Open the breakdown to see such details.",
          picture: { kind: "symbol", icon: "AlertTriangleBulk", label: "Strong, still risky", tone: "warn" },
        },
        {
          say: "The score also looks back, not forward. A token that held steady for 90 days can still break tomorrow; the score only knows what already happened.",
          picture: { kind: "symbol", icon: "Clock", label: "Looks back" },
        },
        {
          say: "It rates the token, not the app. It can't see bugs or hacks in an app's code, a wrong price reaching the app, or the choices of a manager who invests money for you.",
          picture: { kind: "symbol", icon: "X", label: "Not covered", tone: "bad" },
        },
        {
          say: "Some options, such as money you lend into a shared pot, have no token of their own. Solwise then scores the weakest token it turns back into, and a note such as 'By USDC', a digital dollar, names it. If any of those tokens can't be scored, the option shows Not scored.",
          picture: { kind: "pair", left: { icon: "BuildingBankBulk", label: "Deposit" }, link: "scored by", right: { icon: "CurrencyDollarBulk", label: "USDC" } },
        },
        {
          say: "For a trading pool share whose two coins move apart, price moves are part of the deal, not a failure. So the row says 'Price moves not scored'.",
          picture: { kind: "symbol", icon: "TrendingDownBulk", label: "Price moves" },
        },
        {
          say: "On the Yield finder, the Safety column shows the score and its badge. The Safest card picks the best score among options that pass the strictest filter, and each option's page has a Safety breakdown.",
          picture: { kind: "symbol", icon: "ListBulk", label: "Safety column", tone: "brand" },
        },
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
      minutes: 7,
      summary: "Three risk levels decide which options the Yield finder shows; pick the one that matches the risk you accept.",
      panels: [
        {
          say: "When you search for a flat online, you set filters such as price and area. The stricter the filters, the fewer flats you see, but the ones left match what you asked for.",
          picture: { kind: "symbol", icon: "Search", label: "Filters" },
        },
        {
          say: "The Yield finder lists ways to earn on Solana, a public network for digital money, from big, well-known markets to small, new ones. Its risk level is a filter with three settings: Safe, Balanced and Everything.",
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
          say: "First you pick what you hold: dollars, SOL, BTC or a mix. SOL is Solana's own coin and BTC is bitcoin. Yields, what options pay in a year, are only compared among options that move with the same thing.",
          picture: { kind: "pair", left: { icon: "CurrencyDollarBulk", label: "Dollars" }, link: "or", right: { icon: "MoneybagBulk", label: "SOL" } },
        },
        {
          say: "The risk level then lets you match the list to the risk you accept. Each level only hides options that fail its rule; it never changes a rate or a score.",
          picture: { kind: "symbol", icon: "LayoutGridBulk", label: "Shorter list" },
        },
        {
          say: "The rules use two words you'll meet often. The safety score is Solwise's 0 to 100% check of the token, or digital coin, you'd hold. Size is how much money is in an option right now.",
          picture: { kind: "pair", left: { icon: "ShieldBulk", label: "Safety" }, link: "and", right: { icon: "Stack2Bulk", label: "Size" } },
        },
        {
          say: `Safe is the strictest. Its rule: ${SAFE.rule}.`,
          picture: { kind: "grid", count: 75, caption: "Safety 75%+" },
        },
        {
          say: "Why 75%? Solwise labels scores of 75% and up Strong, so Safe only shows tokens with few warning signs.",
          picture: { kind: "symbol", icon: "ShieldBulk", label: "Strong badge", tone: "good" },
        },
        {
          say: "Why $10M? More money has trusted a bigger option, and a big option can take your deposit without it moving the rate much.",
          picture: {
            kind: "bars",
            items: [
              { label: "Safe", share: 1, value: "$10M+", tone: "good" },
              { label: "Balanced", share: 0.1, value: "$1M+", tone: "brand" },
            ],
          },
        },
        {
          say: "A lending market is a shared pot that lenders fill and borrowers draw from. It counts as free to exit when less than 95% is lent out and at least $1M could leave right now.",
          picture: {
            kind: "bars",
            items: [
              { label: "Lent out", share: 0.95, value: "<95%", tone: "warn" },
              { label: "Free now", share: 0.3, value: "$1M+", tone: "good" },
            ],
          },
        },
        {
          say: "Why? In a market that is nearly all lent out, taking your money out may already mean waiting. Safe leaves those markets out.",
          picture: { kind: "symbol", icon: "Clock", label: "No waiting", tone: "good" },
        },
        {
          say: "A token you hold, such as a staking token, is exited by selling it into trading pools. It counts as free to exit only when at least $1M waits in those pools to buy it.",
          picture: { kind: "pair", left: { icon: "MoneybagBulk", label: "Your token" }, link: "sell into", right: { icon: "ArrowsExchangeBulk", label: "$1M+ waiting", tone: "good" } },
        },
        {
          say: "Safe also skips kinds whose main risk the score can't see: curated vaults, where a manager picks markets; fixed-yield tokens, set-rate tokens that can sell low before their end date; isolated markets, whose borrowers lock up riskier coins; and anything marked Price moves not scored.",
          picture: { kind: "symbol", icon: "X", label: "Never Safe", tone: "bad" },
        },
        {
          say: "Why leave them out? Their main risk sits where the score can't look: in a manager's choices, in the price a fixed-yield token sells for early, or in the riskier coins borrowers lock up.",
          picture: { kind: "symbol", icon: "InfoCircle", label: "Outside the score" },
        },
        {
          say: `Balanced lets in more. Its rule: ${BALANCED.rule}. Unscored means Solwise had too little data to score it, and such an option passes only if it carries no warning.`,
          picture: { kind: "grid", count: 55, caption: "Safety 55%+" },
        },
        {
          say: "Scores from 55% are labelled Fair, the band below Strong. The $1M floor is there because smaller options are too thin: putting real money in can move their rate or price.",
          picture: {
            kind: "bars",
            items: [
              { label: "Score", share: 0.55, value: "55%+", tone: "brand" },
              { label: "Size", share: 0.3, value: "$1M+", tone: "brand" },
            ],
          },
        },
        {
          say: "Balanced is where the Yield finder starts. It has no exit rule, so it can show options that are hard to leave; check the Exit column yourself.",
          picture: { kind: "symbol", icon: "CirclePercentageBulk", label: "Starts here", tone: "brand" },
        },
        {
          say: "Everything shows every option, warnings included, even a token that has broken. There, you read the warnings and decide.",
          picture: { kind: "symbol", icon: "AlertTriangleBulk", label: "Everything", tone: "warn" },
        },
        {
          say: "Why have it? Sometimes you want to see the whole market, including what the other levels hid and why. Read each warning before you trust a rate there.",
          picture: { kind: "symbol", icon: "LayoutGridBulk", label: "Whole market" },
        },
        {
          say: "Let's run the six made-up options from the playground through the rules. A big lending market scores 92%, holds $48M and has $9M free to leave. It passes Safe.",
          picture: {
            kind: "bars",
            items: [
              { label: "Size", share: 1, value: "$48M", tone: "brand" },
              { label: "Free now", share: 0.19, value: "$9M", tone: "good" },
            ],
          },
        },
        {
          say: "A nearly full market scores 88% and holds $30M, but 97% is lent out. It fails Safe on exit, yet Balanced shows it.",
          picture: {
            kind: "bars",
            items: [
              { label: "Lent out", share: 0.97, value: "97%", tone: "warn" },
              { label: "Free", share: 0.03, value: "3%", tone: "good" },
            ],
          },
        },
        {
          say: "A curated vault scores 85% and holds $20M, but a manager picks its markets, so it is never Safe. A newer token at 58% with $2M fails Safe and passes Balanced.",
          picture: { kind: "pair", left: { icon: "Stack2Bulk", label: "Vault 85%" }, link: "and", right: { icon: "PlantBulk", label: "Newer 58%" } },
        },
        {
          say: "A broken token fell 8% below its expected price, so its score is capped at 20%. Only Everything shows it.",
          picture: { kind: "symbol", icon: "TrendingDownBulk", label: "Capped at 20%", tone: "bad" },
        },
        {
          say: "The sixth option is a small lending market, which you can try in the playground. Counting all six, Safe shows 1 option, Balanced shows 5, and Everything shows all 6.",
          picture: {
            kind: "bars",
            items: [
              { label: "Safe", share: 0.17, value: "1", tone: "good" },
              { label: "Balanced", share: 0.83, value: "5", tone: "brand" },
              { label: "Everything", share: 1, value: "6", tone: "warn" },
            ],
          },
        },
        {
          say: "Notice what Safe hid: four options that Balanced was happy to show. A stricter level trades choice for fewer warning signs.",
          picture: {
            kind: "bars",
            items: [
              { label: "Safe shows", share: 0.2, value: "1", tone: "good" },
              { label: "Safe hides", share: 0.8, value: "4", tone: "warn" },
            ],
          },
        },
        {
          say: "Safe does not mean risk-free. It can't rule out a bug or a hack in an app, because the score only rates the token.",
          picture: { kind: "symbol", icon: "InfoCircle", label: "Not risk-free" },
        },
        {
          say: "A level is also checked only at the moment you look. A market can fill up, or a score can drop, after you join, so look again later.",
          picture: { kind: "symbol", icon: "Clock", label: "Look again" },
        },
        {
          say: "Two cards use their own rules. Highest yield picks the top rate among options with a safety score, no warning and $1M or more; Safest picks the best score that passes Safe.",
          picture: { kind: "pair", left: { icon: "CrownBulk", label: "Highest yield" }, link: "and", right: { icon: "ShieldBulk", label: "Safest" } },
        },
        {
          say: "On the Yield finder, the sentence at the top reads 'I hold dollars and want to see balanced options.' Change the last choice to safe, balanced or all. The Options card repeats the rule in use.",
          picture: { kind: "symbol", icon: "LayoutDashboardBulk", label: "Yield finder", tone: "brand" },
        },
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
      minutes: 8,
      summary: "Stake SOL to help run Solana and earn more SOL, while keeping a token you can swap back.",
      panels: [
        {
          say: "When you pay by card, a bank's computers check and record the payment. On Solana, a public network for digital money, that job is shared by many independent computers instead of one company.",
          picture: { kind: "pair", left: { icon: "WalletBulk", label: "Payment" }, link: "checked by", right: { icon: "LayoutGridBulk", label: "Many computers" } },
        },
        {
          say: "Those computers are called validators. They check each transfer and add it to Solana's shared record of who owns what. SOL is Solana's own coin.",
          picture: { kind: "symbol", icon: "ShieldBulk", label: "Validator", tone: "brand" },
        },
        {
          say: "No single company owns the record, so no one has to be trusted on their own. Validators check each other's work, and the record only changes when most of them agree.",
          picture: { kind: "symbol", icon: "Check", label: "Most agree", tone: "good" },
        },
        {
          say: "Running a validator costs money: powerful computers and fast internet, around the clock. So validators need to be paid to keep doing it.",
          picture: { kind: "symbol", icon: "ReceiptDollarBulk", label: "Running costs" },
        },
        {
          say: "Staking means putting your SOL behind a validator you choose. The SOL stays yours, but while it is staked you can't spend it; to use it again, you unstake it and wait.",
          picture: { kind: "pair", left: { icon: "WalletBulk", label: "Your SOL" }, link: "stake", right: { icon: "ShieldBulk", label: "Validator" } },
        },
        {
          say: "Why does it matter? A validator with more SOL behind it gets more turns at adding new records and more weight when votes are counted. Staking is how SOL holders choose whom to trust.",
          picture: {
            kind: "bars",
            items: [
              { label: "Less stake", share: 0.3, value: "fewer turns" },
              { label: "More stake", share: 1, value: "more turns", tone: "brand" },
            ],
          },
        },
        {
          say: "Solana pays rewards mainly as new SOL it creates. They are split between each validator, which keeps a cut, and the people staking with it.",
          picture: { kind: "pair", left: { icon: "ShieldBulk", label: "Validator" }, link: "shares rewards", right: { icon: "WalletBulk", label: "Stakers", tone: "good" } },
        },
        {
          say: "New SOL isn't free money for everyone. More SOL exists each year, so each coin is a slightly smaller slice of the whole; stakers earn the new SOL, and people who don't stake get diluted.",
          picture: { kind: "slice", main: "All SOL", cut: "New SOL" },
        },
        {
          say: "Say staking pays 7% a year; that yearly rate is called the yield. Stake 10 SOL, and after a year you have 10.7 SOL.",
          picture: { kind: "coins", from: "10 SOL", to: "10.7 SOL", note: "Staked, 7%" },
        },
        {
          say: "The catch is the lock. Plain staked SOL can't be spent or sold, and unstaking means waiting for the network's next cycle, a set period after which staking changes take effect.",
          picture: { kind: "symbol", icon: "LockBulk", label: "Locked while staked", tone: "warn" },
        },
        {
          say: "Liquid staking solves it. You give SOL to a stake pool, a program on Solana that stakes it with validators for you, and get a token, a digital coin, back.",
          picture: { kind: "pair", left: { icon: "MoneybagBulk", label: "SOL" }, link: "deposit", right: { icon: "Stack2Bulk", label: "Stake pool" } },
        },
        {
          say: "That token is called a liquid staking token, and JitoSOL is one. You can keep it, lend it, or swap it, which means exchanging it for another token, such as SOL.",
          picture: { kind: "pair", left: { icon: "Stack2Bulk", label: "JitoSOL" }, link: "swap", right: { icon: "MoneybagBulk", label: "SOL" } },
        },
        {
          say: "Let me use made-up numbers. Say one token is worth 1.25 SOL today. You put in 10 SOL and get 8 tokens, because 10 ÷ 1.25 = 8.",
          picture: { kind: "pair", left: { icon: "MoneybagBulk", label: "10 SOL" }, link: "1.25 SOL each", right: { icon: "Stack2Bulk", label: "8 tokens", tone: "brand" } },
        },
        {
          say: "Your token count never grows. Instead, each token is worth a little more SOL as time passes.",
          picture: {
            kind: "bars",
            items: [
              { label: "Today", share: 0.93, value: "1.25 SOL" },
              { label: "In a year", share: 1, value: "1.3375 SOL", tone: "brand" },
            ],
          },
        },
        {
          say: "Why does it grow? The pool's staked SOL earns rewards, so the pool holds more SOL each cycle while the number of tokens stays the same. More SOL per token means each token is worth more SOL.",
          picture: { kind: "symbol", icon: "TrendingUpBulk", label: "More SOL each", tone: "good" },
        },
        {
          say: "At 7% a year, each token becomes worth 1.3375 SOL, so your 8 tokens are worth 10.7 SOL. The pool's own cut of rewards is already taken out of that growth.",
          picture: { kind: "coins", from: "10 SOL", to: "10.7 SOL", note: "Liquid, 7%" },
        },
        {
          say: "Some pools also charge a fee to put SOL in or take it out. Those fees are not in the yield, so the Fees column lists them.",
          picture: { kind: "symbol", icon: "ReceiptDollarBulk", label: "Pool fees" },
        },
        {
          say: "To get SOL back, you have two roads. You can redeem with the stake pool for the token's full value, sometimes after a wait or for a fee, or sell the token to someone else.",
          picture: { kind: "pair", left: { icon: "Stack2Bulk", label: "Redeem" }, link: "or", right: { icon: "ArrowsExchangeBulk", label: "Sell" } },
        },
        {
          say: "Selling goes through trading pools, the pots people swap coins through, and happens at once. But buyers may pay a little less than full value: at a 0.2% discount, your 10.7 SOL of tokens sells for about 10.68 SOL.",
          picture: { kind: "coins", from: "10.7 SOL", to: "10.68 SOL", note: "0.2% below", loss: true },
        },
        {
          say: "So you trade time against a small cost: wait and get full value, or sell now for slightly less.",
          picture: { kind: "symbol", icon: "ScaleBulk", label: "Time or cost" },
        },
        {
          say: "Solwise doesn't take a quoted rate on trust. It draws a smooth trend line through 90 days of the token's price in SOL, and how steeply that line climbs gives the yield, what it earns in a year.",
          picture: { kind: "symbol", icon: "ChartLineBulk", label: "90-day trend", tone: "brand" },
        },
        {
          say: "Daily prices wobble, so the yield shows a ± figure: how far that wobble alone could move it. If it could move more than 0.25 points, Solwise shows no figure at all.",
          picture: { kind: "dots", caption: "± wobble" },
        },
        {
          say: "You still hold SOL, though. Say 10 SOL is worth $1,000 at $100 each. A year later you have 10.7 SOL, but if SOL falls to $80, that is only $856.",
          picture: { kind: "coins", from: "$1,000", to: "$856", note: "SOL at $80", loss: true },
        },
        {
          say: "A wide discount is a warning: the market may doubt the pool, or redeeming may be blocked or slow. Past 2% below what the pool pays out, Solwise caps the token's safety score, its 0 to 100% check, at 20%.",
          picture: { kind: "symbol", icon: "AlertTriangleBulk", label: "2% below: capped", tone: "warn" },
        },
        {
          say: "That score can't see other risks, such as a bug in the stake pool's program or validators that earn less than expected.",
          picture: { kind: "symbol", icon: "InfoCircle", label: "Other risks" },
        },
        {
          say: "Staking is not lending. Your SOL is not handed to borrowers; it backs validators, and the reward comes from the network, not from anyone paying interest.",
          picture: { kind: "pair", left: { icon: "ShieldBulk", label: "Staking" }, link: "is not", right: { icon: "BuildingBankBulk", label: "Lending" } },
        },
        {
          say: "If the token's dollar price jumps 20% in a month, nearly all of that is SOL's price moving; 7% a year adds only about 0.6% a month. So Solwise measures the yield in SOL.",
          picture: {
            kind: "bars",
            items: [
              { label: "In dollars", share: 1, value: "+20%", tone: "warn" },
              { label: "In SOL", share: 0.03, value: "+0.6%", tone: "brand" },
            ],
          },
        },
        {
          say: "On the Yield finder, choose 'I hold SOL'. Measured liquid staking rows show '90-day yield, in SOL' under the rate, and the Exit column shows how much money waits in pools to buy the token.",
          picture: { kind: "symbol", icon: "ListBulk", label: "Yield finder, SOL", tone: "brand" },
        },
        {
          say: "You can also lend a liquid staking token. Its row then says 'incl.' followed by a staking figure, because the token keeps growing in SOL while it is lent.",
          picture: { kind: "pair", left: { icon: "Stack2Bulk", label: "Token" }, link: "lent, still grows", right: { icon: "BuildingBankBulk", label: "Lending" } },
        },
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
      terms: ["stakingToken", "yield", "safety"],
    },
    {
      id: "exit",
      title: "Getting your money out",
      minutes: 7,
      summary: "Exit shows how much can leave an option at once; a high yield is no use if you can't get out.",
      panels: [
        {
          say: "A bank doesn't keep all its savers' money in the vault; most of it is lent out. That works because savers rarely all ask for their money on the same day.",
          picture: { kind: "symbol", icon: "BuildingBankBulk", label: "Bank vault" },
        },
        {
          say: "A lending market on Solana, a public network for digital money, works much the same, but in the open. Lenders' money sits in one shared pot, and borrowers draw from it and pay interest, a fee for using it.",
          picture: { kind: "pair", left: { icon: "WalletBulk", label: "You" }, link: "deposit", right: { icon: "BuildingBankBulk", label: "Shared pot" } },
        },
        {
          say: "Exit means getting your money back out, also called withdrawing. You can only withdraw money that is still in the pot, not money that borrowers are holding.",
          picture: { kind: "pair", left: { icon: "BuildingBankBulk", label: "Shared pot" }, link: "withdraw", right: { icon: "WalletBulk", label: "You", tone: "good" } },
        },
        {
          say: "The share of the pot that is lent out is called utilization. At 80% utilization, 80 of every 100 dollars are with borrowers and 20 are free.",
          picture: { kind: "grid", count: 80, caption: "80 of every $100 lent" },
        },
        {
          say: "Why not keep it all in the pot? Only lent money earns interest, so busier markets pay lenders more. Some markets are even run near 95% lent out on purpose.",
          picture: { kind: "symbol", icon: "CirclePercentageBulk", label: "Busy market" },
        },
        {
          say: "Borrowers repay when they choose; their loans have no end date. So the app can't call money back early to pay a lender who wants out.",
          picture: { kind: "symbol", icon: "Clock", label: "No end date" },
        },
        {
          say: "Let me use round numbers. Say a market holds $50M and 80% is lent out. That leaves $10M free, so if your deposit is $5M, all of it could leave right now.",
          picture: {
            kind: "bars",
            items: [
              { label: "Lent out", share: 1, value: "$40M", tone: "warn" },
              { label: "Free", share: 0.25, value: "$10M", tone: "good" },
              { label: "Yours", share: 0.125, value: "$5M", tone: "brand" },
            ],
          },
        },
        {
          say: "Now borrowers take more, until 96% is lent out. Only $2M is free, so $2M of yours could leave and the other $3M has to wait.",
          picture: {
            kind: "bars",
            items: [
              { label: "Lent out", share: 1, value: "$48M", tone: "warn" },
              { label: "Free", share: 0.04, value: "$2M", tone: "good" },
              { label: "Yours", share: 0.1, value: "$5M", tone: "brand" },
            ],
          },
        },
        {
          say: "At 100% utilization, nothing at all is free. Every lender who wants out must wait, however much the market holds in total.",
          picture: { kind: "grid", count: 100, caption: "All of it lent" },
        },
        {
          say: "How does a full market free up? Lending apps usually raise the rate as a market fills. That nudges borrowers to repay and new lenders to add money.",
          picture: { kind: "symbol", icon: "TrendingUpBulk", label: "Rate rises", tone: "brand" },
        },
        {
          say: "Waiting is not the same as losing. Borrowers locked up more than they borrowed, and as they repay or new lenders add money, the pot refills. But you can't choose when.",
          picture: { kind: "symbol", icon: "Clock", label: "Wait in line", tone: "warn" },
        },
        {
          say: "Solwise marks a market Tight when 95% or more is lent out. Our market at 96% gets the badge; at 80%, it had none.",
          picture: { kind: "symbol", icon: "AlertTriangleBulk", label: "Tight", tone: "warn" },
        },
        {
          say: "A vault is a pot whose manager spreads money over several markets. It shows no share lent out, so its Exit says 'Via its markets'.",
          picture: { kind: "pair", left: { icon: "Stack2Bulk", label: "Vault" }, link: "spreads over", right: { icon: "LayoutGridBulk", label: "Markets" } },
        },
        {
          say: "When more people ask to leave a vault than it can pay at once, the rest wait in a queue to withdraw. Its Exit then shows how much is queued, and the badge says Tight.",
          picture: { kind: "symbol", icon: "ListBulk", label: "Queued", tone: "warn" },
        },
        {
          say: "Not every option is a pot. For a token, or digital coin, you hold, getting out means selling it in trading pools, where people swap one coin for another.",
          picture: { kind: "symbol", icon: "ArrowsExchangeBulk", label: "Sell to leave" },
        },
        {
          say: "Each sale moves a pool's price against you. The gap between the price you saw and what you actually get is called slippage.",
          picture: { kind: "symbol", icon: "TrendingDownBulk", label: "Slippage", tone: "warn" },
        },
        {
          say: "Take a simple pool holding 100,000 of a coin and $100,000, so the coin is $1. Selling 1,000 coins gets you about $990, before fees: about 1% slippage.",
          picture: { kind: "coins", from: "$1,000", to: "$990", note: "Small sale", loss: true },
        },
        {
          say: "Sell 10,000 coins into the same pool and you get about $9,091, losing about 9%. The thinner the pool, the more a sale costs you.",
          picture: { kind: "coins", from: "$10,000", to: "$9,091", note: "Big sale", loss: true },
        },
        {
          say: "That's why Solwise's safety score, its 0 to 100% check of a token, counts the money waiting to buy it. For a held token, the Exit column shows that amount, marked 'to sell into'.",
          picture: { kind: "symbol", icon: "MoneybagBulk", label: "To sell into" },
        },
        {
          say: "Watch the other side, too. A pool can look big while holding almost only the coin you want to sell, with little money in it to pay you.",
          picture: {
            kind: "bars",
            items: [
              { label: "Your coin", share: 1, value: "$950k", tone: "warn" },
              { label: "Money", share: 0.05, value: "$50k", tone: "bad" },
            ],
          },
        },
        {
          say: "For a share of a trading pool, Exit says 'Any time': you can take your share out whenever you like, though the coins you get back may have moved in price.",
          picture: { kind: "symbol", icon: "Check", label: "Any time", tone: "good" },
        },
        {
          say: "Size is not exit. The Size column says how much money is in an option; our market holds $50M, yet at 96% lent out only $2M could leave.",
          picture: {
            kind: "bars",
            items: [
              { label: "Size", share: 1, value: "$50M" },
              { label: "Exit", share: 0.04, value: "$2M", tone: "warn" },
            ],
          },
        },
        {
          say: "Many rows also name their platform's TVL, total value locked: all the money in the whole app. That is usually far more than the option's size, and it is not what you can take out.",
          picture: {
            kind: "bars",
            items: [
              { label: "Whole app", share: 1, value: "TVL" },
              { label: "Option", share: 0.2, value: "Size", tone: "brand" },
              { label: "Can leave", share: 0.05, value: "Exit", tone: "good" },
            ],
          },
        },
        {
          say: "Tight doesn't lower the safety score, Solwise's 0 to 100% check of the token, because some markets are built to run nearly full. It does keep a market out of Safe, the Yield finder's strictest filter, which also needs $1M or more free.",
          picture: { kind: "symbol", icon: "ShieldBulk", label: "Tight: not Safe", tone: "warn" },
        },
        {
          say: "If your deposit is small next to what's free, you can leave at once. The bigger it is next to the free amount, the more of it may have to wait.",
          picture: {
            kind: "bars",
            items: [
              { label: "Free now", share: 0.4, value: "$2M", tone: "good" },
              { label: "Small", share: 0.2, value: "$1M", tone: "brand" },
              { label: "Big", share: 1, value: "$5M", tone: "warn" },
            ],
          },
        },
        {
          say: "On the Yield finder, the Exit column shows the dollars free to withdraw, with the share lent out under it, and a Tight badge when it applies. Compare it with what you would put in.",
          picture: { kind: "symbol", icon: "ListBulk", label: "Exit column", tone: "brand" },
        },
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
