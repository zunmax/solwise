import type { Topic } from "../types";

export const STABLECOINS: Topic = {
  id: "stablecoins",
  title: "Stablecoins",
  blurb: "Tokens built to stay at a dollar, and the powers their issuers keep over your wallet.",
  lessons: [
    {
      id: "stablecoins",
      title: "What a stablecoin is",
      minutes: 8,
      summary: "A stablecoin is a token built to hold a steady price, usually one dollar.",
      panels: [
        {
          say: "I'll start with something you know. A $10 note buys about the same groceries today as it will tomorrow. That steadiness is what makes money useful for paying people and for saving.",
          picture: { kind: "symbol", icon: "CurrencyDollarBulk", label: "A steady $10", tone: "good" },
        },
        {
          say: "Crypto money lives on a blockchain: a shared public record, kept by many computers, of who owns what. A token, or coin, is one unit of value recorded there. Solana is one such blockchain.",
          picture: { kind: "symbol", icon: "Stack2Bulk", label: "A shared record" },
        },
        {
          say: "A wallet is your account on a blockchain, where your tokens sit. To swap is to trade one token for another, usually on an exchange, which is a marketplace for tokens.",
          picture: { kind: "pair", left: { icon: "WalletBulk", label: "Your wallet" }, link: "swap on", right: { icon: "ArrowsExchangeBulk", label: "An exchange" } },
        },
        {
          say: "SOL is Solana's own coin, and its price moves a lot. Say you hold 4 SOL at $125 each, worth $500. If SOL falls 20% to $100, your 4 SOL are worth $400.",
          picture: { kind: "coins", from: "$500", to: "$400", note: "SOL falls 20%", loss: true },
        },
        {
          say: "That swing is a problem if you need to pay rent next week, or want to keep savings on a blockchain. For that you want a token whose price barely moves.",
          picture: { kind: "symbol", icon: "AlertTriangleBulk", label: "Prices swing", tone: "warn" },
        },
        {
          say: "A stablecoin is a token built to keep a steady price, usually one US dollar. The price it aims for is called its peg, so a dollar stablecoin is pegged to $1. USDC is a well-known example.",
          picture: { kind: "symbol", icon: "ScaleBulk", label: "Pegged to $1", tone: "good" },
        },
        {
          say: "Who uses them? People who pay or send money to family abroad, people who save on a blockchain without price swings, and traders, who use them as the dollar side of many trades.",
          picture: { kind: "pair", left: { icon: "WalletBulk", label: "You" }, link: "send $", right: { icon: "WalletBulk", label: "Family" } },
        },
        {
          say: "Holding the peg is the hard part, and stablecoins do it in different ways. I'll walk you through the four main kinds, starting with the most common.",
          picture: { kind: "symbol", icon: "LayoutGridBulk", label: "Four kinds" },
        },
        {
          say: "Kind one is backed by cash and bonds. A company, called the issuer, takes its customers' dollars and holds them. A bond is a loan to a government or company that pays interest.",
          picture: { kind: "symbol", icon: "BuildingBankBulk", label: "Cash and bonds" },
        },
        {
          say: "It works like a cloakroom ticket. A customer pays the issuer $500, and the issuer creates 500 new tokens for them. Creating new tokens is called minting.",
          picture: { kind: "pair", left: { icon: "CurrencyDollarBulk", label: "$500 paid in" }, link: "mints", right: { icon: "MoneybagBulk", label: "500 tokens" } },
        },
        {
          say: "The issuer keeps that $500 as cash and safe, short-term bonds. That pile is called the reserves. The aim is at least $1 of reserves behind every token.",
          picture: {
            kind: "bars",
            items: [
              { label: "Tokens", share: 1, value: "500" },
              { label: "Reserves", share: 1, value: "$500", tone: "good" },
            ],
          },
        },
        {
          say: "Redeeming is the cloakroom in reverse: hand 500 tokens back, get $500 back. The issuer then destroys those tokens, which is called burning. Usually only large, approved customers can mint or redeem directly.",
          picture: { kind: "pair", left: { icon: "MoneybagBulk", label: "500 tokens" }, link: "redeem", right: { icon: "CurrencyDollarBulk", label: "$500 back", tone: "good" } },
        },
        {
          say: "How do you know the reserves exist? Many issuers publish attestations: reports from an outside accounting firm confirming the reserves on one date. An attestation is a snapshot, not a full audit and not a live view.",
          picture: { kind: "symbol", icon: "ReceiptDollarBulk", label: "Attestation" },
        },
        {
          say: "Everyone else trades on exchanges, where the price can drift. Arbitrage pulls it back: buying where something is cheap and selling or redeeming where it is dear, for a small profit.",
          picture: { kind: "symbol", icon: "ArrowsExchangeBulk", label: "Arbitrage" },
        },
        {
          say: "Say the exchange price dips to $0.99. A big customer buys 10,000 tokens there for 10,000 × $0.99 = $9,900, then redeems them with the issuer for $10,000. That is $100 profit, before fees.",
          picture: { kind: "coins", from: "$9,900", to: "$10,000", note: "Redeem at $1" },
        },
        {
          say: "That buying lifts the exchange price back towards $1. It keeps going until buying on the exchange and redeeming no longer pays.",
          picture: {
            kind: "bars",
            items: [
              { label: "Before", share: 0.99, value: "$0.99", tone: "warn" },
              { label: "After", share: 1, value: "$1.00", tone: "good" },
            ],
          },
        },
        {
          say: "It works the other way too. At $1.01, a customer pays the issuer $10,000, mints 10,000 tokens and sells them for 10,000 × $1.01 = $10,100. That selling pulls the price back down.",
          picture: { kind: "pair", left: { icon: "CurrencyDollarBulk", label: "$10,000 in" }, link: "sell at $1.01", right: { icon: "MoneybagBulk", label: "$10,100", tone: "good" } },
        },
        {
          say: "Kind two is backed by other crypto, with extra collateral: more value locked up as a guarantee than the tokens are worth. For example, someone locks $150 of SOL to mint $100 of the stablecoin.",
          picture: {
            kind: "bars",
            items: [
              { label: "Locked SOL", share: 1, value: "$150", tone: "good" },
              { label: "Stablecoin", share: 0.67, value: "$100" },
            ],
          },
        },
        {
          say: "The extra is a cushion. If SOL falls 20%, the $150 becomes $120, still more than $100. If it falls too far, the system sells the locked SOL to cover the tokens.",
          picture: { kind: "coins", from: "$150", to: "$120", note: "SOL falls 20%", loss: true },
        },
        {
          say: "Kind three is algorithmic. It relies on code and trading rules, often with a partner token, instead of reserves. In 2022 a large algorithmic stablecoin lost its peg and collapsed.",
          picture: { kind: "symbol", icon: "AlertTriangleBulk", label: "Algorithmic", tone: "bad" },
        },
        {
          say: "Kind four is yield-bearing. Yield is the income money earns, like interest. These tokens pass on income from what backs them, so either their price rises over time or you receive extra tokens.",
          picture: { kind: "symbol", icon: "PlantBulk", label: "Yield-bearing", tone: "good" },
        },
        {
          say: "Now back to SOL. Before the fall, you swap your 4 SOL, worth $500, for 500 USDC. SOL then falls 20%: 4 SOL would be worth $400, but your 500 USDC are still worth about $500.",
          picture: {
            kind: "bars",
            items: [
              { label: "4 SOL", share: 0.8, value: "$400", tone: "warn" },
              { label: "500 USDC", share: 1, value: "$500", tone: "good" },
            ],
          },
        },
        {
          say: "The risk is that steadiness rests on trust. If only $450 sat behind 500 tokens, not every holder could get $1 back, and the price could slip below $1. Slipping away from the peg is called a depeg.",
          picture: {
            kind: "bars",
            items: [
              { label: "Tokens", share: 1, value: "500" },
              { label: "Reserves", share: 0.9, value: "$450", tone: "bad" },
            ],
          },
        },
        {
          say: "Each kind has its own weak spot. The issuer's bank could fail, locked crypto could crash faster than it can be sold, and code can have bugs.",
          picture: { kind: "symbol", icon: "ShieldBulk", label: "Different risks", tone: "warn" },
        },
        {
          say: "A common mix-up is thinking every stablecoin aims for $1. EURC follows the euro, so its dollar price moves with the euro. REUSD is built to grow in value, so it is not meant to stay at $1.",
          picture: { kind: "symbol", icon: "InfoCircle", label: "Not always $1" },
        },
        {
          say: "Another mix-up: stable does not mean free of risk. The issuer can also keep powers over the tokens, such as freezing them so they cannot move. A later lesson explains those powers.",
          picture: { kind: "symbol", icon: "LockBulk", label: "Stable, not risk-free", tone: "warn" },
        },
        {
          say: "Now I'll show you the Stablecoins page. Its Stablecoin supply card adds up the market cap of the 30 largest stablecoins, where market cap is price times the tokens in circulation. It also says how much of that is on Solana.",
          picture: { kind: "symbol", icon: "LayoutDashboardBulk", label: "Stablecoin supply" },
        },
        {
          say: "Below it, the Largest stablecoins table lists each coin's price, its change over 24 hours, and how many blockchains it lives on. A price older than 15 minutes is hidden and reads No fresh price.",
          picture: { kind: "symbol", icon: "ListBulk", label: "Largest stablecoins" },
        },
        {
          say: "Largest on Solana ranks the stablecoins with the most value on Solana itself. Tokens of the same coin on other blockchains are not counted there.",
          picture: { kind: "symbol", icon: "ChartCapsule", label: "Largest on Solana" },
        },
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
      terms: ["stablecoin", "peg", "mint", "freeze"],
    },
    {
      id: "depeg",
      title: "When a stablecoin depegs",
      minutes: 8,
      summary: "A stablecoin that drifts away from its target price has depegged; the further it drifts, the more it matters.",
      panels: [
        {
          say: "A shop gift card says $50, and the shop accepts it as $50. But if people fear the shop may close, some will sell their cards to others for $40 just to get cash now.",
          picture: { kind: "symbol", icon: "ReceiptDollarBulk", label: "Sold for $40", tone: "warn" },
        },
        {
          say: "A stablecoin works a bit like that card. It is a token, also called a coin: a unit of money recorded on a blockchain, which is a shared public record of who owns what. It aims for a steady price, called its peg, usually $1.",
          picture: { kind: "symbol", icon: "ScaleBulk", label: "Peg: $1" },
        },
        {
          say: "Its market price is what people actually pay each other for it on exchanges, the marketplaces where tokens trade. A depeg is when that market price moves well away from the peg.",
          picture: { kind: "range", inside: false, caption: "Away from the peg" },
        },
        {
          say: "Small moves are normal. A price of $0.998 or $1.002 just means buyers and sellers met a fraction of a cent from $1. My rough rule of thumb: within half a cent is a normal wiggle.",
          picture: { kind: "range", inside: true, caption: "Near $1" },
        },
        {
          say: "Normally arbitrage, buying cheap in one place and cashing in dear in another, holds the peg. The issuer, the company behind the token, lets big customers redeem tokens for $1 each. At $0.99 they buy and redeem, lifting the price.",
          picture: {
            kind: "bars",
            items: [
              { label: "Exchange", share: 0.99, value: "$0.99", tone: "warn" },
              { label: "Issuer", share: 1, value: "$1.00", tone: "good" },
            ],
          },
        },
        {
          say: "A depeg happens when that repair stops working. I'll go through the four usual causes: doubt about the reserves, paused redemptions, a bank or collateral problem, and thin trading.",
          picture: { kind: "symbol", icon: "ListBulk", label: "Four causes" },
        },
        {
          say: "Cause one is reserve doubt. The reserves are the money the issuer holds to pay $1 for each token. If people fear the reserves are short, they rush to sell before others do.",
          picture: { kind: "symbol", icon: "AlertTriangleBulk", label: "Reserve doubts", tone: "warn" },
        },
        {
          say: "Why the rush? If 1,000 tokens had only $900 behind them, the first holders to redeem would get $1 each and the last would get less, or nothing. Being early pays, so everyone hurries.",
          picture: {
            kind: "bars",
            items: [
              { label: "Tokens", share: 1, value: "1,000" },
              { label: "Reserves", share: 0.9, value: "$900", tone: "bad" },
            ],
          },
        },
        {
          say: "Cause two is paused redemptions. If the issuer stops or slows redeeming, arbitrage cannot work: nobody can buy at $0.97 and hand the tokens back for $1. Nothing pulls the price up quickly.",
          picture: { kind: "symbol", icon: "Clock", label: "Redeeming paused", tone: "warn" },
        },
        {
          say: "Cause three is a bank or collateral problem. Reserves at a bank that fails may be stuck. For a stablecoin backed by other crypto, called collateral, a crash in that crypto leaves less behind each token.",
          picture: { kind: "symbol", icon: "BuildingBankBulk", label: "Bank or collateral", tone: "bad" },
        },
        {
          say: "This has really happened. In 2023 USDC, a large dollar stablecoin, briefly fell below $1 after a bank holding part of its reserves failed, then recovered within days. In 2022 a large stablecoin run by code, not cash reserves, collapsed.",
          picture: { kind: "symbol", icon: "NewsBulk", label: "It has happened" },
        },
        {
          say: "Cause four is thin trading. Liquidity is how much you can buy or sell without moving the price much. When liquidity is thin, a burst of sellers pushes the price down fast, because few buyers are waiting.",
          picture: {
            kind: "bars",
            items: [
              { label: "Sellers", share: 1, value: "many", tone: "bad" },
              { label: "Buyers", share: 0.3, value: "few" },
            ],
          },
        },
        {
          say: "Say buyers are waiting for $2M of tokens within 2% of $1, where M means million. If holders try to sell $10M at once, the first $2M sells near $1, and the rest must find buyers at lower and lower prices.",
          picture: {
            kind: "bars",
            items: [
              { label: "Near $1", share: 0.2, value: "$2M" },
              { label: "For sale", share: 1, value: "$10M", tone: "bad" },
            ],
          },
        },
        {
          say: "A depeg can move in hours. I'll use one made-up example from here on. You hold 1,000 tokens of a dollar stablecoin, and at $1.00 each they are worth 1,000 × $1.00 = $1,000.",
          picture: { kind: "symbol", icon: "WalletBulk", label: "1,000 tokens, $1,000", tone: "good" },
        },
        {
          say: "At 9 in the morning, a report questions the reserves. By noon the price is $0.97, so your 1,000 tokens are worth 1,000 × $0.97 = $970. That is $30 less, a 3% loss.",
          picture: { kind: "coins", from: "$1,000", to: "$970", note: "By noon: $0.97", loss: true },
        },
        {
          say: "By evening the issuer slows redemptions, and the price falls to $0.90. Your tokens are now worth $900, a $100 loss in under a day, though you still hold exactly 1,000 tokens.",
          picture: {
            kind: "bars",
            items: [
              { label: "9 am", share: 1, value: "$1,000", tone: "good" },
              { label: "Noon", share: 0.97, value: "$970", tone: "warn" },
              { label: "Evening", share: 0.9, value: "$900", tone: "bad" },
            ],
          },
        },
        {
          say: "If the issuer then shows the reserves are fine, the price can climb back to $1. If not, it may never return. The price alone cannot tell you which.",
          picture: { kind: "symbol", icon: "InfoCircle", label: "No promises" },
        },
        {
          say: "During stress, exchanges also disagree. One might quote $0.97 while another still says $1.00. A three-cent gap like that means some markets are under pressure.",
          picture: {
            kind: "bars",
            items: [
              { label: "Exchange A", share: 0.97, value: "$0.97", tone: "warn" },
              { label: "Exchange B", share: 1, value: "$1.00" },
            ],
          },
        },
        {
          say: "This is hardest on people who thought they held safe dollars. Say you parked $5,000 in a dollar stablecoin to avoid price swings, so you hold 5,000 tokens.",
          picture: { kind: "symbol", icon: "ShieldBulk", label: "Safe dollars?", tone: "warn" },
        },
        {
          say: "At $0.90, those 5,000 tokens are worth 5,000 × $0.90 = $4,500. If you need the money that day and sell, the $500 loss is real, even if the price recovers later.",
          picture: { kind: "coins", from: "$5,000", to: "$4,500", note: "At $0.90", loss: true },
        },
        {
          say: "A common mix-up: a price away from $1 is not always a depeg. EURC follows the euro, and REUSD is built to grow in value. First check what a coin is meant to follow.",
          picture: { kind: "symbol", icon: "BulbBulk", label: "Check its target" },
        },
        {
          say: "Another mix-up: a big, well-known stablecoin cannot depeg. Size usually brings more buyers and sellers, but the 2023 example shows even a large one can slip.",
          picture: { kind: "symbol", icon: "CrownBulk", label: "Big can slip", tone: "warn" },
        },
        {
          say: "That is why the Stablecoins page shows prices but never labels a coin depegged. Its Largest stablecoins table shows each coin's Price and its 24h change, the move over 24 hours. Prices older than 15 minutes are hidden.",
          picture: { kind: "symbol", icon: "LayoutDashboardBulk", label: "Price and 24h" },
        },
        {
          say: "Tap a coin's name for its own page. Its Price card shows the price now and the lowest and highest over 30 days, and the Price, last 30 days chart shows how far it has strayed.",
          picture: { kind: "symbol", icon: "ChartLineBulk", label: "30-day range" },
        },
        {
          say: "Venue prices shows its lowest and highest dollar price across exchanges right now, with how many were counted. A wide gap means some markets are stressed.",
          picture: {
            kind: "bars",
            items: [
              { label: "Lowest", share: 0.97, value: "$0.97", tone: "warn" },
              { label: "Highest", share: 1, value: "$1.00" },
            ],
          },
        },
        {
          say: "Sell depth shows how much of the coin could be sold on all usable exchanges before its price falls 2%. That is liquidity again: a small sell depth means a rush of sellers moves the price fast.",
          picture: { kind: "symbol", icon: "ReceiptDollarBulk", label: "Sell depth" },
        },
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
      terms: ["peg", "stablecoin", "exitValue"],
    },
    {
      id: "issuer-powers",
      title: "Issuer powers",
      minutes: 7,
      summary: "Many stablecoin issuers can mint new tokens, and can freeze, take back or pause tokens, even ones in your wallet.",
      panels: [
        {
          say: "A bank can freeze your account if it suspects fraud or a court orders it. The bank holds that power because it runs the account, not you.",
          picture: { kind: "symbol", icon: "BuildingBankBulk", label: "Bank freeze" },
        },
        {
          say: "A stablecoin is a token, also called a coin: a unit of money on a blockchain, kept near a steady price such as $1. A blockchain is a shared public record of who owns what. The issuer is the company that creates it.",
          picture: { kind: "symbol", icon: "BuildingStoreBulk", label: "The issuer" },
        },
        {
          say: "A wallet is your account on the blockchain. Normally only you, with the secret key that controls it, can move the tokens inside.",
          picture: { kind: "symbol", icon: "WalletBulk", label: "Only you", tone: "good" },
        },
        {
          say: "Issuer powers are exceptions to that rule: controls the issuer keeps over its token, written into the token's own settings on the blockchain. Solwise checks four: mint, freeze, take back and pause.",
          picture: { kind: "symbol", icon: "CrownBulk", label: "Four powers" },
        },
        {
          say: "I'll use one example throughout. You hold 100 tokens of a dollar stablecoin, worth $100.",
          picture: { kind: "symbol", icon: "MoneybagBulk", label: "100 tokens, $100", tone: "good" },
        },
        {
          say: "Mint means creating new tokens. When a customer pays the issuer $1,000, it mints 1,000 new tokens for them. For a stablecoin this is normal, because that is how new tokens come to exist.",
          picture: { kind: "pair", left: { icon: "CurrencyDollarBulk", label: "$1,000 in" }, link: "mints", right: { icon: "MoneybagBulk", label: "1,000 tokens" } },
        },
        {
          say: "Minting never touches your 100 tokens. The risk is minting with no money coming in, so that the same reserves, the money held behind the tokens, cover more tokens.",
          picture: { kind: "symbol", icon: "AlertTriangleBulk", label: "Minting from nothing", tone: "warn" },
        },
        {
          say: "Say 500 tokens have $500 of reserves. Minting 100 more with no dollars paid in makes 600 tokens behind $500, about $0.83 each. Every token, yours included, is then backed by less than $1.",
          picture: {
            kind: "bars",
            items: [
              { label: "Before", share: 1, value: "$1.00", tone: "good" },
              { label: "After", share: 0.83, value: "$0.83", tone: "bad" },
            ],
          },
        },
        {
          say: "Freeze stops the tokens in one wallet from moving. If your wallet is frozen, you still own all 100 tokens, but cannot send, swap or sell any until the issuer unfreezes them.",
          picture: { kind: "symbol", icon: "LockBulk", label: "100 tokens stuck", tone: "warn" },
        },
        {
          say: "Take back, also called seizing, is stronger. The issuer can move tokens out of any wallet, or burn them, meaning destroy them. On Solana, the blockchain Solwise is built around, it is called a permanent delegate.",
          picture: { kind: "pair", left: { icon: "WalletBulk", label: "100 tokens" }, link: "taken by", right: { icon: "BuildingStoreBulk", label: "Issuer", tone: "bad" } },
        },
        {
          say: "Pause stops every transfer of the token, in every wallet, at once. While it lasts, none of your 100 tokens can move, and neither can anyone else's.",
          picture: { kind: "grid", count: 100, caption: "Every wallet stopped" },
        },
        {
          say: "Why keep these powers? Issuers are companies, and the law can require them to block money linked to crime or to sanctions, which are official bans on dealing with certain people. Freeze and take back let them obey.",
          picture: { kind: "symbol", icon: "ShieldBulk", label: "The law" },
        },
        {
          say: "They also help after a theft. If a thief steals 10,000 tokens, the issuer can freeze the thief's wallet before the tokens are swapped away, and may take them back for the owner.",
          picture: { kind: "pair", left: { icon: "WalletBulk", label: "Thief" }, link: "frozen", right: { icon: "LockBulk", label: "10,000 tokens", tone: "good" } },
        },
        {
          say: "That is the trade-off. A power that can stop a thief can also stop you, by mistake or by order, and you cannot overrule it. Protection and control come together.",
          picture: { kind: "symbol", icon: "ScaleBulk", label: "The trade-off", tone: "warn" },
        },
        {
          say: "Here is what is at stake. If your 100 tokens are frozen, your $100 is stuck until the issuer acts. If they are taken back, the $100 is gone from your wallet.",
          picture: {
            kind: "bars",
            items: [
              { label: "Normal", share: 1, value: "$100", tone: "good" },
              { label: "Frozen", share: 1, value: "stuck", tone: "warn" },
              { label: "Taken back", share: 0, value: "$0", tone: "bad" },
            ],
          },
        },
        {
          say: "Now let me show you how Solwise reads them on Solana. Each token there has a mint account: a small public record of its settings, including who may mint and who may freeze. Solwise reads it straight from the chain.",
          picture: { kind: "symbol", icon: "Search", label: "The mint account" },
        },
        {
          say: "If the record names someone who holds a power, Solwise shows Yes. If that slot is empty, nobody holds the power, and Solwise shows No.",
          picture: { kind: "pair", left: { icon: "LockBulk", label: "Slot filled" }, link: "shows", right: { icon: "Check", label: "Yes", tone: "warn" } },
        },
        {
          say: "If Solana gives back no readable record for the token, Solwise shows Unknown. Unknown is not No: it means nobody could confirm either way.",
          picture: { kind: "symbol", icon: "InfoCircle", label: "Unknown, not No" },
        },
        {
          say: "Many stablecoins also live on other blockchains. On Ethereum and blockchains built like it, Solwise reads the token's program, called a contract, and looks for commands named like blacklist, pause or mint. Names vary, so those chains show Yes or Unknown, never No.",
          picture: { kind: "symbol", icon: "ListBulk", label: "Yes or Unknown" },
        },
        {
          say: "I see this mix-up a lot: Yes means the power exists, not that it was ever used. It tells you who could act, not that they have acted or will.",
          picture: { kind: "symbol", icon: "BulbBulk", label: "Exists, not used" },
        },
        {
          say: "Another mix-up: no powers means no risk. A token with no issuer powers can still lose its peg, its steady price, because powers and reserves are separate questions.",
          picture: { kind: "symbol", icon: "AlertTriangleBulk", label: "Still risky", tone: "bad" },
        },
        {
          say: "On the Stablecoins page, the Freeze power card counts how many of the listed stablecoins on Solana can freeze, with a tag for any Unknown. The Take-back power card counts those that can take back, and how many can pause.",
          picture: { kind: "pair", left: { icon: "LockBulk", label: "Freeze power" }, link: "and", right: { icon: "ShieldBulk", label: "Take-back power" } },
        },
        {
          say: "The Issuer powers on Solana table gives each coin Yes, No or Unknown for all four powers.",
          picture: { kind: "symbol", icon: "LayoutGridBulk", label: "Yes, No, Unknown" },
        },
        {
          say: "Tap a coin's name in the Largest stablecoins table for its own page. There, Issuer powers by chain shows one row per blockchain, and chains Solwise cannot read yet say Not checked on this chain.",
          picture: { kind: "symbol", icon: "Stack2Bulk", label: "By chain" },
        },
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
