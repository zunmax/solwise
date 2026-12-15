import { COMFORTABLE_HEALTH } from "@/lib/loanHealth";

/**
 * The words learning mode explains where they appear on a page. `lesson` is "topic/lesson" under /learn and must match
 * an entry in lessons.ts. */
export type Term = { label: string; short: string; example: string; lesson: string };

export const TERMS = {
  yield: {
    label: "Yield",
    short: "What an option pays you in a year, as a percent of what you put in.",
    example: "4% a year on $1,000 is about $40 after a year.",
    lesson: "earn/yield",
  },
  safety: {
    label: "Safety score",
    short: "Solwise's own score, from 0 to 100%, for the token you end up holding. Higher is safer.",
    example: "It does not cover bugs or hacks in the platform itself.",
    lesson: "earn/safety",
  },
  exit: {
    label: "Exit",
    short: "How much money can be taken out of this option at once, right now.",
    example: "If $2M can leave and you hold $5M, part of yours has to wait.",
    lesson: "earn/exit",
  },
  fees: {
    label: "Fees",
    short: "What the platform charges. Yearly fees and cuts of the yield are already taken out of the yield shown.",
    example: "A 10% cut of a 5% yield leaves you 4.5%.",
    lesson: "earn/yield",
  },
  size: {
    label: "Size",
    short: "How much money is in this option now.",
    example: "More money usually means an easier exit, but size alone does not prove it is safe.",
    lesson: "earn/exit",
  },
  utilization: {
    label: "Utilization",
    short: "The share of a lending market's money that is lent out right now.",
    example: "At 95% lent out, only 5% is free to withdraw.",
    lesson: "earn/exit",
  },
  tvl: {
    label: "TVL",
    short: "Total value locked: all the money people have deposited in a platform.",
    example: "A platform with $1B locked has more at stake than one with $10M.",
    lesson: "earn/exit",
  },
  marketCap: {
    label: "Market cap",
    short: "A coin's price times how many of its coins are in circulation.",
    example: "1 million coins at $2 each make a $2M market cap.",
    lesson: "market/market-cap",
  },
  swapFee: {
    label: "Swap fee",
    short: "The small fee a pool charges on every trade. It is where a pool's earnings come from.",
    example: "A 0.25% fee on a $1,000 swap is $2.50.",
    lesson: "pools/fees",
  },
  toLps: {
    label: "To LPs",
    short: "The share of each swap fee paid to the people who fill the pool. The platform keeps the rest.",
    example: "At 84% to LPs, a $2.50 fee pays them $2.10.",
    lesson: "pools/fees",
  },
  reserve: {
    label: "Reserve",
    short: "All the money sitting in the pool right now, both tokens together.",
    example: "Your share of the fees is your deposit divided by the reserve with your deposit in it.",
    lesson: "pools/pools",
  },
  inRange: {
    label: "In range",
    short: "The days the price closed inside your chosen range. A concentrated pool earns only on those days.",
    example: "In range 20 of 30 days: it earned on 20 days and paid nothing on 10.",
    lesson: "pools/ranges",
  },
  feesEarned: {
    label: "Fees earned",
    short: "What your deposit would have earned from swap fees over the period you picked.",
    example: "It is counted before impermanent loss.",
    lesson: "pools/planner",
  },
  impermanentLoss: {
    label: "Impermanent loss",
    short: "What a pool costs you when its two tokens move apart in price, compared with just holding them.",
    example: "If SOL doubles against USDC, you have about 5.7% less than if you had held both.",
    lesson: "pools/impermanent-loss",
  },
  net: {
    label: "Net",
    short: "Fees earned minus impermanent loss. Positive means the pool beat just holding the two tokens.",
    example: "$130 in fees minus a $25 loss is +$105.",
    lesson: "pools/planner",
  },
  perp: {
    label: "Perp",
    short: "A bet on a coin's price going up (long) or down (short) without owning the coin.",
    example: "A long SOL perp gains when SOL's price rises.",
    lesson: "trade/perps",
  },
  funding: {
    label: "Funding",
    short: "A small fee perp traders pay each other to keep the perp price near the coin's real price.",
    example: "Positive: longs pay shorts. Negative: shorts pay longs.",
    lesson: "trade/funding",
  },
  basis: {
    label: "Basis",
    short: "How far the perp's price sits above or below the coin's real price.",
    example: "Perp at $101 while the coin is at $100: basis is +1%.",
    lesson: "trade/basis",
  },
  openInterest: {
    label: "Open interest",
    short: "The total value of perp bets that are still open.",
    example: "Rising open interest means more money is betting on this coin.",
    lesson: "trade/open-interest",
  },
  collateral: {
    label: "Collateral",
    short: "Tokens you lock up so a lender will let you borrow.",
    example: "Lock $10,000 of SOL to borrow $5,000 of USDC.",
    lesson: "borrow/collateral",
  },
  debt: {
    label: "Debt",
    short: "What you owe the lender, counted the way the lender counts it.",
    example: "Borrow $5,000 and you owe $5,000 plus interest.",
    lesson: "borrow/collateral",
  },
  maxLtv: {
    label: "Max LTV",
    short: "The most you can borrow against a token, as a share of its value.",
    example: "At a 70% max LTV, $1,000 of a token lets you borrow up to $700.",
    lesson: "borrow/collateral",
  },
  liquidationLimit: {
    label: "Liquidation limit",
    short: "The share of your collateral the lender counts when deciding on liquidation. It is a little higher than the max LTV.",
    example: "At a 75% liquidation limit, $10,000 of SOL counts as $7,500 against your debt.",
    lesson: "borrow/health",
  },
  health: {
    label: "Health",
    short: "Collateral times its liquidation limit, divided by debt. Below 1 the loan can be liquidated.",
    example: `$10,000 × 75% ÷ $5,000 = 1.5. Solwise calls ${COMFORTABLE_HEALTH} and up healthy.`,
    lesson: "borrow/health",
  },
  liquidation: {
    label: "Liquidation",
    short: "A bot repays part of your debt and takes some of your collateral at a discount, because health fell below 1.",
    example: "Health at 0.95: part of your locked SOL can be taken.",
    lesson: "borrow/liquidation",
  },
  fearGreed: {
    label: "Fear & Greed",
    short: "A reading of the market's mood, from 0 when everyone is scared to 100 when everyone is greedy.",
    example: "Up to 30 is extreme fear; above 70 is extreme greed.",
    lesson: "market/fear-greed",
  },
  freeze: {
    label: "Freeze",
    short: "The issuer can stop the tokens in a wallet from moving.",
    example: "A frozen token cannot be sent or sold until the issuer lets it go.",
    lesson: "stablecoins/issuer-powers",
  },
  takeBack: {
    label: "Take back",
    short: "The issuer can move or burn tokens held in any wallet.",
    example: "On Solana this power is called a permanent delegate.",
    lesson: "stablecoins/issuer-powers",
  },
  pause: {
    label: "Pause",
    short: "The issuer can stop every transfer of the token at once.",
    example: "While paused, nobody can send the token.",
    lesson: "stablecoins/issuer-powers",
  },
  mint: {
    label: "Mint",
    short: "The issuer can create more of the token.",
    example: "Normal for a stablecoin, which is minted when people pay in dollars.",
    lesson: "stablecoins/issuer-powers",
  },
  exitValue: {
    label: "Sellable within 2%",
    short: "How much of a token could be sold before its price falls 2%.",
    example: "$40,000 on paper but $9,000 sellable means most of it is hard to sell.",
    lesson: "wallet/exit-value",
  },
  idle: {
    label: "Idle money",
    short: "Stablecoins, SOL and BTC sitting in a wallet that earn nothing.",
    example: "$1,000 of idle USDC could earn about $40 a year in an option paying 4%.",
    lesson: "wallet/idle-money",
  },
  lookalike: {
    label: "Lookalike",
    short: "A token CoinGecko does not list that uses the symbol of one of the 250 largest coins. Its stated value is left out.",
    example: "A fake USDC can show $1 from a tiny pool its maker set up.",
    lesson: "wallet/lookalikes",
  },
  stablecoin: {
    label: "Stablecoin",
    short: "A token built to keep a steady price, usually $1, backed by reserves or by other crypto.",
    example: "USDC aims to stay worth $1, and its issuer pays $1 for each token handed back.",
    lesson: "stablecoins/stablecoins",
  },
  peg: {
    label: "Peg",
    short: "The price a stablecoin aims to hold. Moving well away from it is called a depeg.",
    example: "A dollar stablecoin at $0.95 has slipped off its $1 peg.",
    lesson: "stablecoins/depeg",
  },
  volume: {
    label: "Volume",
    short: "The dollar value of a coin traded over a period, such as 24 hours.",
    example: "$2M of 24-hour volume means $2M worth changed hands in a day.",
    lesson: "market/trending",
  },
  margin: {
    label: "Margin",
    short: "The deposit behind a perp bet. With isolated margin, it is the most that bet can lose.",
    example: "$100 of margin behind a $1,000 bet.",
    lesson: "trade/perps",
  },
  leverage: {
    label: "Leverage",
    short: "How many times bigger a bet is than the margin behind it. It multiplies gains, losses and fees.",
    example: "$1,000 on $100 of margin is 10×: a 5% move is half your margin.",
    lesson: "trade/perps",
  },
  stakingToken: {
    label: "Liquid staking token",
    short: "A token you get for staking SOL. It keeps earning staking rewards and can still be sold or lent.",
    example: "JitoSOL is worth a little more SOL over time as rewards come in.",
    lesson: "earn/staking",
  },
} satisfies Record<string, Term>;

export type TermId = keyof typeof TERMS;
