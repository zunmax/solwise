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
      minutes: 9,
      summary: "To borrow, you lock tokens as collateral; what you owe is your debt.",
      panels: [
        {
          say: "I like to start with a pawn shop: you hand over a watch and walk out with cash, less than the watch is worth. Pay the cash back plus a fee and the watch is yours again; if you don't, the shop sells it.",
          picture: { kind: "pair", left: { icon: "LockBulk", label: "Your watch" }, link: "for", right: { icon: "CurrencyDollarBulk", label: "Cash loan" } },
        },
        {
          say: "Crypto borrowing uses the same idea: to borrow is to take a loan, money now that you promise to pay back. Instead of a watch, you lock tokens, which are digital coins, and tokens locked to guarantee a loan are called collateral.",
          picture: { kind: "symbol", icon: "LockBulk", label: "Collateral" },
        },
        {
          say: "What you owe is your debt. It starts as the amount you borrowed, and then it grows, because borrowing has a price.",
          picture: { kind: "symbol", icon: "ReceiptDollarBulk", label: "Debt", tone: "warn" },
        },
        {
          say: "That price is interest: an extra amount added to your debt over time. It is quoted as a yearly rate, such as 8% a year, but it is added bit by bit, not all at once.",
          picture: { kind: "grid", count: 8, caption: "8% a year" },
        },
        {
          say: "The lender is not a shop but a lending app such as Kamino or Jupiter Lend: a program on Solana, a public network where crypto apps run. The program follows fixed rules, and nobody checks your credit.",
          picture: { kind: "symbol", icon: "BuildingBankBulk", label: "Lending app" },
        },
        {
          say: "Where does the money come from? Savers deposit tokens into a shared pot to earn interest, and borrowers draw from that pot. Savers get most of the interest borrowers pay, and the app keeps a cut.",
          picture: { kind: "pair", left: { icon: "WalletBulk", label: "Savers" }, link: "fill", right: { icon: "BuildingBankBulk", label: "Shared pot" } },
        },
        {
          say: "I see two big differences from the pawn shop. These loans usually have no due date: they stay open until you repay. And the danger is not the calendar but your collateral's price falling.",
          picture: { kind: "symbol", icon: "Clock", label: "No due date" },
        },
        {
          say: "Why borrow instead of selling? Say you need dollars but want to keep your SOL, Solana's own coin. Borrowing gets you dollars now, and the SOL stays yours, locked, until you repay.",
          picture: { kind: "pair", left: { icon: "LockBulk", label: "Keep SOL" }, link: "and get", right: { icon: "CurrencyDollarBulk", label: "Dollars" } },
        },
        {
          say: "The program cannot chase you if you walk away, and prices can fall fast. So it lends you less than you lock, and that gap protects the savers.",
          picture: { kind: "symbol", icon: "ShieldBulk", label: "Safety gap" },
        },
        {
          say: "I'll follow one example. SOL costs $100, and you lock 100 SOL, worth $10,000. You want to borrow USDC, a token built to stay worth $1, so it works like dollars.",
          picture: { kind: "symbol", icon: "WalletBulk", label: "$10,000 of SOL" },
        },
        {
          say: "The most you may borrow is set by the max LTV. LTV means loan-to-value: your debt as a share of your collateral's value. Say the max LTV for SOL is 70%.",
          picture: { kind: "grid", count: 70, caption: "Max LTV 70%" },
        },
        {
          say: "70% of $10,000 is $7,000, so $7,000 is the most you can borrow. You choose to borrow less: $5,000 of USDC.",
          picture: {
            kind: "bars",
            items: [
              { label: "Locked", share: 1, value: "$10,000" },
              { label: "Max borrow", share: 0.7, value: "$7,000", tone: "brand" },
            ],
          },
        },
        {
          say: "Your debt is now $5,000. Your LTV is $5,000 ÷ $10,000 = 50%, well under the 70% limit. The $5,000 of USDC is yours to use.",
          picture: {
            kind: "bars",
            items: [
              { label: "Locked", share: 1, value: "$10,000" },
              { label: "Max borrow", share: 0.7, value: "$7,000", tone: "brand" },
              { label: "Your debt", share: 0.5, value: "$5,000", tone: "warn" },
            ],
          },
        },
        {
          say: "The lender has a second, higher line too: the liquidation limit, say 75%. If your debt passes 75% of your collateral's value, part of your collateral can be taken, which is called liquidation.",
          picture: {
            kind: "bars",
            items: [
              { label: "Max LTV", share: 0.7, value: "70%", tone: "brand" },
              { label: "Liq. limit", share: 0.75, value: "75%", tone: "warn" },
            ],
          },
        },
        {
          say: "Why two lines? The max LTV only stops you borrowing more. The liquidation limit is the one that can cost you collateral, and the gap from 70% to 75% means a fresh loan is not taken the moment it opens.",
          picture: { kind: "symbol", icon: "ScaleBulk", label: "Two lines" },
        },
        {
          say: "Now, who sets your interest rate? No banker does. The app's code holds a rate rule, set by the people who run the app, and the program applies it by itself.",
          picture: { kind: "symbol", icon: "ListBulk", label: "Rate rule" },
        },
        {
          say: "The rule looks at utilization, the share of the shared pot that is lent out. If the pot holds $1,000,000 and borrowers have taken $500,000, utilization is 50%.",
          picture: { kind: "grid", count: 50, caption: "50% lent out" },
        },
        {
          say: "When most of the pot is lent out, savers struggle to withdraw. So the rule usually raises the rate as utilization climbs, often steeply near the top, to push borrowers to repay and draw in new savers.",
          picture: { kind: "symbol", icon: "TrendingUpBulk", label: "Rate climbs", tone: "warn" },
        },
        {
          say: "Say this pot charges 8% a year at 50% utilization. If a rush of borrowers takes it to 95%, the rule might charge 30% a year instead.",
          picture: {
            kind: "bars",
            items: [
              { label: "At 50%", share: 0.27, value: "8%", tone: "good" },
              { label: "At 95%", share: 1, value: "30%", tone: "bad" },
            ],
          },
        },
        {
          say: "So your rate is variable, not fixed: it can change at any moment, and nobody asks you first. The rate you saw when you borrowed is not a promise.",
          picture: { kind: "symbol", icon: "Activity", label: "Variable rate", tone: "warn" },
        },
        {
          say: "On your $5,000, 8% a year adds about $33 a month. At 30% a year, it adds $125 a month, almost four times as much, for the same loan.",
          picture: {
            kind: "bars",
            items: [
              { label: "At 8%", share: 0.27, value: "$33", tone: "good" },
              { label: "At 30%", share: 1, value: "$125", tone: "bad" },
            ],
          },
        },
        {
          say: "Interest piles up while you wait. If the rate stayed at 8% for a year, your debt would grow from $5,000 to about $5,400, and your LTV from 50% to 54%.",
          picture: {
            kind: "bars",
            items: [
              { label: "Debt now", share: 0.93, value: "$5,000", tone: "warn" },
              { label: "In a year", share: 1, value: "$5,400", tone: "bad" },
            ],
          },
        },
        {
          say: "Now SOL's price falls 20%, to $80. Your 100 SOL is worth $8,000, but you still owe $5,000, so your LTV climbs to 62.5%.",
          picture: { kind: "coins", from: "$10,000", to: "$8,000", note: "SOL −20%", loss: true },
        },
        {
          say: "The most you could borrow shrinks too, because the 70% now applies to $8,000 instead of $10,000. Your room to borrow more gets much smaller.",
          picture: { kind: "symbol", icon: "TrendingDownBulk", label: "Less room", tone: "warn" },
        },
        {
          say: "A common mistake is treating the max as safe. Borrow the full $7,000, and your debt passes the 75% line once your SOL is worth under $9,333, a fall of only about 7%.",
          picture: { kind: "meter", zones: "health", share: 0.42, caption: "Too close" },
        },
        {
          say: "Another mistake is thinking you sold your SOL, but you did not. If SOL rises, your collateral is worth more and comes back to you once you repay; if it falls, that loss is yours too.",
          picture: { kind: "symbol", icon: "TrendingUpBulk", label: "Still yours" },
        },
        {
          say: "A third is thinking a loan costs only its interest. If part of your collateral is taken in a liquidation, that loss can be far bigger than a year of interest.",
          picture: { kind: "symbol", icon: "AlertTriangleBulk", label: "Bigger cost", tone: "warn" },
        },
        {
          say: "Open Loans on Solwise and paste a wallet's address, its public account number. I list that wallet's loans on Kamino and Jupiter Lend, the two lenders I read.",
          picture: { kind: "symbol", icon: "LayoutDashboardBulk", label: "Loans page" },
        },
        {
          say: "The Collateral card adds up everything the wallet has locked, and the Debt card what it owes. A tag shows the debt as a share of the collateral, which would be 50% in my example.",
          picture: { kind: "pair", left: { icon: "CurrencyDollarBulk", label: "Collateral" }, link: "vs", right: { icon: "ReceiptDollarBulk", label: "Debt" } },
        },
        {
          say: "Each loan card lists its Collateral and Debt with the token names, such as SOL and USDC. Debt is counted the way each lender counts it, so on Kamino it can be higher than its market value.",
          picture: { kind: "symbol", icon: "ListBulk", label: "Loan card" },
        },
        {
          say: "Each card also says where the loan is kept. A Kamino loan has its own Loan account on Solana, with a button to copy its address; a Jupiter Lend loan shows its position number in its vault.",
          picture: { kind: "symbol", icon: "Copy", label: "Loan account" },
        },
        {
          say: "The Loans page does not show the max LTV or your interest rate. Check those in the lender's own app, where the loan was made.",
          picture: { kind: "symbol", icon: "InfoCircle", label: "Not shown here" },
        },
      ],
      playground: { kind: "health", mode: "borrow" },
      quiz: [
        {
          question: "You lock $2,000 and the max LTV is 50%. What's the most you can borrow?",
          options: ["$1,000", "$2,000", "$500"],
          answer: 0,
          why: "50% of $2,000 is $1,000.",
        },
        {
          question: "Your collateral's price falls. What happens to your loan?",
          options: ["It gets riskier", "It gets safer"],
          answer: 0,
          why: "Less collateral behind the same debt means less room before liquidation.",
        },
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
      minutes: 9,
      summary: "Health compares what you locked with what you owe; below 1 the loan can be liquidated.",
      panels: [
        {
          say: "A pawn shop values your watch once, at the counter. A crypto loan is different: the price of what you locked changes all day, so the lender keeps checking the loan again and again.",
          picture: { kind: "symbol", icon: "Clock", label: "Checked nonstop" },
        },
        {
          say: "A quick recap. Collateral is the tokens, or digital coins, you lock so you can borrow, and debt is what you owe. Interest, the price of borrowing, makes the debt grow over time.",
          picture: { kind: "pair", left: { icon: "LockBulk", label: "Collateral" }, link: "backs", right: { icon: "ReceiptDollarBulk", label: "Debt" } },
        },
        {
          say: "Health is one number that says how safe a loan is, and higher is safer. Below 1, part of your collateral can be taken to pay down the debt, which is called liquidation.",
          picture: { kind: "symbol", icon: "Activity", label: "Health", tone: "good" },
        },
        {
          say: "To get health, the lender does not count all of your collateral. It counts a share called the liquidation limit, also called the liquidation threshold. At a 75% limit, $10,000 of collateral counts as $7,500.",
          picture: { kind: "pair", left: { icon: "LockBulk", label: "$10,000" }, link: "× 75%", right: { icon: "Check", label: "$7,500 counted" } },
        },
        {
          say: "Why count less than the full value? Prices can keep falling while a debt is being cleared. The 25% the lender leaves out is a buffer that helps protect its savers, the people whose money was lent.",
          picture: { kind: "grid", count: 75, caption: "75% counted" },
        },
        {
          say: "The liquidation limit sits a little above the max LTV, the most you may borrow as a share of your collateral. The max LTV is checked when you borrow or take collateral out; the liquidation limit, all the time.",
          picture: {
            kind: "bars",
            items: [
              { label: "Max LTV", share: 0.7, value: "70%", tone: "brand" },
              { label: "Liq. limit", share: 0.75, value: "75%", tone: "warn" },
            ],
          },
        },
        {
          say: "That gap is on purpose. Borrow right up to a 70% max, and health starts at 75% ÷ 70%, about 1.07: above 1, but only just.",
          picture: { kind: "meter", zones: "health", share: 0.42, caption: "Health 1.07" },
        },
        {
          say: "The formula is: health = collateral × liquidation limit ÷ debt. In my example, you locked 100 SOL, Solana's coin, at $100, so $10,000. You borrowed $5,000 of USDC, a token built to stay at $1.",
          picture: { kind: "symbol", icon: "ScaleBulk", label: "Counted ÷ debt" },
        },
        {
          say: "$10,000 × 75% = $7,500 counted, and $7,500 ÷ $5,000 = 1.5. I read that as: your counted collateral is one and a half times your debt.",
          picture: { kind: "meter", zones: "health", share: 0.76, caption: "Health 1.5" },
        },
        {
          say: "At health 1, the counted collateral equals the debt. Below 1, it is smaller than the debt, and that is where liquidation can start.",
          picture: { kind: "meter", zones: "health", share: 0.35, caption: "Health 1" },
        },
        {
          say: `On Solwise I give health a label: ${COMFORTABLE_HEALTH} and up is Healthy, ${AT_RISK_HEALTH} up to ${COMFORTABLE_HEALTH} is Watch, and 1 up to ${AT_RISK_HEALTH} is At risk. Below 1, the label is Liquidation.`,
          picture: { kind: "meter", zones: "health", share: 0.4, caption: `At risk under ${AT_RISK_HEALTH}` },
        },
        {
          say: "Now SOL's price falls 20%, so your SOL is worth $8,000 and counts as $6,000. $6,000 ÷ $5,000 = 1.2: you did nothing, yet the loan slid from Healthy to Watch.",
          picture: { kind: "meter", zones: "health", share: 0.53, caption: "Health 1.2" },
        },
        {
          say: "If SOL falls 30% from the start, health is $7,000 × 75% ÷ $5,000 = 1.05, At risk. After a 40% fall, it is $6,000 × 75% ÷ $5,000 = 0.9, below 1.",
          picture: { kind: "coins", from: "$10,000", to: "$6,000", note: "SOL −40%", loss: true },
        },
        {
          say: "Interest moves health too. If your debt grows to $5,400 while SOL stays at $100, health is $7,500 ÷ $5,400, about 1.39. Health drifts down even when prices are calm.",
          picture: {
            kind: "bars",
            items: [
              { label: "Debt now", share: 0.93, value: "$5,000", tone: "warn" },
              { label: "Later", share: 1, value: "$5,400", tone: "bad" },
            ],
          },
        },
        {
          say: "A common mix-up: health 1.5 does not mean SOL can fall 50%. It can fall only about 33% before health hits 1, because the fall that reaches 1 is 1 − 1 ÷ health.",
          picture: { kind: "symbol", icon: "AlertTriangleBulk", label: "Not 50%", tone: "warn" },
        },
        {
          say: "For one coin like SOL against dollars, that gives a liquidation price: today's price ÷ health. $100 ÷ 1.5 is about $66.67.",
          picture: {
            kind: "bars",
            items: [
              { label: "SOL today", share: 1, value: "$100" },
              { label: "Line at 1", share: 0.67, value: "$66.67", tone: "bad" },
            ],
          },
        },
        {
          say: "It can also work the other way round. If you locked dollar tokens and borrowed SOL, a rise in SOL's price lowers health, because your debt is now worth more.",
          picture: { kind: "symbol", icon: "TrendingUpBulk", label: "Debt rising", tone: "warn" },
        },
        {
          say: "But which SOL price does the lender use? A program on Solana cannot look at a website. It reads prices that a price feed posts onto the network.",
          picture: { kind: "pair", left: { icon: "ChartLineBulk", label: "Price feed" }, link: "posts to", right: { icon: "BuildingBankBulk", label: "Lender" } },
        },
        {
          say: "That price feed is called an oracle: a service that brings outside facts, here prices, onto the network so programs can use them. The lender's health check trusts the oracle's price.",
          picture: { kind: "symbol", icon: "Search", label: "Oracle" },
        },
        {
          say: "The oracle's price can differ from the one in your trading app, an app where people buy and sell tokens. It may update at its own pace, mix several sources, or work a token's price out another way.",
          picture: { kind: "symbol", icon: "ArrowsExchangeBulk", label: "Prices can differ" },
        },
        {
          say: "Say your trading app shows SOL at $81 while the oracle says $80. Your health is worked out at $80: $8,000 × 75% ÷ $5,000 = 1.2, not the 1.215 the app's price suggests.",
          picture: { kind: "pair", left: { icon: "ChartLineBulk", label: "App $81" }, link: "vs", right: { icon: "BuildingBankBulk", label: "Oracle $80" } },
        },
        {
          say: "Some lenders price your collateral straight in the borrowed token, such as SOL measured in USDC. Then the borrowed token's own price moving, even off $1, does not change the health they show.",
          picture: { kind: "pair", left: { icon: "LockBulk", label: "SOL" }, link: "priced in", right: { icon: "CurrencyDollarBulk", label: "USDC" } },
        },
        {
          say: "Now a risk from the collateral itself. Some tokens are built to track a target, as USDC tracks $1. That target is called a peg, and slipping away from it is called a depeg.",
          picture: { kind: "range", inside: true, caption: "Near its peg" },
        },
        {
          say: "A liquid staking token is one of these. It stands for SOL that is staked, meaning put to work helping run Solana for a reward, and it tracks that SOL's value.",
          picture: { kind: "symbol", icon: "Stack2Bulk", label: "Staking token" },
        },
        {
          say: "Say you lock $10,000 of a liquid staking token, borrow $8,000 of SOL, and the limit is 90%, as lenders sometimes allow for tokens that move together. Health is $9,000 ÷ $8,000 = 1.125.",
          picture: { kind: "meter", zones: "health", share: 0.47, caption: "Health 1.125" },
        },
        {
          say: "If SOL rises or falls, both sides move together and health barely changes. That feels safe, but the danger is the gap between the two tokens.",
          picture: { kind: "symbol", icon: "ScaleBulk", label: "Moving together" },
        },
        {
          say: "Now the staking token slips 12% below its usual value while SOL is calm. $8,800 × 90% = $7,920, and $7,920 ÷ $8,000 = 0.99: below 1, so liquidation can start.",
          picture: { kind: "range", inside: false, caption: "Slipped 12%" },
        },
        {
          say: "This only bites if the lender's oracle follows the token's market price. Some lenders price a staking token from its stake pool, the program holding the staked SOL behind it, and then a market slip does not show in health.",
          picture: { kind: "symbol", icon: "InfoCircle", label: "Depends on oracle" },
        },
        {
          say: "A dollar token used as collateral can slip the same way. Lock $10,000 of one and borrow $5,000 at a 75% limit; if it slips to $0.90, health falls from 1.5 to $9,000 × 75% ÷ $5,000 = 1.35.",
          picture: { kind: "coins", from: "$10,000", to: "$9,000", note: "$1 → $0.90", loss: true },
        },
        {
          say: "On Solwise's Loans page, the Loan health card shows the lowest health among a wallet's loans, with its label. Each loan card shows its own health, its label, and a bar with a mark at 1.",
          picture: { kind: "symbol", icon: "LayoutDashboardBulk", label: "Loan health" },
        },
        {
          say: "Each loan card also shows Liquidation at, which is the liquidation limit. I work out health with each lender's own prices, because those are the prices that decide liquidation.",
          picture: { kind: "pair", left: { icon: "BuildingBankBulk", label: "Lender prices" }, link: "decide", right: { icon: "Activity", label: "Health" } },
        },
        {
          say: "When a lender prices the collateral straight in the borrowed token, the card adds a note: a change in that token's own price does not change this health.",
          picture: { kind: "symbol", icon: "InfoCircle", label: "Card note" },
        },
      ],
      playground: { kind: "health", mode: "drop" },
      quiz: [
        {
          question: "Collateral $6,000, liquidation limit 80%, debt $4,000. What is the health?",
          options: ["1.2", "1.5", "0.8"],
          answer: 0,
          why: "$6,000 × 80% = $4,800, and $4,800 ÷ $4,000 = 1.2.",
        },
        {
          question: "You have three loans. Which health does the Loan health card on the Loans page show?",
          options: ["The lowest", "The highest", "The average"],
          answer: 0,
          why: "The lowest health is the loan in the most danger.",
        },
      ],
      practice: {
        question: "Collateral is $12,000, the liquidation limit is 75%, and the debt is $6,000. What is the health?",
        answer: { kind: "number", value: 1.5, unit: "" },
        hints: ["Health is collateral × liquidation limit ÷ debt.", "$12,000 × 75% = $9,000.", "Now divide $9,000 by the $6,000 debt."],
        solution: "$9,000 ÷ $6,000 = 1.5: Healthy.",
        nearMiss: [{ value: 2, message: "$12,000 ÷ $6,000 forgets the 75% liquidation limit. Count only $9,000." }],
      },
      section: { label: "Loans", href: "/wallet?section=loans" },
      terms: ["health", "liquidationLimit", "collateral", "debt"],
    },
    {
      id: "liquidation",
      title: "Liquidation",
      minutes: 9,
      summary: "When health falls below 1, a bot repays part of your debt and takes some of your collateral at a discount.",
      panels: [
        {
          say: "Back to the pawn shop. If you miss the due date, the shop keeps your watch and sells it. The whole watch goes, and the trigger is the calendar.",
          picture: { kind: "pair", left: { icon: "Clock", label: "Due date" }, link: "loses", right: { icon: "LockBulk", label: "Whole watch", tone: "bad" } },
        },
        {
          say: "A crypto loan usually has no due date, so the trigger is price. When your collateral, the tokens you locked, loses too much value, part of it can be taken to pay down your debt, what you owe.",
          picture: { kind: "symbol", icon: "TrendingDownBulk", label: "Price trigger", tone: "bad" },
        },
        {
          say: "That is liquidation, and it can start when health falls below 1. Health is collateral × liquidation limit ÷ debt, and the liquidation limit is the share of your collateral the lender counts, such as 75%.",
          picture: { kind: "meter", zones: "health", share: 0.3, caption: "Below 1" },
        },
        {
          say: "Below 1, the counted collateral is worth less than the debt, so the room the lender demands has run out. Nobody at the lender presses a button: outsiders run bots, automatic programs that watch every loan.",
          picture: { kind: "pair", left: { icon: "Activity", label: "Bots" }, link: "watch", right: { icon: "ListBulk", label: "Every loan" } },
        },
        {
          say: "A bot repays part of your debt with its own money and takes some of your collateral, worth a bit more than it repaid. That extra is its reward, called the liquidation penalty or bonus: in effect, the bot gets your collateral at a discount.",
          picture: { kind: "slice", main: "Collateral", cut: "Bonus" },
        },
        {
          say: "Usually the bot does not clear the whole loan in one go. It repays only part of the debt, which is called a partial liquidation, and how much it may repay at once differs by lender.",
          picture: { kind: "grid", count: 20, caption: "Part at a time" },
        },
        {
          say: "Why does this exist? Lending apps lend to strangers with no credit check, so liquidation helps protect the savers who supplied the money, and the bonus pays bots to act fast.",
          picture: { kind: "symbol", icon: "ShieldBulk", label: "Protects savers" },
        },
        {
          say: "My example: you locked 100 SOL, Solana's coin, at $100, so $10,000. You borrowed $5,000 of USDC, a token built to stay at $1. At a 75% limit, health is $7,500 ÷ $5,000 = 1.5.",
          picture: { kind: "meter", zones: "health", share: 0.76, caption: "Health 1.5" },
        },
        {
          say: "Health hits 1 when your SOL is worth $5,000 ÷ 75%, about $6,667. That is SOL at about $66.67, a fall of about 33% from $100.",
          picture: {
            kind: "bars",
            items: [
              { label: "SOL today", share: 1, value: "$100" },
              { label: "Line at 1", share: 0.67, value: "$66.67", tone: "bad" },
            ],
          },
        },
        {
          say: "Now SOL drops 36%, to $64. Your SOL is worth $6,400 and counts as $4,800. $4,800 ÷ $5,000 = 0.96, below 1.",
          picture: { kind: "coins", from: "$10,000", to: "$6,400", note: "SOL −36%", loss: true },
        },
        {
          say: "Say the bonus is 5%; it differs by lender. A bot repays $1,000 of your debt and takes $1,050 of your SOL in return.",
          picture: { kind: "pair", left: { icon: "Activity", label: "Repays $1,000" }, link: "takes", right: { icon: "LockBulk", label: "$1,050 SOL", tone: "bad" } },
        },
        {
          say: "Step by step: your debt drops from $5,000 to $4,000. Then $1,050 of SOL, about 16.4 SOL at $64, leaves your collateral, which drops from $6,400 to $5,350.",
          picture: {
            kind: "bars",
            items: [
              { label: "SOL left", share: 1, value: "$5,350", tone: "warn" },
              { label: "Debt left", share: 0.75, value: "$4,000", tone: "bad" },
            ],
          },
        },
        {
          say: "Afterwards, health is $5,350 × 75% ÷ $4,000, about 1.00. You are only just above the line, and a further dip lets bots step in again.",
          picture: { kind: "meter", zones: "health", share: 0.36, caption: "About 1.00" },
        },
        {
          say: "If SOL keeps sliding, bots can repeat this, and every round costs you another bonus. A long slide can mean round after round.",
          picture: { kind: "symbol", icon: "FlameBulk", label: "Round after round", tone: "bad" },
        },
        {
          say: "In this round, $1,050 of your SOL paid $1,000 of your debt, so $50 went to the bot. That looks small, but the bigger cost comes next.",
          picture: { kind: "slice", main: "$1,050 of SOL", cut: "$50 bonus" },
        },
        {
          say: "A liquidation is final. If SOL climbs back to $100, the 16.4 SOL that was taken would be worth about $1,640, and it does not come back to you.",
          picture: { kind: "symbol", icon: "X", label: "Can't undo", tone: "bad" },
        },
        {
          say: "Being right later does not help. The program checks the price now, not where it ends up next week, so a dip that recovers still counts if health was below 1 during it.",
          picture: { kind: "symbol", icon: "Clock", label: "Now, not later" },
        },
        {
          say: "Prices can fall fast, at night or at the weekend, because crypto trades all the time. A sharp dip lasting minutes can be enough, if the lender's oracle, its price feed, picks it up.",
          picture: { kind: "dots", caption: "Prices jump" },
        },
        {
          say: "Some borrowers raise this risk themselves by looping. They borrow dollars, buy more of the same coin, lock it as extra collateral, and borrow again.",
          picture: { kind: "symbol", icon: "ArrowsExchangeBulk", label: "Looping" },
        },
        {
          say: "Start with your own 100 SOL at $100, worth $10,000. Borrow $7,000 of USDC, buy 70 SOL and lock them: now 170 SOL is locked against $7,000 of debt.",
          picture: { kind: "coins", from: "100 SOL", to: "170 SOL", note: "Round 1" },
        },
        {
          say: "Borrow $3,000 more, buy 30 SOL and lock them too. You end with 200 SOL, worth $20,000, against $10,000 of debt, and health is $20,000 × 75% ÷ $10,000 = 1.5.",
          picture: {
            kind: "bars",
            items: [
              { label: "SOL locked", share: 1, value: "$20,000", tone: "brand" },
              { label: "Debt", share: 0.5, value: "$10,000", tone: "warn" },
            ],
          },
        },
        {
          say: "Your own money is still $10,000: $20,000 of SOL minus $10,000 of debt. But you now hold twice as much SOL, called 2× exposure, so every price move hits you twice as hard.",
          picture: { kind: "symbol", icon: "ScaleBulk", label: "2× exposure" },
        },
        {
          say: "If SOL rises 20%, your SOL is worth $24,000, and $24,000 − $10,000 leaves you $14,000. That is up 40%, not 20%.",
          picture: { kind: "coins", from: "$10,000", to: "$14,000", note: "SOL +20%" },
        },
        {
          say: "If SOL falls 20%, it is worth $16,000, and $16,000 − $10,000 leaves $6,000, down 40%. Health falls from 1.5 to $16,000 × 75% ÷ $10,000 = 1.2.",
          picture: { kind: "coins", from: "$10,000", to: "$6,000", note: "SOL −20%", loss: true },
        },
        {
          say: "Just holding 100 SOL can never be liquidated. After round one, the loop's liquidation price was about $54.90; round two pulled it up to about $66.67, only a 33% fall away.",
          picture: {
            kind: "bars",
            items: [
              { label: "Round 1", share: 0.82, value: "$54.90", tone: "warn" },
              { label: "Round 2", share: 1, value: "$66.67", tone: "bad" },
            ],
          },
        },
        {
          say: "The loop also costs money: interest, the price of borrowing, on $10,000, about $800 a year at 8%, plus a small fee on every swap. A swap means exchanging one token for another.",
          picture: { kind: "symbol", icon: "ReceiptDollarBulk", label: "Loop costs", tone: "warn" },
        },
        {
          say: "Kamino groups some positions as Multiply and Leverage, which are often built by looping like this. I list those with Kamino's other loans, so they get a health number too.",
          picture: { kind: "symbol", icon: "Stack2Bulk", label: "Multiply" },
        },
        {
          say: "A common mistake is thinking liquidation takes everything; usually only part goes, as in my example. Another is thinking it starts at the max LTV, the most you may borrow, when it starts once health falls below 1.",
          picture: { kind: "symbol", icon: "AlertTriangleBulk", label: "Not everything", tone: "warn" },
        },
        {
          say: "So the gap above 1 matters. At health 1.5, SOL can fall about 33% before liquidation. At 1.1, it can fall only about 9%.",
          picture: {
            kind: "bars",
            items: [
              { label: "Health 1.5", share: 0.33, value: "−33%", tone: "good" },
              { label: "Health 1.1", share: 0.09, value: "−9%", tone: "bad" },
            ],
          },
        },
        {
          say: "On Solwise's Loans page, a card for USDC borrowed against SOL names the price where liquidation starts, about $66.67 for my starting loan, and how far below today's price that is.",
          picture: { kind: "symbol", icon: "LayoutDashboardBulk", label: "Liquidation price" },
        },
        {
          say: "If you locked dollar tokens and borrowed SOL, the card flips it: it names the price SOL would have to rise above to start liquidation.",
          picture: { kind: "symbol", icon: "TrendingUpBulk", label: "Rises above", tone: "warn" },
        },
        {
          say: "When one coin decides the loan, the card also lists its worst 1, 7 and 30-day moves of the past year, from daily prices, marking each Would have held or Would have been liquidated. A move within one day can have gone further.",
          picture: { kind: "dots", caption: "Worst moves" },
        },
        {
          say: "When no single coin decides the loan, the card instead says how much value the collateral can lose against the debt before liquidation: about 33% at health 1.5.",
          picture: { kind: "grid", count: 33, caption: "Can lose 33%" },
        },
        {
          say: "If health is already below 1, the card says the loan is at or below liquidation, and its badge reads Liquidation.",
          picture: { kind: "meter", zones: "health", share: 0.25, caption: "Liquidation" },
        },
      ],
      playground: { kind: "health", mode: "liquidation" },
      quiz: [
        {
          question: "Your health is 0.95. What can happen?",
          options: ["Part of your collateral can be taken", "Nothing yet", "Your debt disappears"],
          answer: 0,
          why: "Below 1, a bot can repay part of your debt and take some of your collateral.",
        },
        {
          question: "Prices recover after a liquidation. Do you get the taken collateral back?",
          options: ["No", "Yes"],
          answer: 0,
          why: "What was taken stays taken. A liquidation can't be undone.",
        },
      ],
      practice: {
        question: "Your collateral is $10,000 with a 75% liquidation limit. How much debt puts health at exactly 1?",
        answer: { kind: "number", value: 7500, unit: "$" },
        hints: ["At health 1, the counted collateral equals the debt.", "Counted collateral is $10,000 × 75%.", "That's $7,500, so a $7,500 debt gives health 1."],
        solution: "$10,000 × 75% = $7,500. A debt of $7,500 puts health at exactly 1.",
        nearMiss: [{ value: 10000, message: "The lender counts only 75% of your collateral." }],
      },
      section: { label: "Loans", href: "/wallet?section=loans" },
      terms: ["liquidation", "health", "liquidationLimit"],
    },
    {
      id: "staying-safe",
      title: "Keeping a loan safe",
      minutes: 7,
      summary: `Repay a little or add collateral to lift health back to ${COMFORTABLE_HEALTH}; Solwise shows how much to repay.`,
      panels: [
        {
          say: "With a pawn shop loan, your one job is to remember the due date. With a crypto loan, the job is to keep enough room above the liquidation line, because prices move every day.",
          picture: { kind: "symbol", icon: "ShieldBulk", label: "Keep room" },
        },
        {
          say: "A recap: collateral is the tokens, or digital coins, you locked, and debt is what you owe. Health is collateral × liquidation limit ÷ debt, where the limit is the share of collateral the lender counts.",
          picture: { kind: "symbol", icon: "ScaleBulk", label: "Health recap" },
        },
        {
          say: "Below 1, bots, which are automatic programs, can repay part of your debt and take some of your collateral, worth a bit more than they repaid. That is liquidation, and it cannot be undone.",
          picture: { kind: "meter", zones: "health", share: 0.3, caption: "Below 1" },
        },
        {
          say: "Our example: 100 SOL, Solana's coin, locked at $100, so $10,000, with a 75% limit. You owe $5,000 of USDC, a token built to stay at $1. Health starts at $7,500 ÷ $5,000 = 1.5.",
          picture: { kind: "meter", zones: "health", share: 0.76, caption: "Start: 1.5" },
        },
        {
          say: "Then SOL's price falls 20%, to $80, so your SOL is worth $8,000 and counts as $6,000. $6,000 ÷ $5,000 = 1.2, which I label Watch, and a further fall of about 17% would reach 1.",
          picture: { kind: "meter", zones: "health", share: 0.53, caption: "Health 1.2" },
        },
        {
          say: "Health is a fraction: counted collateral on top, debt underneath. To raise it, you can shrink the bottom by repaying debt, or grow the top by adding collateral.",
          picture: { kind: "symbol", icon: "BulbBulk", label: "Two fixes", tone: "brand" },
        },
        {
          say: "To repay is to send some of the borrowed token, here USDC, back to the lending app. Every dollar you repay comes straight off your debt.",
          picture: { kind: "pair", left: { icon: "WalletBulk", label: "Your USDC" }, link: "repay", right: { icon: "BuildingBankBulk", label: "Lending app" } },
        },
        {
          say: "I work it out like this: to reach 1.5, your debt can be at most $6,000 ÷ 1.5 = $4,000. You owe $5,000, so you repay $1,000, and health becomes $6,000 ÷ $4,000 = 1.5.",
          picture: {
            kind: "bars",
            items: [
              { label: "Debt now", share: 1, value: "$5,000", tone: "warn" },
              { label: "After repay", share: 0.8, value: "$4,000", tone: "good" },
            ],
          },
        },
        {
          say: "To add collateral is to lock more tokens. For 1.5 with $5,000 of debt, you need $7,500 counted, so $10,000 of SOL. You have $8,000, so you add $2,000, which is 25 SOL at $80.",
          picture: { kind: "pair", left: { icon: "LockBulk", label: "+25 SOL" }, link: "add", right: { icon: "Activity", label: "Health 1.5", tone: "good" } },
        },
        {
          say: "Here, $1,000 repaid does the same as $2,000 of SOL added. Adding SOL also means more of your money drops in value if SOL keeps falling.",
          picture: {
            kind: "bars",
            items: [
              { label: "Repay", share: 0.5, value: "$1,000", tone: "good" },
              { label: "Add SOL", share: 1, value: "$2,000", tone: "brand" },
            ],
          },
        },
        {
          say: "The opposite holds too: borrowing more or taking collateral out lowers health. Taking $2,000 of SOL out at the start would drop it from 1.5 to $8,000 × 75% ÷ $5,000 = 1.2.",
          picture: { kind: "coins", from: "$10,000", to: "$8,000", note: "Take out", loss: true },
        },
        {
          say: "Health also slips on its own, because interest, the price of borrowing, keeps adding to your debt. Interest is then charged on that bigger debt too, which is called compounding.",
          picture: { kind: "symbol", icon: "ReceiptDollarBulk", label: "Debt creeps up", tone: "warn" },
        },
        {
          say: "Say you repaid down to $4,000 at health 1.5, with SOL at $80. A year at 8%, with compounding, takes the debt to about $4,330, and health to $6,000 ÷ $4,330, about 1.39.",
          picture: {
            kind: "bars",
            items: [
              { label: "Debt now", share: 0.92, value: "$4,000", tone: "warn" },
              { label: "In a year", share: 1, value: "$4,330", tone: "bad" },
            ],
          },
        },
        {
          say: "Rates are variable, not fixed. If borrowers take most of the savers' money in the app and the rate jumps to 30% a year, a month adds $100 to that $4,000 instead of about $27.",
          picture: {
            kind: "bars",
            items: [
              { label: "At 8%", share: 0.27, value: "$27", tone: "good" },
              { label: "At 30%", share: 1, value: "$100", tone: "bad" },
            ],
          },
        },
        {
          say: "Repaying in part lowers the debt, but your collateral stays locked and interest keeps running on what is left.",
          picture: { kind: "symbol", icon: "LockBulk", label: "Still locked" },
        },
        {
          say: "Repaying in full sets the debt to zero. With no debt there is nothing to liquidate, and you can take all of your collateral back out.",
          picture: { kind: "symbol", icon: "Check", label: "Paid off", tone: "good" },
        },
        {
          say: "Interest is added every moment, so an amount you typed a minute ago can leave a few cents owed. Lending apps often offer a way to repay everything at once.",
          picture: { kind: "symbol", icon: "Clock", label: "Cents left over" },
        },
        {
          say: "Fixing a loan takes money you have ready, such as spare USDC or SOL. On a fast fall, the price can cross the line before you act.",
          picture: { kind: "symbol", icon: "TrendingDownBulk", label: "Fast falls", tone: "bad" },
        },
        {
          say: "Health can fall while SOL looks calm. Interest piles up, the rate can jump, and the oracle, the lender's price feed, can show a lower price than the app where you buy and sell.",
          picture: { kind: "symbol", icon: "Activity", label: "Quiet slips", tone: "warn" },
        },
        {
          say: "Collateral can also slip off its peg, the price it is built to track, as a dollar token or a token standing for staked SOL can. That lowers health without SOL moving at all.",
          picture: { kind: "range", inside: false, caption: "Off its peg" },
        },
        {
          say: "A common mistake: thinking a loan that was safe this morning is still safe now. Health changes whenever prices or the debt change, even if you do nothing.",
          picture: { kind: "symbol", icon: "Clock", label: "Changes all day" },
        },
        {
          say: "Another is adding more of a falling coin and feeling safe. It lifts health today, but if SOL keeps falling, the new SOL falls with it.",
          picture: { kind: "symbol", icon: "AlertTriangleBulk", label: "Same coin", tone: "warn" },
        },
        {
          say: `On Solwise's Loans page, a loan below ${COMFORTABLE_HEALTH} shows a row, Repay to reach ${COMFORTABLE_HEALTH}, with a dollar amount. It is the same sum, debt minus counted collateral ÷ ${COMFORTABLE_HEALTH}, in real dollars of the token you owe.`,
          picture: { kind: "symbol", icon: "ReceiptDollarBulk", label: `Repay to ${COMFORTABLE_HEALTH}`, tone: "brand" },
        },
        {
          say: `In my example at health 1.2, the row says $1,000. At ${COMFORTABLE_HEALTH} or above, the row is not shown at all.`,
          picture: { kind: "bars", items: [{ label: "Repay", share: 1, value: "$1,000", tone: "brand" }] },
        },
        {
          say: "Each card also has a slider that asks what health would be if SOL fell by, say, 20%. From health 1.5, it shows 1.2 and the label Watch.",
          picture: { kind: "meter", zones: "health", share: 0.53, caption: "1.5 → 1.2" },
        },
        {
          say: "A fully repaid loan drops off the Loans page, because I list only loans that still have debt.",
          picture: { kind: "symbol", icon: "LayoutDashboardBulk", label: "Debt only" },
        },
        {
          say: "I only read loans: you repay or add collateral in the lender's own app. Check the live numbers there before you act.",
          picture: { kind: "pair", left: { icon: "LayoutDashboardBulk", label: "Solwise reads" }, link: "you act in", right: { icon: "BuildingBankBulk", label: "Lender's app" } },
        },
      ],
      playground: { kind: "health", mode: "repay" },
      quiz: [
        { question: "Which one raises your health?", options: ["Paying back some debt", "Borrowing more"], answer: 0, why: "Less debt behind the same collateral means higher health." },
        {
          question: "Your health is already 1.8. How much does Solwise say to repay?",
          options: ["Nothing", "All of it"],
          answer: 0,
          why: `At ${COMFORTABLE_HEALTH} or above, no repayment is needed.`,
        },
      ],
      practice: {
        question: "Collateral is $10,000 with a 75% liquidation limit, and the debt is $6,500. How much must you repay to reach health 1.5?",
        answer: { kind: "number", value: 1500, unit: "$" },
        hints: [
          "At health 1.5, the debt equals the counted collateral divided by 1.5.",
          "Counted collateral is $7,500, so the target debt is $7,500 ÷ 1.5 = $5,000.",
          "You owe $6,500 now. How much takes you down to $5,000?",
        ],
        solution: "$6,500 − $5,000 = $1,500 to repay.",
        nearMiss: [{ value: 5000, message: "$5,000 is the debt you want to end with. Repay the difference from $6,500." }],
      },
      section: { label: "Loans", href: "/wallet?section=loans" },
      terms: ["health", "debt", "liquidationLimit"],
    },
  ],
};
