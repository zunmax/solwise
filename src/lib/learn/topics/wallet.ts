import type { Topic } from "../types";

export const WALLET: Topic = {
  id: "wallet",
  title: "Your wallet",
  blurb: "Check any Solana wallet: what it holds, what it could really be sold for, and what earns nothing.",
  lessons: [
    {
      id: "wallet",
      title: "What a wallet shows",
      minutes: 9,
      summary: "A Solana wallet address is public; anyone can paste it into Holdings to see what it holds.",
      panels: [
        {
          say: "Think of a bank account. It has an account number you can hand out so people can pay you, and a password you never hand out, because the password is what moves the money.",
          picture: { kind: "pair", left: { icon: "BuildingBankBulk", label: "Account number" }, link: "and", right: { icon: "LockBulk", label: "Password", tone: "warn" } },
        },
        {
          say: "Behind the account, the bank keeps a record: every payment in and out, and the balance left. Only you and the bank can see it, and you trust the bank to keep it right.",
          picture: { kind: "symbol", icon: "ReceiptDollarBulk", label: "Bank's record" },
        },
        {
          say: "Solana swaps the bank's private record for a blockchain: one shared public record of who owns what. Many computers around the world each keep a copy and check every change before it is added.",
          picture: { kind: "symbol", icon: "LayoutGridBulk", label: "Shared record" },
        },
        {
          say: "Each change to that record is a transaction: an instruction such as send 2 SOL from this account to that one. SOL is Solana's own coin. Once a transaction is added, it stays in the record for good.",
          picture: { kind: "pair", left: { icon: "WalletBulk", label: "Account A" }, link: "2 SOL", right: { icon: "WalletBulk", label: "Account B" } },
        },
        {
          say: "Besides SOL, the record tracks tokens: digital coins that anyone can create on Solana. USDC, for example, is a stablecoin, a token built to stay at $1.",
          picture: { kind: "symbol", icon: "Stack2Bulk", label: "Tokens" },
        },
        {
          say: "Your account on Solana has an address: a string of 32 to 44 letters and numbers. It works like the account number. You can give it out freely, and people use it to send you tokens.",
          picture: { kind: "pair", left: { icon: "Stack2Bulk", label: "Tokens" }, link: "sent to", right: { icon: "WalletBulk", label: "Your address" } },
        },
        {
          say: "The password is a private key, a secret number that belongs to the address. Wallet apps usually show it as a recovery phrase of 12 or 24 words. Whoever has those words controls everything at the address.",
          picture: { kind: "symbol", icon: "BookBulk", label: "12 or 24 words", tone: "bad" },
        },
        {
          say: "A wallet is the app that keeps that secret for you. Despite the name, your tokens are not inside the app. They sit in Solana's record, and the wallet holds the key that can move them.",
          picture: { kind: "symbol", icon: "WalletBulk", label: "Holds the key" },
        },
        {
          say: "To move tokens, the wallet makes a signature: a code built from your private key and the exact transaction. The network checks it against your address, and the signature never reveals the key itself.",
          picture: { kind: "pair", left: { icon: "LockBulk", label: "Private key" }, link: "signs", right: { icon: "ReceiptDollarBulk", label: "Transaction" } },
        },
        {
          say: "Every transaction also pays a network fee to the computers that add it to the record. On Solana it is small, usually well under a cent, and paid in SOL, so a wallet needs a little SOL to move anything.",
          picture: { kind: "symbol", icon: "CirclePercentageBulk", label: "Small fee in SOL" },
        },
        {
          say: "When a website asks your wallet to approve or sign, it is asking for that signature. The request can do far more than log you in: it can send tokens, or give someone the right to move them later.",
          picture: { kind: "symbol", icon: "AlertTriangleBulk", label: "Read before signing", tone: "warn" },
        },
        {
          say: "So signing something you don't understand is how many wallets get emptied. A fake site can show a friendly button while the request underneath sends everything away. A signed transaction can't be taken back.",
          picture: { kind: "symbol", icon: "X", label: "Can't undo", tone: "bad" },
        },
        {
          say: "Who holds the keys is called custody. On an exchange, a company that buys and sells tokens for you, the company holds the keys. Your balance there is the company's promise to pay you.",
          picture: { kind: "pair", left: { icon: "BuildingStoreBulk", label: "Exchange" }, link: "holds", right: { icon: "LockBulk", label: "The keys" } },
        },
        {
          say: "With your own wallet, no company stands between you and your tokens, but nobody can reset your password either. With an exchange, you rely on the company staying honest and able to pay.",
          picture: { kind: "symbol", icon: "ScaleBulk", label: "Two kinds of custody" },
        },
        {
          say: "If you lose your recovery phrase and your device, the tokens stay in the record, but nobody can move them again. There is no help desk that can bring the key back.",
          picture: { kind: "symbol", icon: "LockBulk", label: "Locked out for good", tone: "bad" },
        },
        {
          say: "Here's the part that surprises people. Because the record is public, anyone can look up what any address holds and every transaction it has made. No password is needed to look.",
          picture: { kind: "symbol", icon: "Search", label: "Open to read" },
        },
        {
          say: "That openness is why Solwise can check a wallet with only its address. It never asks for your recovery phrase, never asks you to connect a wallet, and never asks you to sign anything.",
          picture: { kind: "symbol", icon: "ShieldBulk", label: "Address only", tone: "good" },
        },
        {
          say: "Let's follow one wallet. You paste its address into Holdings and press Check wallet. Solwise asks CoinGecko, a crypto data service, for the balances: how many of each token sit at that address.",
          picture: { kind: "pair", left: { icon: "WalletBulk", label: "Address" }, link: "paste", right: { icon: "ListBulk", label: "Balances" } },
        },
        {
          say: "Say it holds 10 SOL and 500 USDC. Those balances say how many tokens, not how much money. To get money, Solwise needs each token's price: what one of it sells for right now.",
          picture: { kind: "pair", left: { icon: "Stack2Bulk", label: "10 SOL" }, link: "and", right: { icon: "CurrencyDollarBulk", label: "500 USDC" } },
        },
        {
          say: "For a token CoinGecko lists, Solwise uses CoinGecko's market price if it is under 15 minutes old. Otherwise it uses the price in the token's biggest trading pool, a pot of two tokens people swap between.",
          picture: { kind: "symbol", icon: "Clock", label: "Under 15 minutes" },
        },
        {
          say: "Value is amount times price. Say SOL is $150 and USDC is $1: 10 × $150 = $1,500 of SOL, and 500 × $1 = $500 of USDC.",
          picture: {
            kind: "bars",
            items: [
              { label: "SOL", share: 1, value: "$1,500" },
              { label: "USDC", share: 0.33, value: "$500" },
            ],
          },
        },
        {
          say: "Wallet value adds them up: $1,500 + $500 = $2,000, plus any deposits with Kamino or Jupiter Lend, less what was borrowed there. Tokens with no price add nothing, and lookalikes, fakes that copy a famous coin's symbol, are left out.",
          picture: { kind: "coins", from: "$1,500", to: "$2,000", note: "+ $500 USDC" },
        },
        {
          say: "The tag beside it is the 24-hour change. Say SOL was $140 a day ago: the wallet was then worth $1,400 + $500 = $1,900. Now it's $2,000, so it's up $100, about 5.3%.",
          picture: {
            kind: "bars",
            items: [
              { label: "A day ago", share: 0.95, value: "$1,900" },
              { label: "Now", share: 1, value: "$2,000", tone: "good" },
            ],
          },
        },
        {
          say: "Open also means exposed. If you post your address beside your name, anyone can see your $2,000 and every payment you make. And anyone who gets your recovery phrase can send all $2,000 away.",
          picture: { kind: "coins", from: "$2,000", to: "$0", note: "Phrase shared", loss: true },
        },
        {
          say: "A common mix-up is thinking that pasting your address into a site gives it power over your money. It doesn't: an address only lets people look and send to you. Moving tokens out needs your signature.",
          picture: { kind: "pair", left: { icon: "Search", label: "Look", tone: "good" }, link: "not", right: { icon: "X", label: "Move", tone: "bad" } },
        },
        {
          say: "Now the rest of Holdings. Token risks counts tokens whose issuer, the company or person that made them, can freeze them: stop them moving. USDC's issuer can, so here it reads 1 can be frozen, 0 lookalikes.",
          picture: { kind: "symbol", icon: "AlertTriangleBulk", label: "1 can be frozen", tone: "warn" },
        },
        {
          say: "Exit value is how much could be sold before prices fall 2%. SOL and USDC have plenty of buyers, so all $2,000 should count as sellable here. A later lesson goes deeper.",
          picture: { kind: "grid", count: 100, caption: "100 in 100 sellable" },
        },
        {
          say: "Below the cards, Idle money shows tokens earning nothing and what they could earn. Holdings by value charts the 12 largest holdings. The Tokens table lists each token's amount, price, value, 24-hour change and issuer powers.",
          picture: { kind: "symbol", icon: "LayoutDashboardBulk", label: "Holdings page" },
        },
        {
          say: "After the Exit value table comes Profit and loss: what the wallet made or lost on each token it swapped, meaning traded for another token, on Solana. Made on sales counts what it sold; On what is held counts the rest at today's price.",
          picture: { kind: "symbol", icon: "TrendingUpBulk", label: "Made or lost" },
        },
        {
          say: "Profit and loss is worked out from the wallet's swaps. Tokens that arrived by transfer have no buy price, so their gains can look larger than they really were.",
          picture: { kind: "symbol", icon: "InfoCircle", label: "No buy price", tone: "warn" },
        },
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
      terms: ["freeze", "lookalike", "exitValue", "idle"],
    },
    {
      id: "lookalikes",
      title: "Lookalike tokens",
      minutes: 8,
      summary: "A lookalike copies a famous coin's symbol to trick you; Solwise leaves it out of your wallet's value.",
      panels: [
        {
          say: "Think of a fake designer bag. It can carry the famous logo, stitched perfectly, and still come from a backstreet workshop. The logo tells you what it claims to be, not where it came from.",
          picture: { kind: "pair", left: { icon: "ShieldBulk", label: "Real bag", tone: "good" }, link: "or", right: { icon: "AlertTriangleBulk", label: "Copy", tone: "bad" } },
        },
        {
          say: "Tokens can be copied the same way. Quick recap: a token is a digital coin recorded on Solana, the shared public record of who owns what. Your wallet is the app that controls your address, the account number tokens are sent to.",
          picture: { kind: "symbol", icon: "WalletBulk", label: "Your address" },
        },
        {
          say: "Anyone can create a token on Solana. The creator picks a name, a symbol, which is the short label like USDC or SOL, and a picture. Nothing checks that those are original.",
          picture: { kind: "symbol", icon: "Stack2Bulk", label: "Anyone can create" },
        },
        {
          say: "What the creator can't copy is the mint address: the token's own account on Solana, with an address no other token can share. Every coin of that token points back to it.",
          picture: { kind: "symbol", icon: "Check", label: "Mint address", tone: "good" },
        },
        {
          say: "So real USDC and a copy called USDC can look the same in a wallet: same name, same symbol, even the same picture. Only their mint addresses differ.",
          picture: { kind: "pair", left: { icon: "CurrencyDollarBulk", label: "Real USDC", tone: "good" }, link: "or", right: { icon: "AlertTriangleBulk", label: "Fake USDC", tone: "bad" } },
        },
        {
          say: "That makes the mint address the only real proof of which token you hold. The issuer, the company that makes the real token, publishes its mint, and CoinGecko shows it on the coin's page.",
          picture: { kind: "symbol", icon: "Search", label: "Compare mints" },
        },
        {
          say: "Solwise calls a token a lookalike when two things are true. CoinGecko, a crypto data service, hasn't listed it, and its symbol matches one of the 250 biggest coins by market cap: price times coins in circulation.",
          picture: { kind: "symbol", icon: "Copy", label: "Copied symbol", tone: "bad" },
        },
        {
          say: "Why make one? A copy costs little to create and send, and a famous symbol borrows trust it hasn't earned. Lookalikes are a common tool in wallet scams.",
          picture: { kind: "symbol", icon: "FlameBulk", label: "Cheap to make", tone: "warn" },
        },
        {
          say: "Here's how such a scam usually works, step by step. First, the scammer creates a token named after a famous coin, or after a reward, and sends small amounts of it to many wallets at once.",
          picture: { kind: "pair", left: { icon: "AlertTriangleBulk", label: "Scammer", tone: "bad" }, link: "sends", right: { icon: "WalletBulk", label: "Many wallets" } },
        },
        {
          say: "Second, the token carries a hook: a name, picture or note that mentions a website, often promising a reward to claim. Your wallet shows it right beside your real tokens.",
          picture: { kind: "symbol", icon: "ExternalLink", label: "Bait link", tone: "bad" },
        },
        {
          say: "Third, the website looks like a real platform. It asks you to connect your wallet, which shares your address, and then to approve a request, which needs your signature: an approval code made with your private key, the wallet's secret.",
          picture: { kind: "pair", left: { icon: "ExternalLink", label: "Fake site", tone: "bad" }, link: "asks", right: { icon: "LockBulk", label: "Your signature" } },
        },
        {
          say: "Fourth, that request isn't a reward claim. It sends your tokens to the scammer, or gives them the right to move them later. Once signed and added to Solana's record, it can't be reversed.",
          picture: { kind: "symbol", icon: "ArrowRight", label: "Gone for good", tone: "bad" },
        },
        {
          say: "Some lookalikes also fake a price. An unlisted token's price comes from its pool, a pot of two tokens people swap between. Whoever makes the pool sets its starting price, so a fake USDC can show $1.",
          picture: { kind: "pair", left: { icon: "AlertTriangleBulk", label: "Fake USDC", tone: "bad" }, link: "pool says", right: { icon: "CurrencyDollarBulk", label: "$1" } },
        },
        {
          say: "Here's an example. Your wallet holds 500 real USDC and 10,000 lookalike USDC. Counted at $1 each, the wallet would look like it holds $10,500.",
          picture: {
            kind: "bars",
            items: [
              { label: "Real", share: 0.05, value: "$500", tone: "good" },
              { label: "Lookalike", share: 1, value: "$10,000", tone: "bad" },
            ],
          },
        },
        {
          say: "That's the trick: a big surprise balance makes people curious enough to visit a site to sell or claim it. Trying to cash it out is often where the dangerous signature is asked for.",
          picture: { kind: "symbol", icon: "BulbBulk", label: "Curiosity trap", tone: "warn" },
        },
        {
          say: "And the money was never there. The fake's pool might hold only $20 of real USDC. Nobody can pay you $10,000 out of a $20 pot.",
          picture: { kind: "coins", from: "$10,000", to: "$20", note: "Real money", loss: true },
        },
        {
          say: "Solwise checks every token in turn. First, is its mint address linked to a coin CoinGecko lists? If not, does its symbol match one of the 250 biggest coins?",
          picture: { kind: "pair", left: { icon: "Search", label: "Listed?" }, link: "if not", right: { icon: "Search", label: "Famous symbol?" } },
        },
        {
          say: "If it's unlisted and the symbol matches, Solwise marks it Lookalike and leaves its value out. In our example, the wallet value shows $500, not $10,500.",
          picture: { kind: "symbol", icon: "ShieldBulk", label: "Left out of value", tone: "good" },
        },
        {
          say: "The rule has limits. A copy of a smaller coin's symbol, outside the biggest 250, isn't flagged, and neither is an unlisted token with a name of its own. Both can still be scams.",
          picture: { kind: "symbol", icon: "InfoCircle", label: "Not every risk", tone: "warn" },
        },
        {
          say: "A symbol changed by one letter, such as USDCC, doesn't match, so it isn't flagged either. And the check only covers tokens in the wallet: it can't spot a fake website.",
          picture: { kind: "symbol", icon: "AlertTriangleBulk", label: "Close copies", tone: "warn" },
        },
        {
          say: "Being listed isn't a safety stamp either. A listed token is never called a lookalike, but it can still lose value or have an issuer who can freeze it, meaning stop it moving.",
          picture: { kind: "symbol", icon: "ScaleBulk", label: "Not a stamp" },
        },
        {
          say: "A common mix-up is thinking the same name and symbol mean the same token. They don't. Only the mint address proves which token you hold.",
          picture: { kind: "pair", left: { icon: "CurrencyDollarBulk", label: "Same symbol" }, link: "is not", right: { icon: "X", label: "Same token", tone: "bad" } },
        },
        {
          say: "Another is fearing that a lookalike in your wallet has already taken something. Holding it moves nothing. The danger starts if you follow its links or sign what a site asks you to.",
          picture: { kind: "symbol", icon: "X", label: "Don't sign", tone: "bad" },
        },
        {
          say: "On Holdings, a lookalike gets a red Lookalike badge by its symbol. Its Price column may still show the $1 from its own pool, but its Value column says Left out, and it shows letters instead of the famous coin's logo.",
          picture: { kind: "pair", left: { icon: "ListBulk", label: "Tokens table" }, link: "shows", right: { icon: "AlertTriangleBulk", label: "Lookalike", tone: "bad" } },
        },
        {
          say: "The Token risks card counts lookalikes in a red tag. They're also kept out of the wallet value, the 24-hour change, the Holdings by value chart, Exit value and Idle money.",
          picture: {
            kind: "bars",
            items: [
              { label: "Claimed", share: 1, value: "$10,500", tone: "bad" },
              { label: "Counted", share: 0.05, value: "$500", tone: "good" },
            ],
          },
        },
        {
          say: "To see a token's mint, use the copy button beside its symbol in the Tokens table. You can then compare it with the mint shown on the coin's CoinGecko page.",
          picture: { kind: "symbol", icon: "Copy", label: "Copy the mint" },
        },
      ],
      playground: {
        kind: "spot",
        prompt: "Spot the lookalikes. Tap the tokens that copy a famous symbol without being listed.",
        items: [
          { label: "USDC", detail: "Listed on CoinGecko, real mint", pick: false, why: "Listed with its real mint, so it's the real USDC." },
          { label: "USDC", detail: "Not listed, arrived on its own", pick: true, why: "A famous symbol on an unlisted token is a lookalike." },
          { label: "SOL", detail: "Solana's own coin", pick: false, why: "This is the real SOL." },
          { label: "USDT", detail: "Not listed, claims a big value", pick: true, why: "A copied symbol with no listing is a lookalike, whatever price it claims." },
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
      terms: ["lookalike"],
    },
    {
      id: "exit-value",
      title: "What you could really sell",
      minutes: 8,
      summary: "Exit value is how much of your wallet could be sold before prices fall 2%.",
      panels: [
        {
          say: "Picture a small village market. Mangoes sell for $1 each, and buyers want about 50 today. If you arrive with 5,000 mangoes, you'd have to keep cutting your price to sell them all.",
          picture: { kind: "pair", left: { icon: "BuildingStoreBulk", label: "5,000 mangoes" }, link: "few buyers", right: { icon: "TrendingDownBulk", label: "Lower price", tone: "bad" } },
        },
        {
          say: "Tokens work the same way. A token is a digital coin on Solana, and its price is what recent trades paid for one. Amount times price gives its value on paper.",
          picture: { kind: "symbol", icon: "ReceiptDollarBulk", label: "Paper value" },
        },
        {
          say: "But that price is only true for small amounts. It tells you what the last buyer paid, not what the next hundred buyers will pay.",
          picture: { kind: "symbol", icon: "InfoCircle", label: "Last trade only" },
        },
        {
          say: "Liquidity means how much buying is ready right now. A token with deep liquidity has buyers waiting for large amounts; a thin one has buyers for only a little.",
          picture: { kind: "symbol", icon: "Activity", label: "Liquidity" },
        },
        {
          say: "Buyers wait in two places. On an exchange, a marketplace for tokens, they sit in an order book: a list of offers to buy, each for an amount at a set price.",
          picture: { kind: "symbol", icon: "ListBulk", label: "Order book" },
        },
        {
          say: "When you sell, your sale fills the highest offer first. When that runs out, it moves to the next, lower offer, so a big sale walks down the list and the price slides.",
          picture: { kind: "symbol", icon: "TrendingDownBulk", label: "Price slides", tone: "bad" },
        },
        {
          say: "On Solana, buying also waits in pools. A pool is a pot of two tokens, say yours and USDC, a token built to stay at $1. There is no list of offers; a formula sets the price.",
          picture: { kind: "pair", left: { icon: "Stack2Bulk", label: "Your token" }, link: "swap", right: { icon: "CurrencyDollarBulk", label: "USDC" } },
        },
        {
          say: "You put your token in and take USDC out. The pool now holds more of your token and less USDC, so the formula prices your token lower for the next seller.",
          picture: { kind: "pair", left: { icon: "Stack2Bulk", label: "More tokens" }, link: "means", right: { icon: "TrendingDownBulk", label: "Lower price" } },
        },
        {
          say: "Sell depth puts a number on liquidity: how much you could sell before the price falls by a set amount. Solwise's exit value uses a 2% fall.",
          picture: { kind: "symbol", icon: "ScaleBulk", label: "Sell depth" },
        },
        {
          say: "Exit value is how much of a holding could be sold before its price drops 2%. It's Solwise's own estimate of what is really sellable right now, not a promise.",
          picture: { kind: "symbol", icon: "ArrowsExchangeBulk", label: "Sellable within 2%" },
        },
        {
          say: "Why care? Value on paper assumes you could sell everything at today's price. When buyers are thin, a wallet can look rich and still be hard to turn back into dollars.",
          picture: { kind: "symbol", icon: "AlertTriangleBulk", label: "Rich on paper", tone: "warn" },
        },
        {
          say: "Let's follow one example. You hold a token worth $40,000 on paper. Its biggest pool holds $1,000,000: $500,000 of the token and $500,000 of USDC.",
          picture: {
            kind: "bars",
            items: [
              { label: "You hold", share: 0.04, value: "$40,000" },
              { label: "Pool", share: 1, value: "$1M" },
            ],
          },
        },
        {
          say: "In a simple pool like this, selling about half of 1% of the pool's total pushes the price down 2%. Here that's about $5,076, so your exit value is $5,076.",
          picture: { kind: "range", inside: true, caption: "$5,076 within 2%" },
        },
        {
          say: "$5,076 out of $40,000 is 12.7%. So only about 13 of every 100 dollars you hold could be sold before the price falls 2%.",
          picture: { kind: "grid", count: 13, caption: "13 in 100 sellable" },
        },
        {
          say: "What if you sold all $40,000 at once? Before any fee, the pool would pay you about $37,037.",
          picture: { kind: "coins", from: "$40,000", to: "$37,037", note: "All at once", loss: true },
        },
        {
          say: "The $2,963 gap between $40,000 and $37,037 is called slippage: the difference between the price you expected and the price you actually got. Here it's 7.4% of the value on paper.",
          picture: { kind: "slice", main: "$37,037", cut: "$2,963" },
        },
        {
          say: "Price impact is how far your own sale moves the price. Here the price ends about 14.3% lower, and that hits everyone holding the token, not only you.",
          picture: { kind: "range", inside: false, caption: "Price 14.3% lower" },
        },
        {
          say: "Would selling in parts help? Not if the parts come straight after each other. Eight sales of $5,000 in a row leave the pool where one $40,000 sale would, so you still get about $37,037.",
          picture: {
            kind: "bars",
            items: [
              { label: "1 sale", share: 1, value: "$37,037" },
              { label: "8 in a row", share: 1, value: "$37,037" },
            ],
          },
        },
        {
          say: "Parts help only if buyers refill the pool between them. Each $5,000 sale into the full pool pays about $4,950 and moves the price about 2%.",
          picture: { kind: "coins", from: "$5,000", to: "$4,950", note: "One part", loss: true },
        },
        {
          say: "If the price recovered each time, eight parts would bring about $39,604 instead of $37,037. But nothing promises buyers will come back, and the price may keep falling while you wait.",
          picture: {
            kind: "bars",
            items: [
              { label: "All at once", share: 0.94, value: "$37,037", tone: "warn" },
              { label: "Refilled", share: 1, value: "$39,604" },
            ],
          },
        },
        {
          say: "Fees come on top. Say the pool keeps 0.25% of what you put in as its fee: you'd receive about $36,951 instead of $37,037. Adding the trade to Solana's record also costs a small network fee in SOL.",
          picture: { kind: "slice", main: "$36,951", cut: "Fees" },
        },
        {
          say: "A thin market can trap you. If another holder sells $40,000 first, the price falls 14.3% before you start, and your $40,000 is worth about $34,294 on paper.",
          picture: { kind: "coins", from: "$40,000", to: "$34,294", note: "Someone sold first", loss: true },
        },
        {
          say: "The pool's total has also shrunk, so your exit value drops to about $4,700. When bad news hits, everyone rushes for the same small door, and each later seller gets a lower price.",
          picture: { kind: "symbol", icon: "AlertTriangleBulk", label: "Thin market trap", tone: "bad" },
        },
        {
          say: "Solwise does this for your 25 largest holdings worth $1 or more. For a coin CoinGecko lists, it adds up the buying within 2% across its busiest markets. For other tokens, it uses the pool sum above.",
          picture: { kind: "pair", left: { icon: "ListBulk", label: "Order books" }, link: "or", right: { icon: "ArrowsExchangeBulk", label: "Biggest pool" } },
        },
        {
          say: "It never counts more than you hold. $10,000 of USDC, which has deep buying, counts as $10,000 sellable, however much more the market could take.",
          picture: { kind: "symbol", icon: "Check", label: "Capped at value", tone: "good" },
        },
        {
          say: "A common mix-up is thinking exit value is what you'd receive. It isn't: it's how much you could sell before a 2% drop, and you'd get a bit less. The rest isn't lost either, just hard to sell all at once right now.",
          picture: { kind: "symbol", icon: "InfoCircle", label: "Not a payout" },
        },
        {
          say: "Another is treating exit value as fixed. It changes as buyers arrive and leave and as prices move. It's a snapshot of right now.",
          picture: { kind: "dots", caption: "Depth keeps changing" },
        },
        {
          say: "On Holdings, the Exit value card shows the sellable total and its share of the wallet's tokens. With our token plus that $10,000 of USDC, that's $15,076 of $50,000: 30.2%.",
          picture: {
            kind: "bars",
            items: [
              { label: "On paper", share: 1, value: "$50,000" },
              { label: "Sellable", share: 0.3, value: "$15,076", tone: "brand" },
            ],
          },
        },
        {
          say: "The Exit value table colours each token: green when all of it can be sold, amber for half or more, red for less than half. Our token, at 12.7%, shows red; the USDC shows green.",
          picture: {
            kind: "bars",
            items: [
              { label: "All", share: 1, value: "100%", tone: "good" },
              { label: "Half or more", share: 0.6, value: "50%+", tone: "warn" },
              { label: "Under half", share: 0.13, value: "12.7%", tone: "bad" },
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
      minutes: 8,
      summary: "Stablecoins, SOL and BTC that just sit in a wallet earn nothing; Solwise shows what they could earn.",
      panels: [
        {
          say: "Think of cash in a kitchen drawer versus money in a savings account. The drawer pays nothing. The bank pays you interest, because it lends your money on to borrowers.",
          picture: { kind: "pair", left: { icon: "MoneybagBulk", label: "Drawer" }, link: "vs", right: { icon: "BuildingBankBulk", label: "Savings" } },
        },
        {
          say: "A crypto wallet, the app that controls your Solana address, is more like the drawer. The tokens in it, digital coins recorded on Solana, just sit there and earn nothing on their own.",
          picture: { kind: "coins", from: "$1,000", to: "$1,000", note: "1 year sitting" },
        },
        {
          say: "Solwise calls this idle money: stablecoins, SOL and BTC sitting as they are. A stablecoin is a token built to stay at $1, like USDC; SOL is Solana's own coin. BTC means bitcoin tokens on Solana.",
          picture: { kind: "symbol", icon: "WalletBulk", label: "Idle money" },
        },
        {
          say: "What idle money gives up has a name: opportunity cost, the value of the best choice you didn't take. Cash in a drawer costs nothing to keep, but it gives up the interest a savings account would pay.",
          picture: { kind: "symbol", icon: "BulbBulk", label: "Opportunity cost" },
        },
        {
          say: "Yield is what an option pays you in a year, as a percent of what you put in. At 4%, $1,000 earns about $40 in a year.",
          picture: { kind: "coins", from: "$1,000", to: "$1,040", note: "at 4%" },
        },
        {
          say: "A yield always comes from somewhere. On Solana the common sources are borrowers paying interest, the network paying staking rewards, and traders paying swap fees.",
          picture: { kind: "symbol", icon: "PlantBulk", label: "Sources of yield" },
        },
        {
          say: "Lending: you deposit tokens in a lending market, a shared pot that borrowers draw from. Borrowers pay interest, and most of it is shared among the depositors.",
          picture: { kind: "pair", left: { icon: "WalletBulk", label: "You deposit" }, link: "lent to", right: { icon: "BuildingBankBulk", label: "Borrowers" } },
        },
        {
          say: "Staking: you lock SOL with a validator, one of the computers that run Solana and check its record. The network pays rewards in SOL, and you get a share.",
          picture: { kind: "symbol", icon: "LockBulk", label: "Staked SOL" },
        },
        {
          say: "A liquid staking token, such as JitoSOL, is a token you get for staked SOL. It grows in value against SOL as rewards come in, so holding it already earns.",
          picture: { kind: "symbol", icon: "TrendingUpBulk", label: "Grows against SOL", tone: "good" },
        },
        {
          say: "Pools: you add two tokens to a pool, a pot traders swap between, and earn a share of the fee each trade pays. If the two prices move apart, that can cost you.",
          picture: { kind: "slice", main: "Swap fee", cut: "Your share" },
        },
        {
          say: "Why does it matter? Idle money's cost is invisible: no bill arrives. Solwise puts a number on it, so you can weigh it against the risks of moving the money, which come later in this story.",
          picture: { kind: "symbol", icon: "ScaleBulk", label: "Weigh it up" },
        },
        {
          say: "Let's follow one wallet. It holds 2,000 USDC worth $2,000, 10 SOL worth $1,500 at $150 each, 5 JitoSOL, and $6 of USDT, another stablecoin.",
          picture: {
            kind: "bars",
            items: [
              { label: "USDC", share: 1, value: "$2,000" },
              { label: "SOL", share: 0.75, value: "$1,500" },
              { label: "USDT", share: 0.003, value: "$6" },
            ],
          },
        },
        {
          say: "Step one: Solwise leaves out tokens CoinGecko doesn't list, lookalikes that copy a famous coin's symbol, and anything worth under $10. The $6 of USDT is under $10, so it's skipped.",
          picture: { kind: "symbol", icon: "X", label: "Under $10 skipped" },
        },
        {
          say: "Step two: it skips tokens that already earn, such as JitoSOL and stablecoins that pay their own yield. So the 5 JitoSOL aren't idle.",
          picture: { kind: "symbol", icon: "Check", label: "Already earning", tone: "good" },
        },
        {
          say: "Step three: it sorts the rest by what they move with. USDC goes with dollars, SOL with SOL, and any token priced within 2% of one bitcoin with BTC. Dollars are only matched with dollar options.",
          picture: { kind: "pair", left: { icon: "CurrencyDollarBulk", label: "USDC" }, link: "matched with", right: { icon: "ListBulk", label: "Dollar options" } },
        },
        {
          say: "Step four: for each kind, Solwise looks in its Yield finder, its list of ways to earn on Solana, and picks the highest yield that passes the Safe rule.",
          picture: { kind: "pair", left: { icon: "ListBulk", label: "Yield finder" }, link: "best", right: { icon: "ShieldBulk", label: "Safe option", tone: "good" } },
        },
        {
          say: "The Safe rule asks for a safety score of 75% or more, which is Solwise's own rating of the token you end up holding, at least $10M in the option, and money free to leave.",
          picture: { kind: "grid", count: 75, caption: "Safety 75%+" },
        },
        {
          say: "The yield it uses is the 7-day average where the platform publishes one, so a single busy day doesn't put an option on top.",
          picture: { kind: "dots", caption: "7-day average" },
        },
        {
          say: "Step five: a year's earnings are value times yield. Say the dollar option pays 4% and the SOL option 6%. That's $2,000 × 4% = $80 and $1,500 × 6% = $90: $170 a year.",
          picture: {
            kind: "bars",
            items: [
              { label: "USDC", share: 0.89, value: "$80" },
              { label: "SOL", share: 1, value: "$90" },
            ],
          },
        },
        {
          say: "Moving money into an option brings risks that idle money doesn't have, and none of these figures is promised. Risk one: the rate can fall. If the dollar option drops from 4% to 2%, the $80 becomes $40.",
          picture: {
            kind: "bars",
            items: [
              { label: "At 4%", share: 1, value: "$80" },
              { label: "At 2%", share: 0.5, value: "$40", tone: "warn" },
            ],
          },
        },
        {
          say: "Risk two: the token's price can move. The SOL option pays in SOL: 0.6 SOL a year, worth $90 at $150. If SOL falls to $120, that's $72, and your 10 SOL are worth $1,200.",
          picture: { kind: "coins", from: "$1,500", to: "$1,200", note: "SOL at $120", loss: true },
        },
        {
          say: "Stablecoins can slip too, even while idle. They're built to stay at $1 but aren't guaranteed to. If one trades at $0.95, $2,000 of it is worth $1,900.",
          picture: { kind: "symbol", icon: "CurrencyDollarBulk", label: "Built for $1", tone: "warn" },
        },
        {
          say: "Risk three: the platform itself. Every option runs on programs, code on Solana that holds the deposits. A bug or a hack can lose money, and Solwise's safety score doesn't cover that.",
          picture: { kind: "symbol", icon: "AlertTriangleBulk", label: "Bugs and hacks", tone: "bad" },
        },
        {
          say: "Risk four: getting out again. In a lending market, you can withdraw only what isn't lent out. At 95% lent out, only 5% is free to withdraw, and the rest waits for borrowers to repay.",
          picture: { kind: "grid", count: 5, caption: "5 in 100 free" },
        },
        {
          say: "The Safe rule screens some of this: options 95% or more lent out, with withdrawals waiting, or with under $1M of buyers to sell into are left out. But Safe isn't risk-free; it can't foresee a hack or a price fall.",
          picture: { kind: "symbol", icon: "ShieldBulk", label: "Safe, not risk-free", tone: "warn" },
        },
        {
          say: "Moving money also means signing transactions, instructions that move your tokens, and paying a small network fee for each. A fake copy of a platform's website can ask for the same signature and empty the wallet.",
          picture: { kind: "symbol", icon: "ExternalLink", label: "Fake sites", tone: "bad" },
        },
        {
          say: "A common mix-up is thinking idle means you've made a mistake, or that Solwise will move the money for you. Neither is true. Idle is only a description, and Solwise only reads; it can't move a single token.",
          picture: { kind: "symbol", icon: "LockBulk", label: "Read only" },
        },
        {
          say: "On Holdings, the Idle money panel lists each idle token with its value, the best Safe option and its platform, the yield, and what it would pay in a year. Select an option's name to open its page, with its safety breakdown and fees.",
          picture: { kind: "symbol", icon: "MoneybagBulk", label: "Idle money panel" },
        },
        {
          say: "If no option of that kind passes, the row says None passes the Safe rule. A wallet with nothing idle shows No idle stablecoins, SOL or BTC in this wallet.",
          picture: { kind: "symbol", icon: "InfoCircle", label: "Empty rows" },
        },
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
