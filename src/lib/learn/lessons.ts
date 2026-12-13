import { FEAR_GREED_ABOUT } from "@/components/dashboard/sentiment";
import { AT_RISK_HEALTH, COMFORTABLE_HEALTH } from "@/lib/loanHealth";
import { RISK_LEVELS } from "@/lib/yieldFinder";
import type { TermId } from "./terms";

export type Lesson = {
  id: string;
  title: string;
  minutes: number;
  /** The one sentence to keep if the reader reads nothing else. */
  summary: string;
  body: string[];
  /** A worked example with round numbers; never a live figure. */
  example: { title: string; lines: string[] };
  cases: { when: string; then: string }[];
  /** The Solwise page where the idea is used. */
  section: { label: string; href: string };
  terms: TermId[];
};

export type Topic = { id: string; title: string; blurb: string; lessons: Lesson[] };

const [SAFE, BALANCED, EVERYTHING] = RISK_LEVELS;

export const TOPICS: Topic[] = [
  {
    id: "earn",
    title: "Earn on your tokens",
    blurb: "Lend, stake or deposit, and learn what a yearly rate really pays and how safe it is.",
    lessons: [
      {
        id: "yield",
        title: "What a yield is",
        minutes: 3,
        summary: "A yield is what your money earns in a year, written as a percent of what you put in.",
        body: [
          "When you lend dollars, stake SOL or put tokens in a vault, someone pays you for it. Borrowers pay interest, Solana pays stakers, and traders pay pool fees. Solwise turns all of that into one yearly percent, so you can compare options side by side.",
          "Most yields compound: what you earn starts earning too. Pool fees are the exception. They are shown as a simple rate, because they are not added back for you.",
          "A yield is not a promise. Lending rates change every day with how much people borrow, and only a rate that says \"fixed\" stays the same.",
        ],
        example: {
          title: "Lending $1,000 for a year",
          lines: [
            "You lend $1,000 of USDC at 4% a year.",
            "If the rate stays at 4%, you have about $1,040 after a year.",
            "If it drops to 2% halfway through, you end nearer $1,030.",
          ],
        },
        cases: [
          { when: "The rate is a 7-day average", then: "It smooths out daily jumps, so it is a fairer guide than today's rate alone." },
          { when: "The rate includes rewards", then: "Part of it is extra tokens the platform adds. Rewards can stop at any time, and their price can fall." },
          { when: "The rate is fixed to a date", then: "You lock it in until that date. Selling early gets the market price, which can be lower." },
          { when: "The platform takes a fee", then: "Yearly fees and cuts of the yield are already taken out of the rate Solwise shows." },
        ],
        section: { label: "Yield finder", href: "/earn" },
        terms: ["yield", "fees"],
      },
      {
        id: "safety",
        title: "The safety score",
        minutes: 4,
        summary: "Solwise scores the token you end up holding, out of 100%, so a high rate never hides a weak token.",
        body: [
          "A high yield means little if the token you hold can lose its value or be hard to sell. So every option in the Yield finder carries a safety score, worked out by Solwise, not by CoinGecko.",
          "The score adds up five parts. Price stability is worth 30 points: how far the token fell below its expected price in 90 days. Exit liquidity is worth 25: the money in its five busiest pools. Size and track record are worth 20: its market cap and how long it has traded. Holders are worth 15. Controls and warnings are worth 10: whether the issuer can freeze, take back or pause the token, and any CoinGecko notices.",
          "When you lend or deposit, you hold a receipt rather than a traded token. That option takes the score of the weakest token it pays back in. The score rates the token, not the platform's code, so it does not cover bugs, hacks or a curator's choices.",
        ],
        example: {
          title: "Reading two options",
          lines: [
            "Option A: 4% a year with a 92% safety score.",
            "Option B: 11% a year with a 58% safety score.",
            "B pays more because you carry more risk. It might suit a small amount, not your savings.",
          ],
        },
        cases: [
          { when: "A part has no data", then: "It is left out and the other parts count for more. With fewer than three parts, the option gets no score." },
          { when: "The token fell more than 5% below its expected price, or the protocol is paused", then: "The score is capped at 20%." },
          { when: "The token moves with the market, like SOL", then: "Price stability is left out, so the score does not include its price risk." },
        ],
        section: { label: "Yield finder", href: "/earn" },
        terms: ["safety", "tvl"],
      },
      {
        id: "risk-levels",
        title: "Safe, Balanced and Everything",
        minutes: 3,
        summary: "Three filters decide which options the Yield finder shows; pick the one that matches how much risk you accept.",
        body: [
          `${SAFE.label} shows options with this rule: ${SAFE.rule}. It also leaves out isolated lending markets, curated vaults and fixed-yield tokens, whose main risk the score does not cover.`,
          `${BALANCED.label} shows options with this rule: ${BALANCED.rule}. It lets in more options with higher rates, and a little more risk.`,
          `${EVERYTHING.label} shows ${EVERYTHING.rule.charAt(0).toLowerCase()}${EVERYTHING.rule.slice(1)}. Use it to explore, and read every warning before you deposit.`,
        ],
        example: {
          title: "Picking a level",
          lines: [
            "Money you cannot afford to lose: start with Safe.",
            "Money you can leave alone and check on: Balanced.",
            "Just looking around: Everything.",
          ],
        },
        cases: [
          { when: "A lending market is 95% or more lent out", then: "Withdrawals may have to wait for borrowers to repay, so it shows as Tight and never counts as Safe." },
          { when: "An option has no score", then: "It can appear in Balanced if it has no warning, but never in Safe." },
        ],
        section: { label: "Yield finder", href: "/earn" },
        terms: ["safety", "size", "exit"],
      },
      {
        id: "staking",
        title: "Liquid staking",
        minutes: 2,
        summary: "Stake SOL to help run Solana and earn more SOL, while keeping a token you can swap back.",
        body: [
          "Solana pays people who stake SOL with the validators that run the network. Liquid staking does this for you and hands you a token, such as JitoSOL, that is worth a little more SOL every few days.",
          "You can swap that token back to SOL at any time instead of waiting for unstaking to finish. Your earnings are paid in SOL, so in dollars your money still rises and falls with SOL's price.",
        ],
        example: {
          title: "Staking 10 SOL",
          lines: [
            "You stake 10 SOL at 7% a year.",
            "After a year your token is worth about 10.7 SOL.",
            "If SOL's price falls 20% in that time, your dollar value still falls, even with the extra SOL.",
          ],
        },
        cases: [
          { when: "The staking token trades below its SOL value", then: "Selling it right away loses a little; waiting to unstake gets the full value." },
          { when: "You want dollars that earn", then: "Pick Dollar in the Yield finder instead. Staking keeps your money in SOL." },
        ],
        section: { label: "Yield finder, SOL", href: "/earn?exposure=sol" },
        terms: ["yield", "safety"],
      },
      {
        id: "exit",
        title: "Getting your money out",
        minutes: 2,
        summary: "Exit shows how much can leave an option at once; a high yield is no use if you cannot get out.",
        body: [
          "In a lending market you can only withdraw money that is not lent out. When nearly everything is borrowed, you wait for borrowers to repay. A vault can have a queue of people waiting to withdraw, and a token can only be sold into the pools that trade it.",
          "Solwise shows that amount in the Exit column, and marks a nearly full market as Tight.",
        ],
        example: {
          title: "A busy lending market",
          lines: ["The market holds $50M, and $48M of it is lent out.", "Only $2M can leave right now.", "If you hold $5M there, part of it has to wait."],
        },
        cases: [
          { when: "Exit says \"Any time\"", then: "It is a pool: you can remove your liquidity whenever you like." },
          { when: "Exit shows money queued", then: "Other people are already waiting to withdraw, so you would join the end of the line." },
        ],
        section: { label: "Yield finder", href: "/earn" },
        terms: ["exit", "utilization", "size"],
      },
    ],
  },
  {
    id: "pools",
    title: "Pools and trading fees",
    blurb: "Put two tokens in a pool, earn from every swap, and learn what price moves cost you.",
    lessons: [
      {
        id: "pools",
        title: "What a liquidity pool is",
        minutes: 2,
        summary: "A pool holds two tokens that traders swap between, and the people who fill it share the fees.",
        body: [
          "When someone swaps SOL for USDC on Solana, they usually trade with a pool, not a person. A pool is a pot holding both tokens. Anyone can add to it, and they become a liquidity provider, or LP.",
          "You add both tokens in equal value. In return you own a share of the pool and earn that share of every swap fee. Solwise compares SOL / USDC and other pairs on Orca, Raydium and Meteora.",
        ],
        example: {
          title: "Joining a pool with $10,000",
          lines: ["You add $5,000 of SOL and $5,000 of USDC.", "The pool's reserve is $1M, so you own 1% of it.", "You earn 1% of the fees the pool pays to LPs."],
        },
        cases: [
          { when: "The pool is small", then: "Solwise skips pools under $50k, because a few trades can swing them." },
          { when: "Two pools have the same name", then: "Solwise matches pools by the two token addresses, never by name, so copycat pools are left out." },
        ],
        section: { label: "LP planner", href: "/lp" },
        terms: ["reserve", "swapFee"],
      },
      {
        id: "fees",
        title: "Where pool earnings come from",
        minutes: 2,
        summary: "Every swap pays the pool a small fee, and LPs share most of it; busier pools pay more.",
        body: [
          "Each pool charges a fee on every swap, such as 0.25%. Part of that fee goes to the LPs and the platform may keep the rest. Solwise reads both numbers straight from each pool's account on Solana.",
          "What you earn depends on how much trading the pool sees and how big your share is. A cheap pool with lots of trading can pay more than an expensive one nobody uses.",
        ],
        example: {
          title: "A day of swaps",
          lines: ["The pool trades $2M in a day at a 0.25% fee: $5,000 in fees.", "If 84% goes to LPs, they share $4,200.", "With 1% of the pool, your part is about $42 that day."],
        },
        cases: [
          { when: "The pool is a Meteora DLMM", then: "Solwise shows its base fee. A variable fee is added on top when prices move fast." },
          { when: "Trading slows down", then: "Fees fall with it. Past fees are a guide, not a promise." },
        ],
        section: { label: "LP planner", href: "/lp" },
        terms: ["swapFee", "toLps", "reserve"],
      },
      {
        id: "impermanent-loss",
        title: "Impermanent loss",
        minutes: 3,
        summary: "If a pool's two tokens move apart in price, you end up with less than if you had just held them.",
        body: [
          "A pool keeps its two tokens in balance. When SOL rises, traders buy SOL from the pool, so you are left with less SOL and more USDC. When SOL falls, the opposite happens. Either way, you hold more of the token that did worse.",
          "The gap between the pool and simply holding both tokens is impermanent loss. It shrinks again if prices return to where they started, and becomes real when you withdraw. Fees have to beat it for the pool to be worth it.",
        ],
        example: {
          title: "What price moves cost",
          lines: ["SOL doubles against USDC: about 5.7% less than holding.", "SOL halves against USDC: also about 5.7% less.", "SOL goes up four times: about 20% less."],
        },
        cases: [
          { when: "Both tokens move together", then: "Little or no loss, as with two dollar stablecoins." },
          { when: "Prices come back to the start", then: "The loss disappears, and you keep the fees." },
          { when: "You use a narrow range", then: "The loss grows faster once the price leaves your range." },
        ],
        section: { label: "LP planner", href: "/lp" },
        terms: ["impermanentLoss", "net"],
      },
      {
        id: "ranges",
        title: "Concentrated ranges",
        minutes: 2,
        summary: "Some pools let you pick a price range; you earn more inside it and nothing outside it.",
        body: [
          "Orca Whirlpools, Raydium CLMM and Meteora DLMM let you put your money to work only between two prices. Inside that range your money does more of the trading, so you earn more fees.",
          "When the price leaves your range, you stop earning, and you are left holding only the token that did worse. The LP planner counts only the days the price closed inside your range.",
        ],
        example: {
          title: "A range around $60",
          lines: ["You choose $50 to $70 while SOL is $60.", "While SOL stays in that range, you earn fees.", "If SOL drops to $45, you earn nothing and hold only SOL until it comes back."],
        },
        cases: [
          { when: "The range is narrow", then: "More fees while in range, and a bigger loss once the price leaves it." },
          { when: "The pool is full range", then: "It always earns, but less per dollar." },
        ],
        section: { label: "LP planner", href: "/lp" },
        terms: ["inRange", "impermanentLoss"],
      },
      {
        id: "planner",
        title: "Reading the LP planner",
        minutes: 2,
        summary: "The Net column is fees earned minus impermanent loss over the last 30 days; positive means the pool beat holding.",
        body: [
          "Pick a pair, a deposit and a range. For each pool, Solwise works out what that deposit would have earned in fees over the last 30 days and what the price moves cost.",
          "Fees earned minus impermanent loss gives the Net result. These are Solwise's own estimates from past data, not financial advice.",
        ],
        example: {
          title: "One pool's row",
          lines: ["Fees earned: +$130.", "Impermanent loss: −$25.", "Net: +$105, so the pool did better than holding."],
        },
        cases: [
          { when: "Net is negative", then: "Price moves cost more than the fees paid. Holding would have been better." },
          { when: "In range shows few days", then: "The price spent most of the month outside your range, so the pool earned little." },
        ],
        section: { label: "LP planner", href: "/lp" },
        terms: ["feesEarned", "impermanentLoss", "net"],
      },
    ],
  },
  {
    id: "trade",
    title: "Perps, funding and basis",
    blurb: "See what traders are betting on and what it costs them, without placing a trade yourself.",
    lessons: [
      {
        id: "perps",
        title: "What a perp is",
        minutes: 2,
        summary: "A perp is a bet on a coin's price going up or down, without owning the coin and with no end date.",
        body: [
          "A trader who thinks SOL will rise opens a long. One who thinks it will fall opens a short. Neither owns any SOL; they just settle the difference in price.",
          "Many traders borrow to make their bets bigger, which can wipe them out quickly. Solwise does not place trades. It reads what traders are doing so you can see the market's leaning.",
        ],
        example: {
          title: "A $1,000 long",
          lines: ["You open a $1,000 long on SOL.", "SOL rises 10%: you gain about $100.", "SOL falls 10%: you lose about $100."],
        },
        cases: [
          { when: "Most traders are long", then: "Longs usually pay funding to shorts." },
          { when: "Most traders are short", then: "Shorts usually pay funding to longs." },
        ],
        section: { label: "Funding & basis", href: "/funding" },
        terms: ["perp", "funding"],
      },
      {
        id: "funding",
        title: "Funding",
        minutes: 3,
        summary: "Funding is a small fee one side of a perp pays the other, keeping the perp's price near the real price.",
        body: [
          "When the perp trades above the coin's real price, longs pay shorts. When it trades below, shorts pay longs. That pull keeps the two prices close.",
          "Venues charge funding every 1, 4 or 8 hours, so Solwise turns every rate into one 8-hour period before comparing. The yearly figure assumes the rate stays the same. The average gives bigger markets more weight.",
        ],
        example: {
          title: "Funding on a $1,000 long",
          lines: ["Funding is +10% a year.", "Your long pays about $0.09 every 8 hours.", "Over a year that adds up to about $100."],
        },
        cases: [
          { when: "Funding is negative", then: "Shorts pay longs. More traders are betting on a fall." },
          { when: "Funding is near zero", then: "Neither side is paying much; traders are evenly split." },
        ],
        section: { label: "Funding & basis", href: "/funding" },
        terms: ["funding", "perp"],
      },
      {
        id: "basis",
        title: "Basis",
        minutes: 2,
        summary: "Basis is how far the perp's price sits above or below the coin's real price.",
        body: [
          "If SOL is $100 and its perp is $101, the basis is +1%: traders pay a little extra to be long. A negative basis means the perp is cheaper than the coin.",
          "Solwise compares the middle perp price across venues with the coin's average spot price. Contracts that cover 1,000 tokens at once, such as 1000BONK, are left out of that comparison.",
        ],
        example: { title: "Reading basis", lines: ["Spot $100, perp $101: basis +1%.", "Spot $100, perp $99.50: basis −0.5%."] },
        cases: [
          { when: "Basis is positive and funding is positive", then: "Traders are eager to be long and are paying for it." },
          { when: "Basis is negative", then: "The perp is cheaper than the coin, usually because more traders are short." },
        ],
        section: { label: "Funding & basis", href: "/funding" },
        terms: ["basis", "funding"],
      },
      {
        id: "open-interest",
        title: "Open interest",
        minutes: 2,
        summary: "Open interest is the total value of perp bets that are still open.",
        body: [
          "Every open long has a short on the other side. Open interest adds up the value of those open positions. When it rises, more money is betting on the coin; when it falls, traders are closing their bets.",
          "For Bybit, Bitget, MEXC and Hyperliquid, the open interest Solwise receives comes out at about half of those venues' own figures.",
        ],
        example: { title: "A busy day", lines: ["Open interest rises from $2B to $2.4B.", "That is $400M of new bets opened."] },
        cases: [{ when: "Price rises and open interest rises", then: "New money is joining the move." }, { when: "Price rises and open interest falls", then: "Shorts are closing, not new buyers arriving." }],
        section: { label: "Funding & basis", href: "/funding" },
        terms: ["openInterest", "perp"],
      },
    ],
  },
  {
    id: "borrow",
    title: "Borrowing and loans",
    blurb: "Lock tokens, borrow against them, and learn how to keep a loan away from liquidation.",
    lessons: [
      {
        id: "collateral",
        title: "Collateral and debt",
        minutes: 2,
        summary: "To borrow, you lock tokens as collateral; what you owe is your debt.",
        body: [
          "Lending platforms such as Kamino and Jupiter Lend only lend against tokens you lock with them. Those locked tokens are your collateral, and what you borrow is your debt.",
          "Each token has a max LTV: the most you can borrow against it, as a share of its value. Kamino counts some borrowed tokens with a borrow factor, so its debt can be higher than their market value.",
        ],
        example: { title: "Borrowing against SOL", lines: ["You lock $10,000 of SOL.", "Its max LTV is 75%, so you could borrow up to $7,500.", "You borrow $5,000 of USDC; that is your debt."] },
        cases: [{ when: "Your collateral's price rises", then: "Your loan gets safer, and you could borrow more." }, { when: "Your collateral's price falls", then: "Your loan gets riskier, even though you did nothing." }],
        section: { label: "Loans", href: "/wallet?section=loans" },
        terms: ["collateral", "debt", "maxLtv"],
      },
      {
        id: "health",
        title: "Loan health",
        minutes: 3,
        summary: "Health compares what you locked with what you owe; below 1 the loan can be liquidated.",
        body: [
          "Health is your collateral times its liquidation limit, divided by your debt, using the lender's own prices. The liquidation limit is the share of your collateral the lender counts before it steps in.",
          `Solwise labels a loan Healthy at ${COMFORTABLE_HEALTH} and up, Watch from ${AT_RISK_HEALTH} to ${COMFORTABLE_HEALTH}, and At risk under ${AT_RISK_HEALTH}. These labels are Solwise's own, not the lender's.`,
        ],
        example: {
          title: "Working out health",
          lines: ["Collateral $10,000, liquidation limit 75%, debt $5,000.", "$10,000 × 75% ÷ $5,000 = 1.5: Healthy.", "If SOL falls 33%, health reaches 1 and the loan can be liquidated."],
        },
        cases: [
          { when: "Health is under 1", then: "The lender can sell part of your collateral right away." },
          { when: "Health is 1.2", then: "Still safe, but a fall of about 17% would bring it to 1." },
          { when: "You hold several loans", then: "Solwise shows the lowest health, because that loan is in the most danger." },
        ],
        section: { label: "Loans", href: "/wallet?section=loans" },
        terms: ["health", "collateral", "debt"],
      },
      {
        id: "liquidation",
        title: "Liquidation",
        minutes: 2,
        summary: "When health falls below 1, the lender sells part of your collateral to repay itself.",
        body: [
          "Liquidation protects the lender, not you. A bot repays part of your debt and takes some of your collateral in return, usually at a discount, so you lose more than the debt it covers.",
          "It can happen fast when prices drop, including at night. That is why it pays to keep health well above 1.",
        ],
        example: { title: "A sudden drop", lines: ["Your health is 1.05 and SOL drops 6%.", "Health falls below 1.", "Part of your SOL is sold to cover your debt."] },
        cases: [
          { when: "The collateral is priced in the borrowed token", then: "On most Jupiter Lend vaults, a dollar token losing its peg does not change the health shown." },
          { when: "Prices recover later", then: "What was sold stays sold. Liquidation cannot be undone." },
        ],
        section: { label: "Loans", href: "/wallet?section=loans" },
        terms: ["liquidation", "health"],
      },
      {
        id: "staying-safe",
        title: "Keeping a loan safe",
        minutes: 2,
        summary: `Repay a little or add collateral to lift health back to ${COMFORTABLE_HEALTH}; Solwise shows how much to repay.`,
        body: [
          `For each loan, Solwise works out how much debt to repay to bring health back to ${COMFORTABLE_HEALTH}. Adding more collateral raises health too.`,
          "Check your loans after big price moves, and keep extra room if your collateral swings a lot.",
        ],
        example: { title: "Getting back to 1.5", lines: ["Collateral $10,000 at 75%, debt $6,000: health 1.25.", "Repay $1,000 and debt is $5,000.", "Health is back to 1.5."] },
        cases: [{ when: "You cannot repay", then: "Adding collateral works the same way." }, { when: "Health is already above 1.5", then: "Solwise shows no repayment needed." }],
        section: { label: "Loans", href: "/wallet?section=loans" },
        terms: ["health", "debt"],
      },
    ],
  },
  {
    id: "stablecoins",
    title: "Stablecoins",
    blurb: "Tokens built to stay at a dollar, and the powers their issuers keep over your wallet.",
    lessons: [
      {
        id: "stablecoins",
        title: "What a stablecoin is",
        minutes: 2,
        summary: "A stablecoin is a token built to hold a steady price, usually one dollar.",
        body: [
          "Most stablecoins are run by a company that holds money or bonds behind every token. You pay in a dollar, they mint a token; you hand the token back, they return the dollar.",
          "Not every stablecoin aims for a dollar: EURC follows the euro. Solwise lists the 30 largest stablecoins and shows how much of each sits on Solana.",
        ],
        example: { title: "Using a stablecoin", lines: ["You swap $500 of SOL for 500 USDC.", "SOL's price moves, but your 500 USDC stays near $500."] },
        cases: [
          { when: "A price is older than 15 minutes", then: "Solwise hides it, so an old price never looks current." },
          { when: "A stablecoin lives on many chains", then: "Only the part on Solana counts toward its Solana value." },
        ],
        section: { label: "Stablecoins", href: "/stablecoins" },
        terms: ["marketCap", "freeze"],
      },
      {
        id: "depeg",
        title: "When a stablecoin depegs",
        minutes: 2,
        summary: "A stablecoin that drifts away from its target price has depegged; how far, and for how long, matters.",
        body: [
          "A dollar stablecoin at $0.996 is normal noise. At $0.96 something is wrong: people doubt the money behind it, or cannot redeem it fast enough.",
          "On a stablecoin's page, Solwise shows its 30-day price range, the gap between the cheapest and dearest exchange, and how much could be sold before the price falls 2%.",
        ],
        example: { title: "Spotting stress", lines: ["Normal: $0.999 to $1.001 across exchanges.", "Stressed: $0.97 on one exchange and $1.00 on another."] },
        cases: [{ when: "The gap between exchanges is wide", then: "Some markets are under stress; be careful selling there." }, { when: "Little can be sold within 2%", then: "A big exit would push the price down." }],
        section: { label: "Stablecoins", href: "/stablecoins" },
        terms: ["exitValue"],
      },
      {
        id: "issuer-powers",
        title: "Issuer powers",
        minutes: 3,
        summary: "Many stablecoin issuers can freeze, take back, pause or mint tokens, even in your wallet.",
        body: [
          "On Solana, these powers are written into each token's mint account, so Solwise reads them straight from the chain. Freeze stops the tokens in one wallet from moving. Take back, called a permanent delegate on Solana, lets the issuer move or burn tokens in any wallet. Pause stops every transfer at once. Mint creates more tokens.",
          "Most large stablecoins keep at least a freeze power, often to follow the law. That is not bad by itself, but you should know who can touch your money.",
        ],
        example: { title: "Reading the powers table", lines: ["Freeze: Yes. The issuer can stop your tokens moving.", "Take back: No. The issuer cannot remove them from your wallet."] },
        cases: [
          { when: "A power shows Unknown", then: "The chain could not confirm either way. Unknown is not the same as no." },
          { when: "A token lives on other chains", then: "Its page checks each chain's contract too, where Solwise can read it." },
        ],
        section: { label: "Stablecoins", href: "/stablecoins" },
        terms: ["freeze", "takeBack", "pause", "mint"],
      },
    ],
  },
  {
    id: "market",
    title: "Market mood",
    blurb: "Read how the whole market feels today, and why popular is not the same as safe.",
    lessons: [
      {
        id: "market-cap",
        title: "Market cap and Bitcoin's share",
        minutes: 2,
        summary: "Market cap is price times supply; Bitcoin's share shows where money is sitting.",
        body: [
          "A coin's market cap is its price times how many coins exist. Add up every coin and you get the size of the whole crypto market.",
          "Bitcoin's share is the part of that total held in Bitcoin. A rising share often means money is leaving smaller coins for the biggest one.",
        ],
        example: { title: "Working out market cap", lines: ["1 million coins at $2 each: a $2M market cap.", "If the price doubles, the market cap doubles too."] },
        cases: [{ when: "The total market falls but Bitcoin's share rises", then: "Smaller coins are falling faster." }, { when: "A coin has a tiny market cap", then: "Small amounts of money can move its price a lot." }],
        section: { label: "Market mood", href: "/mood" },
        terms: ["marketCap"],
      },
      {
        id: "fear-greed",
        title: "Fear & Greed",
        minutes: 2,
        summary: "Fear & Greed reads the market's mood from 0 to 100; low means people are scared.",
        body: [
          `${FEAR_GREED_ABOUT} Each bar on the chart is one day; the latest is usually yesterday.`,
          "Mood is not a forecast. Extreme fear often comes after big falls, and extreme greed after big rises.",
        ],
        example: { title: "Reading the index", lines: ["A reading of 12: extreme fear. People are selling.", "A reading of 80: extreme greed. People are buying in a hurry."] },
        cases: [{ when: "The index stays low for weeks", then: "The market is under steady pressure." }, { when: "It jumps from fear to greed fast", then: "Mood changed quickly, often after a sharp rise." }],
        section: { label: "Market mood", href: "/mood" },
        terms: ["fearGreed"],
      },
      {
        id: "trending",
        title: "Trending, gainers and losers",
        minutes: 2,
        summary: "Trending coins are the ones people look up most; attention is not a sign of safety.",
        body: [
          "Trending shows the coins searched most on CoinGecko in the last day. Gainers and losers show the Solana coins that moved most in 24 hours.",
          "Solwise only lists gainers and losers that traded at least $50k in a day, so tiny coins that swing wildly do not crowd the list.",
        ],
        example: { title: "A coin up 40%", lines: ["It shows at the top of gainers.", "Check its volume and safety before buying; big jumps often reverse."] },
        cases: [{ when: "A coin trends but its price falls", then: "People are looking because something went wrong." }],
        section: { label: "Market mood", href: "/mood" },
        terms: ["marketCap"],
      },
    ],
  },
  {
    id: "wallet",
    title: "Your wallet",
    blurb: "Check any Solana wallet: what it holds, what it could really be sold for, and what earns nothing.",
    lessons: [
      {
        id: "wallet",
        title: "What a wallet shows",
        minutes: 2,
        summary: "A Solana wallet address is public; anyone can paste it into Holdings to see what it holds.",
        body: [
          "Your wallet is an address on Solana. It holds your tokens, and anyone can read what is inside. That is how Solwise can check a wallet without asking you to connect or sign anything.",
          "Paste an address into Holdings and Solwise lists each token with its price, value and what its issuer can do. Solwise never fills in an address for you.",
        ],
        example: { title: "Checking your own wallet", lines: ["Copy your address from your wallet app.", "Open Holdings and paste it.", "Read its value, risks and idle money."] },
        cases: [{ when: "A price is old", then: "Solwise uses the token's trading-pool price when the market price is over 15 minutes old." }, { when: "The wallet holds hundreds of tokens", then: "The largest are read; a \"+\" after the count means there are more." }],
        section: { label: "Holdings", href: "/wallet" },
        terms: ["freeze"],
      },
      {
        id: "lookalikes",
        title: "Lookalike tokens",
        minutes: 2,
        summary: "A lookalike copies a famous coin's symbol to trick you; Solwise leaves it out of your wallet's value.",
        body: [
          "Anyone can make a token called USDC. A lookalike is an unlisted token that uses the symbol of one of the 250 largest coins. Scammers send them to wallets hoping you will trade or trust them.",
          "Solwise flags lookalikes and leaves them out of your wallet value, so a fake token never makes you look richer than you are.",
        ],
        example: { title: "Two tokens named USDC", lines: ["The real USDC is listed and worth $1.", "The lookalike has the same name but no real value."] },
        cases: [{ when: "A token you never bought appears", then: "Do not interact with it. It is often bait." }],
        section: { label: "Holdings", href: "/wallet" },
        terms: ["exitValue"],
      },
      {
        id: "exit-value",
        title: "What you could really sell",
        minutes: 2,
        summary: "Exit value is how much of your wallet could be sold before prices fall 2%.",
        body: [
          "A token can be worth a lot on paper and still be hard to sell. If few people are buying, a big sale pushes the price down.",
          "For listed coins, Solwise adds up how much each exchange could absorb before the price falls 2%. For other tokens it uses the biggest pool. It checks the 25 largest holdings worth $1 or more. This is Solwise's own estimate.",
        ],
        example: { title: "Paper value against real value", lines: ["You hold $40,000 of a small token.", "Only $9,000 could be sold within a 2% drop.", "Selling it all would cost you much more than 2%."] },
        cases: [{ when: "All of a token is sellable", then: "It shows green: you could leave easily." }, { when: "Less than half is sellable", then: "It shows red: plan any exit carefully." }],
        section: { label: "Holdings", href: "/wallet" },
        terms: ["exitValue"],
      },
      {
        id: "idle-money",
        title: "Idle money",
        minutes: 2,
        summary: "Stablecoins, SOL and BTC that just sit in a wallet earn nothing; Solwise shows what they could earn.",
        body: [
          "For each idle stablecoin, SOL or BTC balance, Solwise finds the best option of the same kind that passes the Safe rule, and shows what it would pay in a year.",
          "Staking tokens and yield-bearing dollars already earn, so they are left out, and so are balances under $10.",
        ],
        example: { title: "Idle USDC", lines: ["You hold $1,000 of USDC doing nothing.", "The best Safe dollar option pays 4% a year.", "That is about $40 a year, if the rate stays the same."] },
        cases: [{ when: "The rate changes", then: "The yearly figure changes with it; it is an estimate." }],
        section: { label: "Holdings", href: "/wallet" },
        terms: ["idle", "yield", "safety"],
      },
    ],
  },
];

export const lessonKey = (topicId: string, lessonId: string) => `${topicId}/${lessonId}`;

export const findTopic = (topicId: string) => TOPICS.find((topic) => topic.id === topicId);

export function findLesson(topicId: string, lessonId: string) {
  const topic = findTopic(topicId);
  const index = topic ? topic.lessons.findIndex((lesson) => lesson.id === lessonId) : -1;
  return topic && index >= 0 ? { topic, lesson: topic.lessons[index], index } : null;
}

export const LESSON_COUNT = TOPICS.reduce((sum, topic) => sum + topic.lessons.length, 0);
export const LEARN_MINUTES = TOPICS.reduce((sum, topic) => sum + topic.lessons.reduce((total, lesson) => total + lesson.minutes, 0), 0);
