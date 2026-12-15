import type { Topic } from "../types";

export const MARKET: Topic = {
  id: "market",
  title: "Market mood",
  blurb: "Read how the whole market feels today, and why popular is not the same as safe.",
  lessons: [
    {
      id: "market-cap",
      title: "Market cap and Bitcoin's share",
      minutes: 8,
      summary: "Market cap is price times the coins in circulation; Bitcoin's share shows where the money is sitting.",
      panels: [
        {
          say: "One share's price does not tell you how big a company is. A $10 share can belong to a giant company and a $500 share to a small one. You also need to know how many shares exist.",
          picture: { kind: "symbol", icon: "BuildingStoreBulk", label: "Price alone misleads" },
        },
        {
          say: "Crypto works the same way. A coin is one unit of a digital money kept on a blockchain, a shared public record of who owns what. One coin's price says little about how big the whole thing is.",
          picture: { kind: "symbol", icon: "Stack2Bulk", label: "One coin's price" },
        },
        {
          say: "Market cap, short for market capitalisation, is a coin's price times how many of its coins are in circulation. It is what all those coins are worth together at today's price.",
          picture: { kind: "symbol", icon: "ChartLineBulk", label: "Price × coins" },
        },
        {
          say: "I'll follow a made-up Coin A through this lesson. It has 5 million coins in circulation at $4 each, so its market cap is 5,000,000 × $4 = $20,000,000, written $20M, where M means million.",
          picture: { kind: "pair", left: { icon: "MoneybagBulk", label: "5M coins" }, link: "× $4", right: { icon: "ChartLineBulk", label: "$20M", tone: "brand" } },
        },
        {
          say: "Coin B costs only $0.50, but has 100 million coins in circulation. Its market cap is 100,000,000 × $0.50 = $50M. The cheaper coin is the bigger one.",
          picture: {
            kind: "bars",
            items: [
              { label: "A at $4", share: 0.4, value: "$20M" },
              { label: "B at $0.50", share: 1, value: "$50M", tone: "brand" },
            ],
          },
        },
        {
          say: "Market cap also hints at how easy a coin is to push around. A $100,000 buy is 0.5% of Coin A's $20M, but 10% of a $1M coin. In a tiny coin, a little money can move the price a lot.",
          picture: {
            kind: "bars",
            items: [
              { label: "$20M coin", share: 0.05, value: "0.5%" },
              { label: "$1M coin", share: 1, value: "10%", tone: "warn" },
            ],
          },
        },
        {
          say: "Supply means how many coins there are, and there are three counts. Circulating supply is the coins already released that people can trade. Market cap uses this one.",
          picture: { kind: "symbol", icon: "ListBulk", label: "Three counts" },
        },
        {
          say: "Total supply is every coin that exists now, including coins still locked away, such as ones held back for the team or released on a schedule. Max supply is the most coins there can ever be.",
          picture: { kind: "symbol", icon: "LockBulk", label: "Locked coins" },
        },
        {
          say: "Say Coin A has 5M coins circulating, 15M in total, and a max supply of 20M. Only 5M ÷ 20M, a quarter of all the coins it can ever have, are out today.",
          picture: { kind: "grid", count: 25, caption: "5M of 20M out" },
        },
        {
          say: "Fully diluted value, or FDV, is the price times the max supply, or the total supply if there is no max. It is the market cap as if every coin were already out. For Coin A: 20,000,000 × $4 = $80M.",
          picture: {
            kind: "bars",
            items: [
              { label: "Market cap", share: 0.25, value: "$20M" },
              { label: "FDV", share: 1, value: "$80M", tone: "warn" },
            ],
          },
        },
        {
          say: "Why does that gap matter? Locked coins get released over time, which is called an unlock. If more coins come out and buyers do not grow, more coins chase the same demand, which can push the price down.",
          picture: { kind: "symbol", icon: "AlertTriangleBulk", label: "Unlocks", tone: "warn" },
        },
        {
          say: "Say an unlock doubles Coin A's circulating supply to 10M. Even at the same $4 price, its market cap becomes 10,000,000 × $4 = $40M. A coin can look small today and much bigger once its supply catches up.",
          picture: {
            kind: "bars",
            items: [
              { label: "Today", share: 0.5, value: "$20M" },
              { label: "After unlock", share: 1, value: "$40M", tone: "warn" },
            ],
          },
        },
        {
          say: "A common mix-up: market cap is not money that went in. If Coin A's latest trade is at $5 instead of $4, all 5M circulating coins count at $5, so its market cap jumps to $25M.",
          picture: { kind: "coins", from: "$20M", to: "$25M", note: "Last trade $5" },
        },
        {
          say: "Suppose the buying that lifted it totalled $50,000. Market cap rose by $5M, a hundred times what was spent, because every coin was priced again at once.",
          picture: {
            kind: "bars",
            items: [
              { label: "Spent", share: 0.01, value: "$50k" },
              { label: "Cap rise", share: 1, value: "$5M", tone: "brand" },
            ],
          },
        },
        {
          say: "Nor is it cash anyone could take out. If many holders of Coin A tried to sell at once, the price would fall as they sold, so together they would get far less than $25M.",
          picture: { kind: "symbol", icon: "MoneybagBulk", label: "Not cash", tone: "warn" },
        },
        {
          say: "Add up the market caps of every coin a data provider tracks and you get the size of the whole crypto market. Solwise reads that total from CoinGecko, a crypto data site.",
          picture: { kind: "symbol", icon: "LayoutGridBulk", label: "The whole market" },
        },
        {
          say: "Dominance is one coin's share of that whole. Bitcoin, the first and largest coin, usually has the biggest share. Its dominance is Bitcoin's market cap divided by the whole market's.",
          picture: { kind: "symbol", icon: "CrownBulk", label: "Bitcoin's share" },
        },
        {
          say: "I'll shrink the market to keep the numbers easy. Picture a made-up market worth $100B, where B means billion. Bitcoin is $60B of it, so its dominance is 60 ÷ 100 = 60%.",
          picture: { kind: "grid", count: 60, caption: "Bitcoin: 60%" },
        },
        {
          say: "Now smaller coins fall, from $40B together to $20B, while Bitcoin stays at $60B. The whole market is $80B, and Bitcoin's share is 60 ÷ 80 = 75%.",
          picture: { kind: "grid", count: 75, caption: "Bitcoin: 75%" },
        },
        {
          say: "So dominance can rise without Bitcoin's price moving at all. It rises when Bitcoin does better than the rest. A rising Bitcoin share often means money is leaving smaller coins.",
          picture: {
            kind: "bars",
            items: [
              { label: "Before", share: 0.6, value: "60%" },
              { label: "After", share: 0.75, value: "75%", tone: "brand" },
            ],
          },
        },
        {
          say: "It can fall for the opposite reason. If smaller coins grow from $40B to $60B while Bitcoin stays at $60B, the market is $120B, and Bitcoin's share drops to 60 ÷ 120 = 50%.",
          picture: { kind: "grid", count: 50, caption: "Bitcoin: 50%" },
        },
        {
          say: "On Market mood, the Crypto market cap card shows the whole market's value, its change over 24 hours, and how much traded. That last figure is volume: the dollar value of all trades in that time.",
          picture: { kind: "symbol", icon: "LayoutDashboardBulk", label: "Crypto market cap" },
        },
        {
          say: "The Dominance card shows Bitcoin's share as a percent, and its sentence gives Ether's share too. Ether is the coin of Ethereum, another large blockchain.",
          picture: { kind: "symbol", icon: "CirclePercentageBulk", label: "Dominance" },
        },
        {
          say: "Market mood shows market caps, not FDV or locked supply. Keep in mind that a coin's market cap can leave out most of the coins it will ever have.",
          picture: { kind: "symbol", icon: "InfoCircle", label: "No FDV here" },
        },
        {
          say: "At the top of the page, one line shows how the whole market's value has changed since your last visit from this browser.",
          picture: { kind: "symbol", icon: "Clock", label: "Since last visit" },
        },
      ],
      playground: { kind: "marketCap" },
      quiz: [
        { question: "A coin has 10 million coins at $0.50 each. What's its market cap?", options: ["$5M", "$50M", "$0.5M"], answer: 0, why: "10,000,000 × $0.50 = $5,000,000." },
        {
          question: "What does a tiny market cap mean?",
          options: ["A little money can move the price a lot", "The coin is always safe"],
          answer: 0,
          why: "A small coin usually has little trading behind it, so a few trades can swing its price.",
        },
      ],
      practice: {
        question: "A coin's market cap is $3M. Its price doubles and the number of coins stays the same. What's its market cap now, in millions?",
        answer: { kind: "number", value: 6, unit: "$M" },
        hints: ["Market cap is price times coins.", "The coins stay the same, and the price doubles.", "So the market cap doubles too: $3M × 2."],
        solution: "$3M × 2 = $6M.",
        nearMiss: [{ value: 3, message: "The price doubled, so the market cap doubles too." }],
      },
      section: { label: "Market mood", href: "/mood" },
      terms: ["marketCap"],
    },
    {
      id: "fear-greed",
      title: "Fear & Greed",
      minutes: 7,
      summary: "Fear & Greed reads the market's mood from 0 to 100; low means people are scared.",
      panels: [
        {
          say: "When I say it feels cold, that is vague. A thermometer turns the feeling into one number, such as 5 degrees, that anyone can compare from one day to the next.",
          picture: { kind: "symbol", icon: "Activity", label: "Feeling to number" },
        },
        {
          say: "Crypto, short for cryptocurrency, is digital money kept on a blockchain, a shared public record of who owns what. Its units are called coins. The crypto market, all the buying and selling of coins, has moods too.",
          picture: { kind: "symbol", icon: "Stack2Bulk", label: "The crypto market" },
        },
        {
          say: "Sentiment is the word for how the crowd of traders feels. Scared traders expect prices to fall, and sell. Greedy traders expect prices to rise, and buy fast so they do not miss out.",
          picture: { kind: "pair", left: { icon: "TrendingDownBulk", label: "Fear", tone: "bad" }, link: "or", right: { icon: "TrendingUpBulk", label: "Greed", tone: "good" } },
        },
        {
          say: "An index is one number made by combining many measurements on a single scale. You know the idea already: an average mark sums up many test scores in one number.",
          picture: { kind: "symbol", icon: "ChartCapsule", label: "Many into one" },
        },
        {
          say: "The Fear & Greed index is a sentiment index for the whole crypto market. It runs from 0, everyone scared, to 100, everyone greedy.",
          picture: { kind: "meter", zones: "mood", share: 0.5, caption: "0 to 100" },
        },
        {
          say: "Why have it? Prices alone are noisy. One number lets you see at a glance whether today feels scared, calm or excited, and compare it with last week.",
          picture: { kind: "symbol", icon: "BulbBulk", label: "Quick mood check" },
        },
        {
          say: "Fear and greed indexes from different data sites mix different signals. In general they look at how far and how fast prices are moving, how much is being traded, and how money shifts between coins.",
          picture: { kind: "pair", left: { icon: "ChartLineBulk", label: "Many signals" }, link: "mixed", right: { icon: "Activity", label: "One number" } },
        },
        {
          say: "Solwise reads the index from CoinGecko, a crypto data site. CoinGecko says it combines groups of market data, including how the price of Bitcoin, the largest coin, has moved, how busy trading is, and Bitcoin's share of the market.",
          picture: { kind: "symbol", icon: "Search", label: "CoinGecko's index" },
        },
        {
          say: "Solwise does not calculate the number or change it, and I won't guess the exact formula. The recipe and its weights are CoinGecko's own.",
          picture: { kind: "symbol", icon: "InfoCircle", label: "CoinGecko's recipe" },
        },
        {
          say: "Every reading lands in one of five bands. Up to 30 is extreme fear, and 31 to 45 is fear. In these bands people are scared, and many are selling.",
          picture: { kind: "meter", zones: "mood", share: 0.2, caption: "Up to 45: fear" },
        },
        {
          say: "46 to 55 is neutral: neither scared nor greedy. 56 to 70 is greed, and above 70 is extreme greed, when many people are buying fast.",
          picture: { kind: "meter", zones: "mood", share: 0.85, caption: "Above 70: extreme greed" },
        },
        {
          say: "Now I'll follow one made-up month. On Monday the index reads 22. That is 30 or less, so the mood is extreme fear: the crowd is nervous.",
          picture: { kind: "symbol", icon: "TrendingDownBulk", label: "Monday: 22", tone: "bad" },
        },
        {
          say: "By Friday it reads 48. That is between 46 and 55, so the mood is neutral. It climbed 48 − 22 = 26 points in four days, from scared to calm.",
          picture: {
            kind: "bars",
            items: [
              { label: "Monday", share: 0.22, value: "22", tone: "bad" },
              { label: "Friday", share: 0.48, value: "48" },
            ],
          },
        },
        {
          say: "A month later it reads 74. That is above 70, so the mood is extreme greed. The same crowd that was scared is now eager to buy.",
          picture: {
            kind: "bars",
            items: [
              { label: "Monday", share: 0.22, value: "22", tone: "bad" },
              { label: "Friday", share: 0.48, value: "48" },
              { label: "A month on", share: 0.74, value: "74", tone: "good" },
            ],
          },
        },
        {
          say: "Mood is not a forecast. Extreme fear does not mean prices must rise next, and extreme greed does not mean they must fall. A scared market can stay scared for weeks.",
          picture: { kind: "symbol", icon: "ScaleBulk", label: "Not a forecast" },
        },
        {
          say: "Some people treat extreme fear as a signal to buy and extreme greed as a signal to sell. That is risky, because the index describes how the crowd feels, not where prices go next.",
          picture: { kind: "symbol", icon: "AlertTriangleBulk", label: "Not a signal", tone: "warn" },
        },
        {
          say: "Say the index reads 22 and a coin costs $100. Someone buys, expecting the fear to end. Two weeks later the index is 15 and the coin is $80, so they are down 20%.",
          picture: { kind: "coins", from: "$100", to: "$80", note: "Fear went on", loss: true },
        },
        {
          say: "The reverse happens too. At 74, a coin at $100 can keep rising to $130 for weeks before the mood turns. Someone who sold on the greed reading alone would have watched it climb another 30%.",
          picture: { kind: "coins", from: "$100", to: "$130", note: "Greed went on" },
        },
        {
          say: "A common mix-up: it is the whole market's mood, not one coin's, so a single coin can rise on a day of fear. And one day's number tells you less than its direction over several weeks.",
          picture: { kind: "dots", caption: "Watch the direction" },
        },
        {
          say: "On Market mood, the Fear & Greed card shows today's number out of 100, with its band as a tag, such as Fear. If CoinGecko has no reading, it says No reading today.",
          picture: { kind: "symbol", icon: "LayoutDashboardBulk", label: "Fear & Greed" },
        },
        {
          say: "Below it, the Fear & Greed, last 30 days chart has one bar per day. Tap or point at a bar to read its number and band. The latest bar is usually yesterday, so it can differ from the card.",
          picture: { kind: "symbol", icon: "ChartCapsule", label: "30-day chart" },
        },
        {
          say: "At the top of the page, one line compares today with your last visit from this browser, including how Fear & Greed moved, such as 22 → 48.",
          picture: { kind: "symbol", icon: "Clock", label: "Since last visit" },
        },
      ],
      playground: { kind: "mood" },
      quiz: [
        { question: "The index reads 25. What's the mood?", options: ["Extreme fear", "Greed", "Neutral"], answer: 0, why: "Up to 30 is extreme fear." },
        { question: "The index reads 60. What's the mood?", options: ["Greed", "Fear"], answer: 0, why: "56 to 70 is greed." },
      ],
      practice: {
        question: "The index reads 50. Which band is it in?",
        answer: { kind: "choice", options: ["Fear", "Neutral", "Greed"], answer: 1 },
        hints: ["Up to 30 is extreme fear, and 31 to 45 is fear.", "46 to 55 is neutral.", "Is 50 between 46 and 55?"],
        solution: "50 is between 46 and 55, so the mood is neutral.",
      },
      section: { label: "Market mood", href: "/mood" },
      terms: ["fearGreed"],
    },
    {
      id: "trending",
      title: "Trending, gainers and losers",
      minutes: 7,
      summary: "Trending coins are the ones people look up most; attention is not a sign of safety.",
      panels: [
        {
          say: "A news site's most-read list shows what people are clicking on today. It tells you what is popular, not whether a story is true or important.",
          picture: { kind: "symbol", icon: "NewsBulk", label: "Most read today" },
        },
        {
          say: "Crypto has one too. A coin is one unit of a digital money kept on a blockchain, a shared public record of who owns what. Trending coins are the ones searched for most on CoinGecko, a crypto data site, in the last 24 hours.",
          picture: { kind: "symbol", icon: "FlameBulk", label: "Most searched" },
        },
        {
          say: "Searches measure attention. A coin can trend because of news, a big price move, or people talking about it online. The list counts the looking, not the reason.",
          picture: { kind: "symbol", icon: "Search", label: "Attention" },
        },
        {
          say: "Trending is not the same as rising. Rising means the price went up; trending means many people looked. People also search for coins that are crashing, so a trending coin can show a falling price.",
          picture: { kind: "pair", left: { icon: "FlameBulk", label: "Trending" }, link: "is not", right: { icon: "TrendingUpBulk", label: "Rising", tone: "good" } },
        },
        {
          say: "Gainers and losers are price lists. A gainer is a coin whose price rose the most over the last 24 hours. A loser is one whose price fell the most.",
          picture: { kind: "pair", left: { icon: "TrendingUpBulk", label: "Gainers", tone: "good" }, link: "and", right: { icon: "TrendingDownBulk", label: "Losers", tone: "bad" } },
        },
        {
          say: "Solwise's gainers and losers cover only the Solana ecosystem: coins CoinGecko groups as part of Solana, the blockchain this app is about. It shows up to 10 of each.",
          picture: { kind: "symbol", icon: "ListBulk", label: "Up to 10" },
        },
        {
          say: "A move is shown as a percent. I'll use a made-up Coin X: it went from $2.00 to $2.50 in 24 hours. It rose $0.50, and $0.50 ÷ $2.00 = 25%.",
          picture: { kind: "pair", left: { icon: "CurrencyDollarBulk", label: "$2.00" }, link: "+25%", right: { icon: "TrendingUpBulk", label: "$2.50", tone: "good" } },
        },
        {
          say: "Volume is the dollar value of all trades in a coin over a period, here 24 hours. If 40,000 coins of Coin X traded at about $2.50, volume is about 40,000 × $2.50 = $100,000, written $100k (k means thousand).",
          picture: { kind: "symbol", icon: "ReceiptDollarBulk", label: "$100k traded" },
        },
        {
          say: "A market is thin when little trades and few buyers and sellers are waiting. Liquidity is the opposite: how much you can trade without moving the price much.",
          picture: { kind: "symbol", icon: "ScaleBulk", label: "Thin market", tone: "warn" },
        },
        {
          say: "Made-up Coin Y trades only $8,000 a day. A single $2,000 buy is a quarter of that, so it can lift the price a lot. In Coin X, with $100,000 a day, the same buy is 2%.",
          picture: {
            kind: "bars",
            items: [
              { label: "In Coin Y", share: 1, value: "25%", tone: "warn" },
              { label: "In Coin X", share: 0.08, value: "2%" },
            ],
          },
        },
        {
          say: "That is why the biggest gainers are often thin markets. A 150% jump in Coin Y may need only a few buyers, and it can vanish just as fast when they sell.",
          picture: { kind: "symbol", icon: "TrendingUpBulk", label: "Thin and jumpy", tone: "warn" },
        },
        {
          say: "Thin markets hurt on the way out too. If you held $5,000 of Coin Y, that is more than half a day's trading, so your own selling would push the price down as you sold.",
          picture: { kind: "symbol", icon: "AlertTriangleBulk", label: "Hard to sell", tone: "warn" },
        },
        {
          say: "So Solwise lists a coin as a gainer or loser only if at least $50k of it traded in the last 24 hours. That keeps tiny, wild coins from crowding the lists.",
          picture: {
            kind: "bars",
            items: [
              { label: "$20k traded", share: 0.2, value: "skipped" },
              { label: "$100k traded", share: 1, value: "listed", tone: "good" },
            ],
          },
        },
        {
          say: "Compare the two. Coin X rose 25% on $100k of volume, so it can be listed. Coin Y rose 150% on just $8k, so it is left out, however big the jump.",
          picture: {
            kind: "bars",
            items: [
              { label: "Coin X", share: 1, value: "$100k", tone: "good" },
              { label: "Coin Y", share: 0.08, value: "$8k", tone: "bad" },
            ],
          },
        },
        {
          say: "A pump is a fast price rise pushed by a burst of buying, often hyped online. In a pump and dump, the people behind it sell into the rise, and the price collapses.",
          picture: { kind: "symbol", icon: "FlameBulk", label: "Pump", tone: "warn" },
        },
        {
          say: "Say made-up Coin Z sits at $0.10. Heavy buying pumps it to $0.30, a 200% gain, and it tops the gainers. Then the early buyers sell, and it drops to $0.12.",
          picture: {
            kind: "bars",
            items: [
              { label: "Start", share: 0.33, value: "$0.10" },
              { label: "Peak", share: 1, value: "$0.30", tone: "good" },
              { label: "After", share: 0.4, value: "$0.12", tone: "bad" },
            ],
          },
        },
        {
          say: "Someone who put $300 in at the peak got $300 ÷ $0.30 = 1,000 coins. At $0.12 those are worth 1,000 × $0.12 = $120, a $180 loss, or 60%.",
          picture: { kind: "coins", from: "$300", to: "$120", note: "Bought at the peak", loss: true },
        },
        {
          say: "Notice the numbers. The rise from $0.10 to $0.30 was 200%, but the fall from $0.30 to $0.12 is 60%. A fall is measured against the higher price, so a smaller-looking percent can wipe out a big gain.",
          picture: { kind: "symbol", icon: "CirclePercentageBulk", label: "Gain versus fall" },
        },
        {
          say: "A common mix-up: popular means safe. Trending counts searches, not quality, and a gainer only shows that a price rose. Neither tells you who controls a coin or whether it could be sold easily.",
          picture: { kind: "symbol", icon: "ShieldBulk", label: "Popular, not safe", tone: "warn" },
        },
        {
          say: "Another mix-up: the gainers list is a tip. It shows what already happened in the last 24 hours, not what comes next.",
          picture: { kind: "symbol", icon: "Clock", label: "Already happened" },
        },
        {
          say: "On Market mood, Trending on CoinGecko lists the most-searched coins with each price and 24-hour change. The line under each symbol may show its rank by market cap, which is price times coins in circulation. Rank 1 is the largest.",
          picture: { kind: "symbol", icon: "LayoutDashboardBulk", label: "Trending on CoinGecko" },
        },
        {
          say: "Solana gainers, 24h and Solana losers, 24h sit side by side, each with price and 24-hour change. Only coins with at least $50k traded appear there.",
          picture: {
            kind: "bars",
            items: [
              { label: "Gainer", share: 0.25, value: "+25%", tone: "good" },
              { label: "Loser", share: 0.2, value: "−20%", tone: "bad" },
            ],
          },
        },
        {
          say: "Hot on Solana DEXs ranks trading pools: pots of two coins that people swap between on DEXs, marketplaces run by code on Solana. It weighs page views, trades and volume, so it is still attention, not safety.",
          picture: { kind: "symbol", icon: "ArrowsExchangeBulk", label: "Hot DEX pools" },
        },
        {
          say: "New Solana pools lists the newest trading pools, all opened in the last 48 hours. Solwise notes there that most new coins fail, and many are scams.",
          picture: { kind: "symbol", icon: "PlantBulk", label: "New pools" },
        },
      ],
      playground: {
        kind: "spot",
        prompt: "Which example coins trade enough to appear in Solwise's gainers list? Tap the ones with at least $50k traded in the last 24 hours.",
        items: [
          { label: "Coin A, up 40%", detail: "$12k traded in 24 hours", pick: false, why: "Under $50k traded, so it's left out." },
          { label: "Coin B, up 4%", detail: "$9.1M traded in 24 hours", pick: true, why: "Well over $50k traded." },
          { label: "Coin C, up 120%", detail: "$3k traded in 24 hours", pick: false, why: "A huge jump on tiny trading is easy to push around." },
          { label: "Coin D, up 6%", detail: "$2.4M traded in 24 hours", pick: true, why: "Plenty of trading, so it counts." },
          { label: "Coin E, up 18%", detail: "$51k traded in 24 hours", pick: true, why: "Just over $50k, so it counts." },
        ],
      },
      quiz: [
        { question: "A coin is trending. Does that make it safe?", options: ["No, it only means attention", "Yes"], answer: 0, why: "Trending counts searches, not safety." },
        {
          question: "Why does Solwise skip coins with under $50k traded?",
          options: ["Tiny coins swing wildly", "They cost too much"],
          answer: 0,
          why: "With so little trading, a few trades can make huge moves.",
        },
      ],
      practice: {
        question: "A coin rose 300% today on $2k of trading. Would it show in Solwise's gainers?",
        answer: { kind: "choice", options: ["No", "Yes"], answer: 0 },
        hints: ["Solwise needs at least $50k traded in a day.", "This coin traded $2k.", "Is $2k at least $50k?"],
        solution: "No. $2k is under the $50k minimum, so it's left out, however big the jump.",
      },
      section: { label: "Market mood", href: "/mood" },
      terms: ["volume", "marketCap"],
    },
  ],
};
