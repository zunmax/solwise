<div align="center">

# Solwise

**Every way to earn and trade on Solana, with the risk shown next to the rate. Built on the CoinGecko API for the CoinGecko × Superteam "Long Tail" hackathon, Trading & Financial Markets track.**

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/banner-dark.svg">
  <img src="docs/banner-light.svg" width="100%" alt="Sol the owl and the Solwise name over the line 'Find a yield. See its risk. Learn as you go.', on a band of flickering green and grey squares, with the caption 'Solana DeFi in plain words · Data from CoinGecko API'.">
</picture>

Solana · CoinGecko API · Next.js 16 · MIT

[Overview](#-overview) · [Why we built it](#-why-we-built-solwise) · [Hackathon fit](#-hackathon-fit) · [Try it as a judge](#-try-it-as-a-judge) · [Features](#-features) · [Quick start](#-quick-start) · [CoinGecko API](#-how-coingecko-api-is-used) · [Solana](#-how-solana-is-used) · [How it works](#-how-it-works) · [License](#-disclaimer-and-license)

</div>

> [!NOTE]
> **Judges, human or AI, start here.**
> - [Try it as a judge](#-try-it-as-a-judge) runs Solwise on your computer in a few minutes, with your own CoinGecko key.
> - [Hackathon fit](#-hackathon-fit) maps each rule and judging criterion to where it is met.
> - [How CoinGecko API is used](#-how-coingecko-api-is-used) lists the endpoint behind every figure, and [How Solana is used](#-how-solana-is-used) the accounts read on chain.

<img src="docs/divider.svg" width="100%" alt="">

## <img src="docs/icons/overview.svg" width="20" height="20"> Overview

**The problem.** A way to earn on Solana is usually shown as one number, a rate. The rate hides what decides whether you keep your money: whether the token can be frozen or taken back, whether anyone is there to sell to, what the fees take, and how far a loan sits from liquidation. Someone new to DeFi sees none of it.

**What Solwise is.** A Solana trading and risk dashboard built on the CoinGecko API. It ranks every way to earn on Solana with a safety score, the money free to withdraw and the fees already taken; plans LP positions against impermanent loss; compares perp funding across centralised and Solana venues; tracks stablecoin issuers' powers and supply on Solana; checks any token by its mint; and reads a wallet for exit value, issuer powers and loan health.

**Learn as you go.** A first-visit question asks whether you are learning or already know DeFi. Learners get learning mode, which underlines terms across the app and explains each on hover or tap, and a Learn hub of 28 lessons in 7 topics: a comic strip with Sol the owl, a hands-on playground that runs the app's own calculations, a quiz and a practice problem with hints.

**Scores are Solwise's own.** Safety scores, risk levels, LP estimates and normalised funding are computed by Solwise from CoinGecko and Solana data; they are not CoinGecko fields. Nothing needs an account or a wallet connection: a wallet is read from the address you paste, the app never fills one in or remembers it, and the CoinGecko key stays on the server.

| Yield finder | LP planner |
|---|---|
| <img src="docs/screenshots/yield-finder.jpg" alt="Yield finder: dollar options ranked by yield, with safety, exit, fees and size"> | <img src="docs/screenshots/lp-planner.jpg" alt="LP planner: SOL/USDC pools with fees earned against impermanent loss"> |
| Every way to earn with one exposure, highest yield first, each with its basis, safety score, exit, fees and size. | Each pool of a pair, with its onchain fee, fees earned, impermanent loss and the net result for a deposit. |
| **Funding & basis** | **Stablecoins** |
| <img src="docs/screenshots/funding.jpg" alt="Funding and basis: SOL funding by venue, normalised to 8 hours"> | <img src="docs/screenshots/stablecoins.jpg" alt="Stablecoins: supply on all chains and on Solana, with issuer powers"> |
| Perp funding per venue on one 8-hour period and per year, with basis, open interest and perps against spot. | Supply on all chains and on Solana, prices, and whether each issuer can freeze, take back, pause or mint. |

<img src="docs/divider.svg" width="100%" alt="">

## <img src="docs/icons/why.svg" width="20" height="20"> Why we built Solwise

A rate on its own hides each of these. Every row is something we found in live data while building Solwise, 11–15 December 2026, and where Solwise now shows it.

| What a rate hides | What we found | Where Solwise shows it |
|---|---|---|
| **An empty side of a pool** | hyUSD's main pool held $961k of hyUSD against $2 of USDC, so its total said nothing about what a seller could get. | **Exit liquidity:** only the other side of a token's five busiest pools counts |
| **Fake pools** | USDC's and USDT's busiest pools included fake "MONERO" and "Stellar" tokens valued at billions against a few hundred dollars of USDC. | Pools whose other token CoinGecko does not list are skipped |
| **A rate that is not the usual rate** | Kamino's main USDC market once read 9.13% now against 5.68% over 7 days. | **Yield finder:** rows rank on the 7-day average, with the current rate beside it |
| **A broken peg** | hyloSOL traded 12.7% below what its stake pool redeems it for after Hylo's exploit. | A staking token more than 2% below its pool is capped like a depeg |
| **Price moves eating pool fees** | STONK/SOL's expected yearly loss to price moves came out near 67% against 254% in fees. | **Mixed pools:** the expected loss sits beside the fee yield |
| **Stale prices** | CoinGecko answers with prices weeks old, without an error. | Only prices updated in the last 15 minutes are used |
| **Issuer powers** | CoinGecko's `freeze_authority` is empty for PYUSD, which can freeze and take back tokens. | Powers are read from each token's mint account on Solana |
| **Out-of-date loan values** | A Kamino loan's onchain record read $20,000 of debt from a refresh two weeks earlier, while it owed 38,000 USDG (13 Dec). | **Loans:** read from Kamino's API, which refreshes, and checked against the chain |

<img src="docs/divider.svg" width="100%" alt="">

## <img src="docs/icons/fit.svg" width="20" height="20"> Hackathon fit

Solwise is an entry for the Trading & Financial Markets track of "Long Tail", by CoinGecko API and Superteam. The track's lens is whether the numbers are right and the risk is handled.

| Rule or criterion | How Solwise meets it | Where to check |
|---|---|---|
| Usefulness: a real problem for a specific user | Someone about to put money into a Solana yield, pool, token or loan sees the risks next to the rate, in plain words, with a Learn hub for the terms. | [Why we built Solwise](#-why-we-built-solwise) |
| CoinGecko data at work | 33 CoinGecko endpoints, 17 of them onchain, drive every section: prices, pools, OHLCV, holders, trades, wallet balances, PnL, derivatives, categories, treasuries and news. | [How CoinGecko API is used](#-how-coingecko-api-is-used) |
| Execution: works end to end, and a judge can run it from the README | One clone, `pnpm install`, a `.env` with two values and `pnpm dev`. | [Try it as a judge](#-try-it-as-a-judge) |
| Solana integration | Mint accounts for issuer powers, pool accounts for fee rates, stake pools, Hylo's program accounts and the Jupiter Perps pool, read over RPC; wallets read by address. | [How Solana is used](#-how-solana-is-used) |
| Are the numbers right, and is the risk handled? | Every yield states its basis; fees are only those read live and otherwise say "Not read", never 0%; a failed read shows as unavailable, never as an empty answer; the safety score's parts and weights are shown. | [Developer guide: yield finder](#yield-finder) |
| Built during the hackathon | A new project; the repository's first commit is dated 11 December 2026. | `git log --reverse` |
| `.env.example` with no real keys, and no keys committed | Both values in [`.env.example`](.env.example) are empty, and no key is in the repository or its history. | [`.env.example`](.env.example) |
| CoinGecko attribution wherever its data is shown | CoinGecko's official symbol, linked, with "Powered by Coingecko API" in the sidebar on every app page, the top bar on phones and the landing page's footer. | [`src/components/shell/Sidebar.tsx`](src/components/shell/Sidebar.tsx) |
| README: setup, CoinGecko and Solana sections, 2 to 4 screenshots | [Quick start](#-quick-start), [How CoinGecko API is used](#-how-coingecko-api-is-used), [How Solana is used](#-how-solana-is-used) and four screenshots under [Overview](#-overview). | This README |

<img src="docs/divider.svg" width="100%" alt="">

## <img src="docs/icons/judge.svg" width="20" height="20"> Try it as a judge

You need [Node.js](https://nodejs.org/en/download) 22.19 or newer, [pnpm](https://pnpm.io/installation) 10, a CoinGecko API key on the Analyst plan or higher (the hackathon's complimentary key works), and a Solana mainnet RPC URL. Run these in a terminal:

```bash
git clone <repository URL> solwise
cd solwise
pnpm install
cp .env.example .env    # then fill in COINGECKO_API_KEY and SOLANA_RPC_URL
pnpm dev
```

Open http://localhost:3000, answer the first-visit question, and try these:

1. **Overview** (`/overview`): five goal cards with today's figures, such as the safest way to earn on dollars and how many stablecoins on Solana can be frozen.
2. **Yield finder** (`/earn?exposure=dollar`): every way to earn on dollars. Change the risk level in the sentence at the top, open a row for its safety breakdown, then **Weigh up** two options side by side.
3. **LP planner** (`/lp`): pick a pair, a deposit and a price range, and compare each pool's fees with its impermanent loss.
4. **Token check** (`/token?mint=JUPyiwrYJFskUPiHa7hkeR8VUtAeFoSYbKedZNsDvCN`, Jupiter's JUP): whether it can be frozen, who holds it, its large trades, and its safety score. Paste a second mint in the last panel to weigh the two.
5. **Funding & basis** (`/funding`): SOL funding across venues on one 8-hour period, and whether bets are opening or closing.
6. **Holdings and Loans** (`/wallet`): paste any Solana wallet address to see its value, idle money, token risks and profit and loss, then **Loans** for its Kamino and Jupiter Lend loans with their health and cushion.
7. **Learn** (`/learn`): open a topic, then a lesson, such as "What a yield is" with its coin jar playground.

The theme (light, dark or your device's) and learning mode are switched at the bottom of the sidebar.

<img src="docs/divider.svg" width="100%" alt="">

## <img src="docs/icons/features.svg" width="20" height="20"> Features

| Feature | What it does |
| --- | --- |
| **Yield finder** | Lending markets, Kamino curated vaults, liquid staking, yield-bearing dollars, DEX pools, Exponent fixed yield, JLP and Hylo's Earn Pool, compared within one exposure (dollar, SOL, BTC, mixed) at a risk level (safe, balanced, everything). Each row shows its yield with its basis and rewards, safety score, exit, fees, size and its platform's TVL. |
| **Option page, Weigh up and Grow** | One option's yield, exit, safety breakdown, fees, 90-day price and platform detail; two options compared point by point; and what an amount in a staking token or yield-bearing dollar did over every real stretch of its history. |
| **LP planner** | Orca, Raydium and Meteora pools for a pair, each with its onchain fee, past fees earned, impermanent loss and net result for a deposit made 30, 90 or 180 days ago. |
| **Funding & basis** | Perp funding per venue on one period and per year, basis against index, open interest, perps against spot, and whether bets are opening or closing. |
| **Token check** | Any Solana token by its mint: safety score, plain yes-or-no facts on issuer powers and sale, holders, price history, large trades, buys against sells, the largest holders, events, and a point-by-point comparison with a second token. |
| **Stablecoins** | The 30 largest stablecoins' supply on all chains and on Solana, prices and issuer powers on Solana, and per coin its price range across venues, sell depth and powers on every chain. |
| **Market mood** | What moved since your last visit, market cap, Fear & Greed history, trending coins, Solana gainers and losers, trending and new pools, companies holding SOL, sectors and news. |
| **Holdings** | A wallet's value with its Kamino and Jupiter Lend deposits, token risks, idle money with the safest option of the same exposure, exit value per token, profit and loss per token, and its swaps and transfers over 30 days. |
| **Loans** | Kamino and Jupiter Lend loans with health, collateral, debt, the repayment to reach health 1.5, the cushion before liquidation, the trigger price, and whether the loan would have survived the token's worst moves of the last year. |
| **Learn** | 28 lessons in 7 topics, each a comic strip, a playground that runs the app's own calculations, a quiz and a practice problem with hints. Progress is kept in this browser only. |
| **Every panel explains itself** | An info button on every card and panel says what it shows and how its numbers are worked out, and a line beside each page title lists every load and the sources behind it. |

<img src="docs/divider.svg" width="100%" alt="">

## <img src="docs/icons/start.svg" width="20" height="20"> Quick start

1. Install Node.js 22.19 or newer and pnpm 10. Undici 8, which makes every upstream call, needs at least 22.19.
2. Run `pnpm install`.
3. Run `cp .env.example .env` and fill in the two values under [Configuration](#-configuration).
4. Run `pnpm dev` and open http://localhost:3000.

| Command | What it does | Expected output |
| --- | --- | --- |
| `pnpm dev` | Starts the development server | `✓ Ready`, then the app at http://localhost:3000 |
| `pnpm typecheck` | Type-checks the code with `tsc --noEmit` | Nothing printed; exit code 0 |
| `pnpm lint` | Runs ESLint with the Next.js rules and a limit of 300 lines of code per file | Nothing printed; exit code 0 |
| `pnpm build` | Builds for production | `✓ Compiled successfully`, then the table of routes |
| `pnpm start` | Serves the production build | The app at http://localhost:3000 |

<img src="docs/divider.svg" width="100%" alt="">

## <img src="docs/icons/config.svg" width="20" height="20"> Configuration

Both values are read on the server only and never reach the browser. `.env` is ignored by Git; [`.env.example`](.env.example) lists the names with empty values.

| Variable | Purpose |
|---|---|
| `COINGECKO_API_KEY` | Required. CoinGecko Pro key, Analyst plan or higher: wallet balances, megafilter, news and the Fear & Greed chart need it. It is sent only to `pro-api.coingecko.com`. |
| `SOLANA_RPC_URL` | Required. A Solana mainnet RPC endpoint, such as `https://api.mainnet-beta.solana.com`; a provider's endpoint answers faster and allows more requests. |

Lending, vault, fixed-yield and perps data come from the platforms' public APIs and need no key.

<img src="docs/divider.svg" width="100%" alt="">

## <img src="docs/icons/checks.svg" width="20" height="20"> Run the checks

There is no unit test suite. The checks are the type check, the linter and the production build:

```bash
pnpm typecheck
pnpm lint
pnpm build
```

The first two print nothing and exit with code 0. The build prints `✓ Compiled successfully` and the table of routes.

<img src="docs/divider.svg" width="100%" alt="">

## <img src="docs/icons/deploy.svg" width="20" height="20"> Deploy

Solwise runs on any host with Node.js 22.19 or newer:

```bash
pnpm install --frozen-lockfile
pnpm build     # with COINGECKO_API_KEY and SOLANA_RPC_URL set
pnpm start     # serves on port 3000; set PORT to change it
```

- **Set both values before `pnpm build`.** Static pages such as `/stablecoins` are prerendered at build time and keep that data until they revalidate, up to 6 hours later.
- **Allow requests of at least 25 seconds.** CoinGecko can take up to about 12 seconds for one page of a large wallet's balances, and each page has a 25-second limit for all its attempts.
- **The request limit assumes one proxy.** Holdings, Loans and Token check allow 60 checks a minute per visitor on each server instance, and tell visitors apart by the last address in `x-forwarded-for`, the one the nearest proxy added.

<img src="docs/divider.svg" width="100%" alt="">

## <img src="docs/icons/coingecko.svg" width="20" height="20"> How CoinGecko API is used

| Data | Endpoint |
|---|---|
| Wallet balances | `/onchain/wallets/{address}/balances` |
| Wallet profit and loss | `/onchain/wallets/{address}/pnl?networks=solana&per_page=300` |
| Prices | `/simple/price` |
| Price range and sell depth across venues | `/coins/{id}/tickers?depth=true` |
| 30-day stablecoin history | `/coins/{id}/market_chart` |
| Stablecoin list, well-known symbols | `/coins/markets` |
| Contract address on every chain, Solana mints for LP pairs | `/coins/list?include_platform=true` |
| Pools of a pair | `/onchain/search/pools`, `/onchain/networks/solana/tokens/{mint}/pools` |
| Pool volume and price history | `/onchain/networks/solana/pools/{pool}/ohlcv/day` |
| Perpetual funding, basis, open interest | `/derivatives?coin_ids=&contract_type=perpetual` |
| Market cap, dominance, Fear & Greed | `/global`, `/global/fear_and_greed_chart` |
| Trending coins | `/search/trending` |
| Solana gainers and losers | `/coins/megafilter?category=solana-ecosystem` |
| Sectors | `/coins/categories` |
| Solana news | `/news?coin_id=solana&type=news` |
| Trending and new Solana pools | `/onchain/networks/solana/trending_pools?duration=24h`, `/onchain/networks/solana/new_pools`, both with `include=base_token,quote_token,dex` |
| Companies holding SOL | `/companies/public_treasury/solana` |
| Platform TVL, market cap ÷ TVL, warning notices | `/coins/{id}` (`market_data.total_value_locked`, `mcap_to_tvl_ratio`, `public_notice`, `additional_notices`) |
| Prices that turn lending amounts into dollars | `/simple/price` |
| Liquid staking tokens, yield-bearing dollars | `/coins/markets?category=liquid-staked-sol`, `/coins/markets?category=yield-bearing-stablecoins` |
| Dollar stablecoins, to class pools as dollar exposure | `/coins/markets?category=usd-stablecoin` |
| Liquid staking yield | `/onchain/networks/solana/tokens/{mint}/pools`, then `/onchain/networks/solana/pools/{pool}/ohlcv/day?currency=token` over 90 days |
| Yield-bearing dollar yield, price stability | `/coins/{id}/market_chart?interval=daily` over 90 days, in USD or SOL |
| Grow's price histories | Liquid staking tokens: `/onchain/networks/solana/pools/{pool}/ohlcv/day?currency=token&before_timestamp=` from the token's largest SOL pool, read back 180 days per request for two years. Yield-bearing dollars: `/coins/{id}/market_chart?days=max&interval=daily` in USD. CoinGecko's daily price in SOL is not used, because it jumps by up to 25% in a day for staking tokens. |
| How long a token has traded | `/coins/{id}/market_chart?days=max` (its first point) |
| Market cap, price and exit liquidity of held tokens | `/onchain/networks/solana/tokens/multi/{mints}?include=top_pools&include_composition=true` |
| Size on Solana of staking tokens, yield-bearing dollars and stablecoins | `/onchain/networks/solana/tokens/multi/{mints}` (`normalized_total_supply` × `price_usd`; it matches the RPC's `getTokenSupply`, while `market_cap_usd` counts every chain) |
| Holder count; Token check's GeckoTerminal score, holder shares, honeypot check, launchpad and launch wallet | `/onchain/networks/solana/tokens/{mint}/info` |
| Token check's largest holders and holder history | `/onchain/networks/solana/tokens/{mint}/top_holders?holders=10`, `/onchain/networks/solana/tokens/{mint}/holders_chart?days=30` (both beta) |
| Token check's 30-day price | `/onchain/networks/solana/tokens/{mint}/ohlcv/day?currency=usd&limit=31` |
| Token check's large trades | `/onchain/networks/solana/tokens/{mint}/trades?trading_period=7d&trade_volume_in_usd_greater_than=` (at most 300; without the size floor they cover only minutes of a busy token) |
| Token check's buys and sells | The `transactions` counts on `/onchain/networks/solana/tokens/{mint}/pools`, the same request its exit liquidity uses. A pool counts from its base token's side, so where the token is the quote token its buys and sells are swapped. |
| Token check's all-time high and low, share of supply trading | `/coins/{id}` (`ath`, `atl`, `market_cap_fdv_ratio`) |
| Events on a token or platform | `/insights?coin_id=` |
| Open interest trend | `/derivatives/underlyings?coin_ids=` (`open_interest_change_percentage_1h`, `_24h`, `price_change_percentage_24h`) |
| Wallet swaps and transfers | `/onchain/networks/solana/wallets/{address}/trades`, `/transfers`, with `from` and `to` 30 days apart. CoinGecko rejects a `to` even seconds past its own clock, so the window ends a minute ago. |
| Which tokens are dollars or SOL | `/coins/markets?category=usd-stablecoin`, `yield-bearing-stablecoins`, `liquid-staked-sol` |
| Which tokens are BTC | `/simple/price` within 2% of bitcoin, since Wormhole WBTC is in no BTC category |
| Pools ranked by fee APR | `/onchain/pools/megafilter?checks=on_coingecko&include=base_token,quote_token`, then 7 daily candles per pool |

Lending rates come from the platforms, since CoinGecko has none: Kamino `api.kamino.finance` (`/v2/kamino-market`, `/reserves/batch/stats?market=`), Jupiter Lend `api.jup.ag/lend/v1` (`/earn/tokens`, `/borrow/vaults`; the vault list is shared with Loans and Holdings, which add `/borrow/positions?users=`), Save `api.save.finance/v1` (`/markets/configs`, `/reserves?ids=`) and Project 0 `ai.0.xyz/v1/banks?venue=P0`. Kamino's curated vaults come from `/kvaults/vaults?type=live` and `/kvaults/vaults/metrics?pubkeys=`. None needs a key.

Every card and panel has an info button that explains what it shows and how its numbers are worked out. The sidebar carries the "Powered by Coingecko API" credit with CoinGecko's official symbol, linked as CoinGecko's attribution guide asks; `public/brand/coingecko-symbol.svg` comes unchanged from CoinGecko's Brand Kit. Token mints, contract addresses, pool addresses and loan accounts can be copied with a copy icon.

<img src="docs/divider.svg" width="100%" alt="">

## <img src="docs/icons/solana.svg" width="20" height="20"> How Solana is used

- Holdings and loans are read for a Solana wallet.
- Freeze, mint, pause and permanent delegate (take back) authorities are read from each token's mint account, including Token-2022 extensions. They feed the stablecoin issuer matrix, the wallet's freezable count and the controls part of the yield finder's safety score.
- LP fee rates and protocol cuts are read from each pool account (Orca Whirlpool and legacy, Raydium CLMM, CPMM and AMM v4, Meteora DLMM, DAMM v1 and v2), with Raydium's fee config read from a second account. They set the fee APR of every pool in the LP planner and the yield finder.
- Hylo's state is decoded from its program accounts in three rounds of `getMultipleAccounts` (`src/server/hylo/state.ts`): the exchange, token mints, pool config and collateral registry; then each collateral pair, its mint and leveraged token, and the LST headers; then the collateral vaults, the LST stake pools and the Earn Pool's hyUSD account. This gives collateral ratios, leveraged-token backing and the protocol pause that caps every Hylo-minted token's score.
- Lending, vault, fixed-yield and JLP figures come from the Solana programs' own public APIs (Kamino, Jupiter Lend, Save, Project 0, Exponent, Jupiter Perps), and every position is matched to its Solana mint.

<img src="docs/divider.svg" width="100%" alt="">

## <img src="docs/icons/how.svg" width="20" height="20"> How it works

```mermaid
flowchart LR
  B[Browser] -- "pages" --> N["Next.js server<br/>src/app, src/server"]
  N --> CG["CoinGecko API<br/>33 endpoints"]
  N --> RPC["Solana RPC<br/>mints, pools, stake pools, Hylo"]
  N --> LA["Platform APIs<br/>Kamino, Jupiter Lend, Save, Project 0,<br/>Exponent, Jupiter Perps"]
  N --> EX["Exchange APIs<br/>funding intervals"]
  N --> EVM["EVM and Tron RPCs<br/>stablecoin issuer powers"]
```

1. Each page reads its sources on the server; the browser receives rendered pages only, and no key leaves the server.
2. Every read is cached for as long as its data stays fresh, from 20 seconds for prices to 6 hours for daily candles (`cacheLife` in `next.config.ts`).
3. Each panel streams in on its own, so a slow or failing source blanks only its panel and names itself as unavailable.
4. Scores and estimates are worked out in `src/lib` from the data read, and every figure keeps the basis it was measured on.

### Structure

| Path | Holds |
|---|---|
| `src/app` | The root layout (fonts and global styles only), the landing page at `/`, the 404 page for unknown addresses, and `global-error.tsx`, which replaces the root layout if it fails and so loads the same fonts (`fonts.ts`), styles and theme script itself. |
| `src/app/(app)` | One folder per section, and the layout that puts each one in the app shell (sidebar, white sheet, first-visit question). The group's name is not part of any URL. |
| `src/components/landing` | The landing page's parts: the owl, the opening card, the hero's sky, the data-flow diagram, the navbar, the flip cards, the flickering band, and its words in `content.ts`, where most figures come from the app's own constants and a few dated examples are written in. |
| `src/components/shell` | Sidebar (a drawer on narrow screens), page header, wallet address search. |
| `src/components/loading` | `StageProvider`, `LoadBlock`, `StagePanel`, the owl loader and the block heights that make each section stream in panel by panel. |
| `src/components/dashboard` | Building blocks shared by several sections: stat cards, panels, the table styles, badges, empty states, fact and event lists, the issuer-power matrix, the safety breakdown, the planner sentence. |
| `src/components/earn`, `wallet`, `funding`, `lp`, `market`, `overview`, `token` | Parts used by one section only, such as the yield finder's tables, the loan cards or the funding table. A part moves to `dashboard` once a second section needs it. |
| `src/components/charts` | Loopo's bar chart, line chart and ranked list, all plain SVG and CSS. |
| `src/components/learn` | The first-visit question, learning-mode terms, the Learn hub's topic cards and progress, each topic's lesson rows, the lesson tiles (comic, playground, quiz, hints), the settings, and the saved learning preferences. |
| `src/lib/learn` | Lesson and term content in plain words: 7 topics, their lessons, and the terms learning mode explains. |
| `src/server/coingecko` | CoinGecko client, prices, price history, exchange depth, coin lists, coin details with TVL and notices, onchain tokens with exit liquidity, market mood data. |
| `src/server/earn` | The yield finder: one adapter per source in `sources/` into a shared `Opportunity`, CoinGecko safety inputs per token, and the scored list. |
| `src/server/lp` | Pair pools from CoinGecko, fee rates read from pool accounts, daily candles, the pool fee APR ranking. |
| `src/server/funding` | Perpetual tickers from CoinGecko and each venue's funding interval. |
| `src/server/lending` | Supply and borrow rates from Kamino, Jupiter Lend, Save and Project 0 in one shared shape, and Kamino's curated vaults. |
| `src/server/fixedYield` | Exponent's fixed-yield markets (`api.exponent.finance/markets`, no key) and CoinGecko's check on each underlying token. |
| `src/server/perps` | Jupiter's JLP pool from its Perps API (`perps-api.jup.ag/v1/jlp-info`, no key). |
| `src/server/hylo` | Hylo's accounts on Solana (program addresses, offsets, decoding) and the protocol state assembled from them. |
| `src/server/staking` | Liquid staking tokens and yield-bearing dollars from CoinGecko categories, with yields fitted from their prices. |
| `src/server/loans` | Kamino and Jupiter Lend loans in one shared shape. |
| `src/server/tokenPowers` | Who can freeze, take back, pause or mint a token, read from the chain. |
| `src/server/holdings.ts`, `src/server/stablecoins.ts` | Combine the sources above. |
| `src/lib` | Calculations and constants shared by the server and the browser: formatting, chart scales, impermanent loss, the LP plan, yield fitting, price stability, the safety score, the yield finder's choices, pairs, coins and lending assets on offer. |

Cache times are in `next.config.ts`.

<img src="docs/divider.svg" width="100%" alt="">

## <img src="docs/icons/developer.svg" width="20" height="20"> Developer guide

How each section works, the design rules every page follows, and the points that cause confusion.

### Sections

| Page | Shows |
|---|---|
| `/` Landing | What Solwise is, without the app shell: a green opening card that names Solwise and three of its tools before sliding away, then a headline on a soft green sky whose owl flies up into the navbar, the problems a big rate hides as stacked cards whose figures roll in, a diagram of where each section's data comes from (source logos are CoinGecko coin images), a bento of the sections, how the yield finder works, the safety score and risk levels, the Learn topics, questions, a flickering closing band, and a footer with the sections and CoinGecko's attribution. Every owl's eyes follow the pointer. "Open Solwise" leads to the Overview. |
| `/overview` Overview | Five goal cards, each with a plain-words explanation, today's figure and a way into its section: earn on dollars and on SOL (the yield finder's safest option, and its highest), SOL / USDC liquidity (the LP planner's best pool on $10,000), SOL funding, and how many stablecoins on Solana can be frozen. Below them, the 30-day Fear & Greed chart and trending coins. |
| `/lp?pair=&deposit=&range=&days=` LP planner | Orca, Raydium and Meteora pools for a pair, each with its onchain fee, past fees earned, impermanent loss and net result for a deposit made 30, 90 or 180 days ago. Fees share each day's volume by the pool's reserve today with the deposit added, so a deposit never earns more than the pool paid. Impermanent loss in dollars is the loss fraction times what holding the starting tokens would be worth after the move (`impermanentLossUsd`), the same figure the Learn playground shows. |
| `/funding?coin=` Funding & basis | Perp funding per venue on one 8-hour period and per year, basis against index, open interest by venue, perps against spot, and whether bets are opening or closing: open interest's 1- and 24-hour change beside the price's 24-hour move, read as new longs, new shorts, shorts closing, longs closing or holding steady (under 1% either way). |
| `/earn?exposure=&risk=` Yield finder | Every way to earn on Solana with one exposure (dollar, SOL, BTC, mixed) at a risk level (safe, balanced, everything), highest yield first: lending markets, Kamino curated vaults, liquid staking, yield-bearing dollars, DEX pools, Exponent fixed yield, JLP and Hylo's Earn Pool. Each row has its yield with its basis and rewards, safety score, exit, fees, size and its platform's TVL. Platforms are listed by CoinGecko TVL, then the latest 30 events across them (CoinGecko's notes on each platform token, such as an exploit or a paused market). |
| `/earn/{exposure}/{id}` Option | One option's yield, exit, safety breakdown, fees, 90-day price, its platform's detail (every market for a lent token, a vault's history, a PT market, the JLP basket, or Hylo's collateral pools, leveraged tokens and LST rates) and its platform's events. Hylo, Exponent and Project 0 have no token on CoinGecko, so they have no events. |
| `/earn/weigh?exposure=&a=&b=` Weigh up | Two yield options with the same exposure side by side: each one's yield and safety band, the trade-off of choosing the first over the second, and a point-by-point list (yield, safety score, getting out, money in it, share paid in rewards, warnings) where a small balance beam tips toward the option each point favours. The points are not added up into a winner. Opens on SOL, comparing the highest yield with the safest option. |
| `/earn/grow?option=&amount=&hold=` Grow | What an amount in a liquid staking token or a yield-bearing dollar did over every real stretch of 1, 3, 6 or 12 months in its price history: the latest stretch, which ends today, the worst and the best, and every stretch on one chart by its start day. Lending, vaults and pools have no price history of their own, so they are not listed. |
| `/token?mint=` Token check | Any Solana token by its mint address (the app never fills one in): Solwise's safety score and its breakdown, plain facts (can it be frozen, can more be made, can it be taken back, can it be sold, are its details verified, launchpad progress, the launch wallet's share), holders with the top 10's share, price with GeckoTerminal's score, the daily price over 30 days, large trades over 7 days (swaps of at least 1% of a day's volume, kept between $10,000 and $1,000,000), the all-time high and low with the share of the full supply trading today, buys against sells over 6 and 24 hours, the 10 largest holders, the holder count over 30 days and CoinGecko's recent events on the token. Pasting a second token (`&vs=`) weighs the two point by point, with the same balance beams as Weigh up and no overall winner. Pool rows on Market mood open here. |
| `/stablecoins` | Supply across all chains and on Solana (Solana mint supply × onchain price, from `tokens/multi` `normalized_total_supply`), prices, chains and issuer powers on Solana for the 30 largest stablecoins. |
| `/stablecoins/{id}` | 30-day price, price range across venues, sell depth, issuer powers per chain. |
| `/mood` Market mood | A line on what moved since this browser's last visit (the market's value, SOL's price and Fear & Greed; reloads within an hour count as the same visit, and it is stored only in the browser under `solwise:visits`), market cap, Fear & Greed history, trending coins, Solana gainers and losers, the Solana DEX pools trending today and the newest ones (opened in the last 48 hours), public companies holding SOL, sectors, Solana news. |
| `/wallet?section=` | The address form; `section=loans` leads to Loans instead of Holdings. |
| `/wallet/{address}` Holdings | Wallet value, token risks, idle money (stablecoins, SOL and BTC that earn nothing, each with the yield finder's best Safe option of the same exposure and what it would pay a year), holdings chart and table, exit value per token, profit and loss per token traded on Solana (average buy price, bought, sold, made on sales and on what is still held), with the wallet's totals first, and the wallet's swaps and transfers over the last 30 days. Wallet value is its tokens plus what it has with Kamino (lending accounts and Earn vaults, from `api.kamino.finance/portfolio/{address}`) and Jupiter Lend's borrow vaults, deposits less debt. A Kamino vault whose share token CoinGecko already prices is counted once, as a token. Pool positions on DEXs and NFTs are not counted. |
| `/wallet/{address}/loans` Loans | Kamino and Jupiter Lend loans with health, collateral, debt and the repayment to reach health 1.5. Each loan shows its cushion: how far the collateral can fall against the debt before liquidation (1 − 1/health). When one token decides the loan, a single volatile collateral against dollar debt or dollar collateral against a single volatile debt, it shows that token's trigger price and whether the loan would have held through the token's worst 1-, 7- and 30-day moves of the last year. A slider tries any fall or rise. |
| `/learn` Learn | The Learn hub: a thin bar of settings (learner or pro, learning mode), four progress cards (lessons done, minutes learned, topics finished, the next lesson), and one card per topic whose ring fills as its lessons are done. Progress is read from this browser only. |
| `/learn/{topic}` | A Back link to Learn, the next lesson to read on a moving field of dither dots, then every lesson as a row with a dithered bar that is full once it is done. No lesson is locked. |
| `/learn/{topic}/{lesson}` | A Back link to the topic, then one lesson as a stack of full-width tiles: the idea to keep, a comic strip that scrolls inside its box, a hands-on playground (its controls in a row, the result below), a quick quiz, a practice problem with a hint ladder, and the lesson's words. The meta line links to the section that uses the idea. Its foot has Back to the topic on the left and the next lesson on the right. Reaching the foot saves the lesson as done; there is no button for it. |

The app never fills in or remembers a wallet address. From any other section, Holdings and Loans open the empty address form. While a wallet is open, they switch between that wallet's Holdings and Loans, and a box under the title (`AddressBar`, as on Token check) shows the open address with a copy button and opens another one.

#### Learning

- **First visit:** a dialog asks whether the visitor is learning or knows DeFi. A learner starts with learning mode on, a pro with it off. The answer and every later change are kept in this browser only, under the storage key `solwise:learn` (`src/components/learn/learnPrefs.ts`), and can be changed on `/learn`. Fields the app no longer uses in a saved value are dropped when it is read.
- **Learning mode:** `<Term id>` wraps a word in a table header or card title. With learning mode on it is underlined and opens a short card on hover, focus or tap, with an example and a link to its lesson; with it off it is plain text. `Panel` and `StatCard` take a `term` prop. A `Term` renders a button, so it never goes inside a link or another button.
- **Lessons:** each lesson in `src/lib/learn/topics/` (one file per topic, shapes in `src/lib/learn/types.ts`) is plain data in four parts:
  - `panels`: the comic strip, as many panels as the idea needs, in which Sol the owl explains it from zero: every term defined on first use, why it exists, how it works with one worked example, the ways it can lose money even when you are right, and how Solwise shows it, each with a `Picture` spec drawn by `LessonPicture`. The strip shows about two rows of panels and scrolls inside its box for the rest;
  - `playground`: a `{ kind, ...settings }` spec that `playground/Playground.tsx` maps to one of the hands-on parts in `src/components/learn/playground/`;
  - `quiz`: questions whose feedback always shows the right answer and why;
  - `practice`: one problem with three hints, the worked answer and messages for common slips. Number answers accept "$530", "530" or "530.00".
- **Accuracy:** the playgrounds call the app's own code (`scoreSafety`, `RISK_LEVELS`, `isTightExit`, `impermanentLoss`, `isInRange`, `healthFactor`, `healthStatus`, `repaymentForHealth`, `sentimentOf`, the funding period constants), so what a learner tries matches what the sections show. Examples use round numbers, never live figures, and thresholds such as the Safe rule and the loan-health labels are imported, not retyped. Other figures in the stories are written into the text, such as the safety score's weights and step thresholds from `src/lib/safety.ts` and the Fear & Greed bands from `sentiment.ts`, so a change there needs the matching lesson updated too.

```mermaid
flowchart TD
  V[First visit] --> Q{Learning or pro?}
  Q -- Learning --> L[Learning mode on]
  Q -- Pro --> P[Learning mode off]
  L --> S[Open a section]
  P --> S
  S --> M{Learning mode on?}
  M -- yes --> U[Terms underlined, card on hover or tap]
  U --> LS["/learn lesson"]
```

#### Loading panel by panel

Each section only loads its own data, listed as steps in the page's `STAGES`. Every panel streams on its own, so a slow or failing source blanks only its panel. A sidebar link shows a spinner while its page loads (`useLinkStatus`). With reduced motion on, animations run once instead of looping.

- **`LoadBlock`** wraps one streamed block: a `Suspense` whose fallback is the loader, around a `StagePanel` that awaits the data and renders it. Its `stage` marks that step done; `waitsFor` only names the step in the loader, for a block that reuses another block's data.
- **Owl watch** (`BlockSkeleton`) is the loader: the Solwise owl looks around and blinks beside "Looking up …", naming the block's step, or the page's first step still loading. Boxes under 100px tall, such as the Overview market line and the goal cards' figures, get a small inline owl.
- **Develop reveal:** when the data arrives, the content develops like a photo print: faint, grey and blurred at first, then sharp and in full colour within a second.
- **Fixed sizes:** the owl covers the whole block, and the loader and the arrived content share one size (`BlockSize`): a height, an optional phone height for widths up to 600px, and a fit. `fixed` holds the height exactly, `fill` also stretches to a taller neighbour in the same row, and `grow` is a minimum for lists whose length is not known, such as loans. The heights live in `blockHeights.ts` and must match each component's CSS. Tables fill their box and scroll inside it, and stat cards are always 196px.
- **Shapes and leads:** a block whose size depends on its text gets its size from a hidden copy instead. `shape` is the content without its data, such as a goal card without its figure, whose figure slot is a fixed 86px. `lead` is text above a sized block that needs no data, such as a chart's explaining line. The owl covers the copy, so the loader is exactly the content's size at every width.

`StageProvider` records each step as done or failed, and when, as `StageDone` runs inside the streamed panel. `StageMarker` marks a step whose data only feeds a later one, such as the yield finder's platform rates before its safety scores.

`StageTrace` sits beside each page title and reads those records:
- **Line:** it reads "Loading 6 sources · 2.1s" while loading and "Loaded in 3.2s · 6 sources" once done. The running seconds are written straight into the text, not through React state: React hydrates streamed panels at idle priority, and a state update every 100 ms kept interrupting large panels, such as a wallet with hundreds of tokens, so their steps never reported done. After a link inside the app it reads "Loaded · 6 sources", because the wait happened before the page appeared.
- **List:** clicking the line opens a list of every step with its time and the sources the page used, so the line also credits each page's sources.
- **Failure:** when a source fails, the line turns red and the list opens by itself. Retry reloads the page's data with `router.refresh()`, and the failed steps report again once the fresh data has rendered.

Pages with a choice in the URL (pair, coin, exposure, wallet) key their `StageProvider` by that choice, so a new choice starts its progress from zero.

```mermaid
flowchart LR
  P[Page] --> SP[StageProvider: steps]
  P --> S1["LoadBlock step 1"]
  P --> S2["LoadBlock step 2"]
  S1 -- data arrives --> D1[StageDone marks step 1]
  S2 -- data arrives --> D2[StageDone marks step 2]
  D1 --> SP
  D2 --> SP
  SP --> T["StageTrace beside the title"]
  T -- Retry --> R["router.refresh()"]
```

Pages call the server modules in `src/server` directly; there is no JSON API. The wallet pages and Token check share a request limit of 60 checks a minute per client (`overRequestLimit` in `requestLimit.ts`), because each new wallet or token costs many CoinGecko calls.

The look follows the open-source Loopo dashboard design system by Ingot UI (MIT): the sidebar on a grey page, every page in one white sheet, Loopo's bar, line and ranked-list charts, and its dropdowns. The accent is CoinGecko's brand green `#4BCC00` and the font is Plus Jakarta Sans. Colors, radii and dark-mode values are CSS variables in `src/app/globals.css`.

- **Icons** are the Tabler-derived icons Loopo ships, copied into `src/components/icons/Icon.tsx`. The arrow, book, bulb, clock, menu, play, plant, scale, sun, moon and desktop icons come straight from Tabler Icons in the same style; the translucent fills of the book, bulb, plant and scale icons were drawn for Solwise. Nothing comes from Ingot UI's separately licensed icon library.
- **Landing motion:**
  - Opening: every load of the landing page starts behind a green card (`Opening`, CSS only, so it plays before any script): "solwise", then the Yield finder, LP planner and Funding & basis with their icons, then Sol, each fading in and out about half a second apart; at 2.5s the card slides up off the screen. `SmoothScroll` holds scrolling until the slide-up has ended, so the page is at its top when the card lifts. With reduced motion the card is not shown.
  - Sky: the hero sits on a rounded panel inset from the window (`SkyGround`), layered in CSS: a pale green base, cloud puffs round the edges, four blurred corner glows in green, mint and blue, a green glow along the floor, a clear patch behind the headline and a fine SVG-noise grain. Dark mode swaps in night shades.
  - Dither: `CursorTrail` draws a green pointer trail that thins out in ordered-dither order (the 4 × 4 Bayer pattern from `src/vendor/fabric-kit/dither.js`, `PointerField` in `pointerField.ts`) on a fixed canvas behind the cards, only on screens with a mouse, and a click or tap sends a ring out; its loop stops once the trail has faded. The closing band's flickering squares thin out by the same dither.
  - Scroll, both ways: `Reveal` plays each `[data-reveal]` block as it scrolls in and resets it once it leaves through the bottom, so scrolling back up and down plays it again. It watches the block itself and animates what is inside it, because a fully clipped element counts as out of view. The problem cards are sticky, so `ProblemStack` reads when each came in from a marker in front of it and how much is covered from the next card's edge; a card plays its figure (rolling digits, cells, the decrypting word) while it is in and not mostly covered. On a screen too short for a card to fit below where it sticks, such as a phone held sideways, `ProblemStack` sets `data-flat` and the cards scroll normally.
  - Scroll-linked, both ways: `ScrollScrub` gives each `[data-scrub]` block `--p`, from 0 as its top enters the screen to 1 once its top reaches the share of the screen's height in `data-scrub`, and the CSS turns that into movement that follows the scroll exactly. Section titles wipe open left to right; the problem cards slide in from alternating sides; the flow diagram rises and grows out from its centre; the safety panels open like doors; the Learn cards ride in from the right; questions slide in from alternating sides; and two curtains part over the closing band. Near the page's end, where a block's top can no longer rise to its end line, the line moves up to where the top can get, so every effect finishes. The block measured must not move itself (the flow diagram's wrapper is measured, not the panel); each card or panel that stacks on a phone has its own `data-scrub`, so it plays as it scrolls in. The content then slides up off the footer, which waits pinned to the bottom of the screen when it fits there (`FooterReveal`); a footer taller than the screen, as on a small phone or one held sideways, scrolls in normally so its top is never hidden. A `[data-scrub-side]` block also gets `--side`, the side it comes in from, measured from where it sits in its parent on every resize (left or right of centre; centred blocks alternate), so phones, tablets and desktops each get the right sides.
  - Tool tiles (`FeatureBento`): printed cards with a dark outline and a hard offset shadow, stamped down one after another across each row as they scroll in (`Reveal`), each drawing playing once its card has landed. They reset once they leave through the bottom, so they stamp again on the way back down.
  - Navbar (`LandingNav`): a floating card with the menu button, the name and "Open Solwise". It narrows and lifts once the page is scrolled, and the menu button opens it downward into three panels of section links, the section being read underlined. Sol, the headline's owl, flies into the bar with the scroll: it leaves the headline in a small leaning arc, shrinking as it goes, and lands in a space that opens beside the name; scrolling back up flies it home. The flying owl is a copy drawn outside `main`, whose clip would cut it off; the headline's own owl hides while it flies, keeping its space in the line. With reduced motion Sol sits in the bar and the headline without flying. The card is see-through, blurring the page behind it. On a phone held upright the menu's panels stack; held sideways they stay side by side so the menu fits the short screen, and on any screen too short for it the open card stops at the screen's edge and scrolls inside.
  - Phones (760px wide and under): motion sized for side-by-side layouts changes for one column. The flow diagram grows a little from its top edge; its routes run down the outer gutters beside each column. The safety panels each unfold downward from their top edge instead of opening as doors. "How it works" deals each card on its own, sliding in turned from the right, instead of dealing the row out from the middle. The Learn cards arrive row by row, and turn over only by tap (hover-turning is for a mouse). Sideways slides are capped by the screen's width, and the tool tiles stamp down from a smaller size.
  - Smooth scrolling on the landing page only, with Lenis (`SmoothScroll`, MIT): `anchors` glides to `#section` links. It scrolls 1:1 with reduced motion.
  - Every loop pauses off screen and shows one still frame with reduced motion (`runWhileVisible` in `animationLoop.ts`); without the script or with reduced motion, every block shows in its final state. Their licences are in `THIRD_PARTY_LICENSES.md`.
- **Light and dark:** the sidebar's Theme row (`ThemeControl`) offers Match device, Light and Dark, kept in this browser under `solwise:theme`.
  - `THEME_SCRIPT` (`src/components/shell/themeScript.ts`) runs in the page head before the first paint. It sets `data-theme` on `<html>` from the choice, or from the device's setting for Match device, and follows later changes, so no page flashes the other theme.
  - Every dark style keys off `[data-theme="dark"]`. It is not limited to `:root`, because a dropdown's cloth picture redraws the pop-up inside a wrapper that carries the attribute.
  - Canvas drawings (dither fills, the cursor trail, the flickering band) redraw on a change through `onThemeChange`.
- **Dropdowns and popovers** use Base UI (`@base-ui/react`), the library Loopo's menus are built on.
- **Planner sentences:** the LP planner, Funding & basis and the yield finder state their settings as one plain sentence on a mint ground (`PlannerSentence`), such as "If I put $10,000 into SOL / USDC pools with a ±10% price range…". Each underlined word is a choice: `LinkSelect` opens a menu of links; `SearchSelect`, for lists too long to scan such as Weigh up's options, opens a search box over table rows with columns beside each name; and `AmountSelect` opens preset links plus a box for any other amount, sent with Enter or Use. Every choice is a plain navigation, so the settings stay in the URL and can be shared. All three drop open as cloth and collapse shut (`useClothDrop`, which runs Fabric Kit's `ClothDrop` from `src/vendor/fabric-kit/`, copied unchanged): on opening it draws a picture of the pop-up, which takes up to about a quarter of a second, drops that picture on a WebGL canvas, then shows the live pop-up in its place. With reduced motion, or without WebGL, pop-ups open and close at once. The cloth's code (about 100 KB) is a separate chunk that loads once the page is interactive; a pop-up opened before it arrives waits for it, and opens plainly if it fails to load. The page's loader holds a hidden copy of the sentence at its default choices, so it is the same size.
- **Stat cards** (`StatCard`) sit on a mint row of hard-edged dots. Each shows its title with an optional coloured tag in the top-right corner, one main figure with a few words, and a sentence of three lines at most saying what the figure means, with any other numbers worth knowing. Figures longer than 10 characters, such as a low–high range, print smaller to stay on one line. Three cards sit in a row from 1280px wide; between 1081px and 1279px two sit side by side with the third across both, and below that they stack.
- **Safety breakdown** (`SafetyBreakdown`): one row per part of the score, with a square that fills from the bottom to the part's score in ordered-dither cells (`ScoreFill`, once, as it scrolls into view), the part's weight, and the figure behind it in plain words.
- **Shared controls** live in `src/components/ui/`: `LinkSelect`, `SearchSelect`, `AmountSelect`, `useClothDrop`, the button styles, `DitherGround` (the moving dot field behind the address form of Token check, Holdings and Loans) and `animationLoop.ts`. Charts are in `src/components/charts/`.

### Data flow

Each page reads its sources on the server; the browser receives rendered pages only.

```mermaid
flowchart LR
  B[Browser] --> P[Pages]
  P --> LP[lp]
  P --> F[funding]
  P --> E[earn]
  E --> CG
  E --> LA[Kamino, Jupiter Lend, Save, Project 0, Exponent, Jupiter Perps APIs]
  E --> HY[Hylo accounts]
  HY --> SOL
  P --> M[market mood]
  P --> H[holdings]
  P --> L[loans]
  P --> S[stablecoins]
  LP --> CG[CoinGecko]
  F --> CG
  M --> CG
  H --> CG
  S --> CG
  LP --> SOL[Solana RPC]
  F --> V[Binance, Bybit, OKX, Gate, Bitget, WhiteBIT]
  L --> K[Kamino API]
  L --> J[Jupiter Lend API]
  H --> T[tokenPowers]
  S --> T
  T --> SOL
  T --> EVM[EVM and Tron RPCs]
```

#### Issuer powers on other chains

`src/server/tokenPowers/evm.ts` reads a stablecoin's contract on each Ethereum-style chain listed in `EVM_RPC_URLS` (`src/server/config.ts`), including Tron through TronGrid's Ethereum-compatible endpoint.

```mermaid
flowchart LR
  A[Contract address] --> C[Read code, proxy slots, implementation call]
  C -->|proxy| C
  C --> R{Function registry?}
  R -->|yes| Q[Ask which power functions are registered]
  R -->|no| S[Scan code for power function selectors]
  Q --> P[Freeze / take back / pause / mint: yes or unknown]
  S --> P
```

- A power is "yes" when the code has one of its known functions (for example `addBlackList`, `destroyBlackFunds`, `wipeFrozenAddress`, `pause`, `issue`). Otherwise it is "unknown", never "no".
- Proxies are followed through the EIP-1967, ZeppelinOS and EIP-1822 slots, beacons, an `implementation()` call (TrueUSD) and EIP-1167 minimal proxies. Paxos USDG keeps its functions behind a `getFacet(bytes4)` registry.
- Calls go out in batches of at most 10, because X Layer and HyperEVM reject bigger ones; Tron sends spaced single calls to stay under TronGrid's limit.
- On a stablecoin's page, a chain without an endpoint (TON, Aptos, Stellar, zkSync Era, …) reads "Not checked on this chain" (`"unreadable-chain"`), and an address that holds no contract reads "No contract at this address" (`"no-contract"`).

### Yield finder

`src/server/earn/opportunities.ts` loads the sources that can have the chosen exposure, each wrapped so a failure is named instead of emptying the list, turns them into one `Opportunity` shape, then scores the token each position leaves you holding.

```mermaid
flowchart LR
  S["Sources: lending, Kamino vaults, liquid staking, yield dollars, DEX pools, Exponent, JLP, Hylo"] --> O[Opportunity rows]
  S --> V[Mints to score and how to value them]
  S --> I[Incidents: Hylo pause]
  V --> T["tokenRisk: CoinGecko onchain token, info, coin details, 90-day and full history"]
  T --> SC[scoreSafety]
  I --> SC
  O --> SC
  SC --> F["Finder: filter by risk level, sort by yield"]
```

- **Rows are compared only within one exposure** (dollar, SOL, BTC, mixed), and every yield carries its basis: a current rate, what a token earned over 90 days, a fixed rate to maturity, a pool's fees before impermanent loss, or a figure the platform states.
- **Rows rank on a 7-day average where the platform publishes one** (`rankingYield`): Kamino's `supplyApy.avg7d` for lending, plus current incentives, and a vault's `apy7d`, which already includes farm rewards. Kamino's main USDC market once read 9.13% now against 5.68% over 7 days. The current rate is shown beside the average.
- **Rewards are split out** where the platform reports them: Kamino incentives, vault farm rewards, Jupiter Lend's `rewardsRate` and Project 0's `lending_emissions_apy_pct`. They are part of the yield but can end at any time; Kamino's are paid in reward tokens, while Jupiter Lend's build up in the jlToken price.
- **Exit says how much can leave at once.** For lending it is the money not lent out (Kamino `liquidityAvailable`, Jupiter `liquiditySupplyData.withdrawable`, Save `availableAmount`, Project 0 `available_liquidity_usd`) and the share lent out; at 95% or more, or with a vault withdrawal queue, the row is marked Tight. Held tokens show the DEX exit liquidity from CoinGecko, PTs their Exponent market, and pool shares can be withdrawn any time. Tight exits do not lower the safety score, because Kamino runs stablecoin markets near 95% by design.
- **Each row shows its platform's TVL and how long the platform's token has traded**, from CoinGecko, where the platform has a token (`platformOf` matches the platform label to `EARN_PLATFORMS`). The line names the platform, because JLP's row carries all of Jupiter's TVL, not JLP's own size. Token age is not platform age: Kamino lent from 2022 but its token listed in 2024, and CoinGecko has no `genesis_date` for these platforms.
- **The safety score is Solwise's own, from CoinGecko data plus the token's mint account on Solana** (`src/lib/safety.ts`): price stability 30, exit liquidity 25, size and track record 20, holders 15, controls and warnings 10. Controls come from the mint account (`getSolanaPowers`): taking tokens back (Token-2022 permanent delegate) scores 20, freezing or pausing 50, none 100. Powers that could not be read also score 50, so a failed read never raises a score, and that part does not count towards the three parts a score needs. CoinGecko's `freeze_authority` is null for PYUSD, which can freeze and take back, so it is not used. A part with no CoinGecko figure is left out and the rest reweighted; with fewer than three parts, or when one of the token's CoinGecko reads failed, the option is "Not scored", so a failed read never passes for a missing figure. A protocol pause or a fall of more than 5% below the expected price caps it at 20%. It does not cover smart contract, oracle or curator risk.
- **Price stability is judged against the token's own trend** after one-day bad ticks are replaced (`src/lib/priceStability.ts`), in SOL for tokens worth a set amount of SOL. Tokens that move with the market leave it out, because a fall there is exposure, not failure.
- **Each token is valued once, from CoinGecko's categories**, whatever position mentions it: dollar stablecoins and yield-bearing dollars in USD, liquid staking tokens in SOL, everything else as moving with the market.
- **Exit liquidity is the other side of a token's five busiest pools** (`/onchain/networks/solana/pools/multi?include_composition=true`), not the pool total: hyUSD's main pool held $961k of hyUSD against $2 of USDC. `tokens/multi` returns only one top pool per token, so it is not used for this. A pool holding more than 105% of a token's market cap is ignored as spoofed, and so is one whose other side has no CoinGecko coin id, which is checked before the five are chosen: USDC's and USDT's busiest pools included fake "MONERO" and "Stellar" tokens valued at billions against a few hundred dollars of USDC.
- **A position holding a token takes that token's score; one with no token of its own takes the weakest token it redeems into**: lending deposits, vault shares, PTs and pool shares. Then the row says "By" that token, because it rates the token, not the platform. A pause or depeg of anything a position redeems into caps it, so hyUSD's depeg caps the Hylo Earn Pool share even though CoinGecko prices the share as a market token.
- **Mixed pools show what price moves cost.** For a full-range position the expected yearly impermanent loss is the yearly variance of the pair's daily log price ratio divided by 8 (`expectedYearlyLoss`), from the pool's last 30 daily closes in CoinGecko's `ohlcv/day`. WETH/SOL came out near 2% a year and STONK/SOL near 67% against 254% in fees. A concentrated range loses more, so this is a floor for those pools.
- **Tokens that move with the market leave price stability out**, so the row says "Price moves not scored" and it never counts as Safe.
- **Fees are only those read live**: Kamino's and Save's cut of interest, Kamino vault curator fees, a pool's swap fee and protocol share, JLP's fees and stake pool fees. Anything else says "Not read", never 0%. Deposit and withdrawal fees are charged once on the amount moved, so they are not in the yield. CoinGecko has no fee data for Solana pools. Fees on yield and yearly fees are already taken from the yield shown: supply rates are paid after the protocol's cut, Kamino's vault `apy` is the net APY of its SDK, and pool fee APR counts only the LPs' share. A swap fee is paid by traders.
- **Entry and exit fees are read on Solana where no API has them.**
  - JLP: the Jupiter Perps Pool account (`5BUwFW4nRbftYTDMbgxykoFWqWHPzahFSNAaaaJtVKsq`) gives the 0.20% mint and burn fee (`addRemoveLiquidityBps`), the weight tax of up to 1% either way (`taxBps`) and Jupiter's 25% share of pool fees (`protocolShareBps`). The decode is checked against the Perps API: AUM, AUM limit and APR all match.
  - Liquid staking tokens: each token's stake pool is found by listing the SPL stake pool program and Sanctum's single- and multi-validator forks (`getProgramAccounts`, only the `pool_mint` field at byte 162), then read in order for the pool's cut of rewards and its SOL deposit, SOL withdrawal and stake withdrawal fees. Marinade, Sanctum Infinity and Lido use other programs and say "Not read".
  - Not read: Kamino vault withdrawal penalties (in Kamino's docs, not its API), Hylo's redeem fee and Exponent's PT trading fee.
- **A staking token trading more than 2% below its stake pool's value is capped like a depeg.** The pool's `total_lamports ÷ pool_token_supply` is what it redeems for in SOL; hyloSOL traded 12.7% below its pool after Hylo's exploit. JitoSOL's rate from the same read (1.3163 SOL) matches Jito's own.
- **Risk levels show their rule**: Safe needs a score of 75% or more, $10M in it, no unscored price moves, and money free to leave (a lending market under 95% lent out with $1M or more available). Isolated lending markets, curated vaults and fixed-yield tokens never count, because their main risk is one the token score leaves out: the collateral borrowers post, the curator's choice of markets, or selling before maturity at market. The Safest card picks from options that pass this rule; Balanced needs 55%, or no score and no warning, and $1M in it; Everything shows all.

### Hylo

Hylo issues hyUSD against collateral pools (SOL through LSTs, cbBTC, HYPE, ZEC, ONyc). In each pool the hyUSD is backed first and the xASSET owns the rest, so it carries the leverage; the Earn Pool holds hyUSD that takes pool losses first. `src/server/hylo/state.ts` reads it all in three rounds of `getMultipleAccounts`, because each round needs addresses found in the last, then prices it with CoinGecko's `/onchain/networks/solana/tokens/multi`.

```mermaid
flowchart LR
  R1["Round 1: Hylo, hyUSD and xSOL mints, Earn Pool share mint and config, router registry"] --> R2["Round 2: each ExoPair, its collateral and xASSET mints, LST records"]
  R2 --> R3["Round 3: collateral vaults, LST stake pools, Earn Pool hyUSD account"]
  R3 --> P[CoinGecko onchain prices]
  P --> H["Collateral ratio, zone, drops, leverage, backing per xASSET"]
```

- Addresses are derived from Hylo's program ids and seeds, and the collateral pools come from the router's registry, so a new pool appears without a code change. Field offsets come from the Anchor IDLs in Hylo's SDK (v2.0.5); numbers are `UFixValue64`, digits × 10^exponent.
- Hylo appears in the yield finder as its Earn Pool, whose detail page shows the collateral pools, leveraged tokens and LST rates. Its pause becomes an incident on hyUSD, the Earn Pool share and the xASSETs, which caps any option holding or redeeming into them. hyloSOL is not included: its own stake pool backs it, not Hylo's exchange.
- Collateral is priced with CoinGecko, not Pyth, so ratios read a little higher than Hylo's own, which uses Pyth's price minus its confidence band.
- No Earn Pool APY or borrow rate is shown: Hylo's own figures assume 182 epochs a year while Solana now runs about 340, and harvesting stops while the protocol is paused.
- hyUSD's 0.1%/0.3% fees in the Hylo account are a legacy V1 field the program no longer reads, so they are not shown.

### Points that cause confusion

- **Table rows keep to two lines and 64px.** Cell text never wraps (`white-space: nowrap`); a cell holds a figure and at most one short line under it, and longer detail goes in a hover title or the option's page. That keeps each table's scroll height at eight and a half rows. A table wider than its card scrolls sideways inside it, and at 960px and below its first column stays pinned. A wallet's token count ends in "+" when it reaches the 500 holdings read.
- **Health factor uses the lending protocol's own prices**, because those decide liquidation. Most Jupiter Lend vaults price the collateral straight in the borrowed token (JLP in USDC, INF in SOL through its stake pool), so a move in the borrowed token's own price, such as a USDC depeg, does not change its health factor. Kamino uses market prices. `debtHasPriceFeed` carries this.
- **Kamino's onchain loan values are cached, not live.** An obligation's `borrowed_assets_market_value_sf` only updates when the loan is used: one checked on 13 Dec read $20,000 of debt from a refresh two weeks earlier while it owed 38,000 USDG. The loans page uses Kamino's API, which refreshes, and it matched the onchain borrowed amounts for three wallets.
- **Kamino's `ltv` includes borrow factors.** It can be higher than borrows divided by deposits. "Repay to reach 1.5" divides by the loan's ratio of counted to market debt, so it is in real dollars (`marketRepaymentForHealth`); a loan with several borrowed tokens counted above market value shows no repay row, because each token's own factor is not known.
- **Grow drops one-day price glitches.** A day whose price jumps more than 2% from both neighbours and comes straight back, while the neighbours agree within 0.5%, is left out (`withoutSpikes` in `src/lib/stretches.ts`). A real depeg lasting days is kept: reUSD traded between $0.88 and $1.07 in March 2026, so its worst and best stretches show it.
- **CoinGecko returns very old prices without an error.** `getFreshPrices` leaves out anything older than 15 minutes.
- **Cache lifetimes follow how often the data changes** (`cacheLife` in `next.config.ts`). Daily price points and finished daily candles use `daily`, refreshed every 6 hours, because CoinGecko adds them once a day. `/coins/list` is 3.8 MB, so it is downloaded once into a Solana mint index that every lookup shares (`getSolanaMintIndex`).
- **Upstream calls use undici's `fetch`, not Node's built-in one** (`src/server/http.ts`). Its shared Agent speaks HTTP/2, which CoinGecko, Kamino, Jupiter, Save and Exponent all offer. Parallel calls to one host share a connection, and idle connections stay open for a minute, so a page load soon after another skips new TLS handshakes. Next.js does not see these requests as `fetch` calls, so its fetch logging and fetch cache do not apply; caching is done with `"use cache"`.
- **A CoinGecko 429 is not retried.** `readJson` retries timeouts, network errors and 5xx twice. It also retries a 429 for services whose limit is a short burst cap, such as TronGrid and Jupiter, waiting as long as the 429's `Retry-After` or `x-ratelimit-reset` asks, up to 4 seconds; a longer wait fails at once, so a page never stalls on it. Jupiter allows one request every two seconds without a key. CoinGecko's 429 means the plan's per-minute limit is used up, so its client turns that retry off.
- **"A use cache function is awaiting a promise created outside it" in the dev log** comes from the dev server alone: when a cached function makes no progress for 10 seconds, it runs the function again on its own, and if that run finishes first it reports this. A slow or rate-limited upstream is the usual cause, not shared state. Production does not run this check.
- **Holdings reads a wallet's balance pages all at once.** CoinGecko takes up to about 12 seconds for one page of a large wallet; pages past the last token come back empty. Each page gets one 25-second deadline for all its attempts (`deadlineMs`) instead of the usual 12 seconds per attempt, so a page that times out is not sent again; a quick 5xx is still retried while time is left. A host that cuts requests off sooner than that must be given a longer limit.
- **A token's market cap is never its fully diluted value.** GeckoTerminal leaves `market_cap_usd` empty for many tokens; the market cap is then unknown, and Token check's "All of it is worth" line uses `fdv_usd`, which counts tokens not yet released.
- **CoinGecko ignores unknown query parameters**, so a misspelled filter returns unfiltered results. `/coins/markets` cannot sort by price change, so Solana movers come from megafilter.
- **The onchain price of a token comes from its largest pool**, and fake pools report enormous sizes. A fresh coin price always wins, and LP pools are matched on mints, never on names.
- **Unlisted tokens can copy a known symbol and its price.** They are marked as lookalikes and left out of the wallet total and of Exit value, so the sellable share never counts money the total leaves out.
- **Not every stablecoin targets $1.** EURC follows the euro and REUSD grows in value, and CoinGecko's stablecoin list has no peg field, so the pages show prices but never call a coin depegged from $1.
- **"unknown" is not "no".** Ethereum-style contracts name freeze functions differently, so a missing function proves nothing.
- **CoinGecko's perp `basis` has the reverse sign.** It is (index − last) / last. The premium is −b / (1 + b/100), and the perp price is index / (1 + b/100); `price` is rounded to cents in USD and is not used.
- **Funding intervals are set per symbol, not per venue.** On Binance SOL pays every 8 hours and JUP every 4. Rates are compared only where the interval is read from the venue (Binance, Bybit, OKX, Gate, Bitget, WhiteBIT) or fixed (Hyperliquid, dYdX, and the Solana venues Phoenix and Pacifica, 1 hour; both Solana venues' docs say each hour pays one eighth of an 8-hour rate); the page counts the markets it leaves out.
- **Some venues' open interest comes out at about half their own figure** in CoinGecko (Bybit, Bitget, MEXC, Hyperliquid). It is shown as reported, with a note.
- **LP results are estimates.** A concentrated position is credited the pool-average fee yield only on days that close inside its range. That assumes the range is about as wide as the pool's typical position, since the spread of ranges is not public: a narrower range earns more while in range and loses more once the price leaves it. The planner cannot show that extra fee, so narrowing the range there only shows fewer days in range and a bigger loss, and the page's fee note says so. Meteora DLMM fees use the base fee; the variable fee comes on top. DAMM v2 pools with a fee scheduler are skipped.
- **Lending platforms report rates in different units.** Kamino gives APY as a fraction, Jupiter Lend APR in basis points, Save APR in percent (its supply rate equals borrow × utilization × 0.8 without compounding) and Project 0 APY in percent. `aprToApy` turns every APR into APY with continuous compounding, because interest accrues every slot.
- **Supply APY leaves out a staking token's own yield.** Kamino's `underlying` and Project 0's `native_apy_pct` are the token's staking yield, which is the same on every platform, so the lending tables do not add them. The yield finder does add Solwise's own measured staking yield to SOL lending rows (`stakingApy`), so lending JitoSOL ranks by what it really pays in SOL.
- **Jupiter Lend's borrow rate depends on the collateral.** Each collateral and debt pair is a vault with its own rate and LTV; the table shows the lowest rate and the highest LTV. Vault debt comes from a liquidity layer that also holds vault collateral, so Jupiter's borrowed amount is shown as unknown.
- **A curated vault's deposits already sit in Kamino's markets**, so vault sizes are never added to market sizes. Kamino's `apy` leaves out farm rewards, which are shown beside it; its `apy7d`, `apy30d` and `apy90d` include them (the mean of `apy` plus `apyFarmRewards` in the vault's metrics history matches `apy7d`).
- **Project 0 gives a collateral weight, not an LTV.** A borrow must keep deposits × asset weight at or above debts × liability weight, and every debt's liability weight is above 1, stablecoins included (1.1 for USDC and USDT on 15 Dec 2026). Max LTV is the asset weight divided by the lowest liability weight of any bank, the best case, as Kamino's Max LTV assumes a borrow factor of 1: USDC's weight of 100% gives about 96%, not 100%.
- **Kamino markets run by outside curators are left out**, and so are Save's small permissionless markets. A failing platform is named as unavailable rather than dropped, so the best rate is never quietly wrong.
- **Liquid staking yield is measured, not quoted.** A straight line is fitted through the logarithm of 90 daily closes of the token priced in SOL, from whichever of its three busiest SOL pools has the steadiest price and traded on at least 60 days. This is the yield earned over the period: JitoSOL came out at 4.67% against 4.84% from Jito's own exchange rate. CoinGecko's aggregated `market_chart` price is noisier (4.41%), so it is used only for yield-bearing dollars, which trade against dollars rather than SOL.
- **A fitted yield carries its standard error.** The ± figure is how far price noise alone could move the yield; above 0.25 percentage points no APY is shown. Liquid staking tokens worth under $5M are left out.
- **Some yield-bearing dollars are not in CoinGecko's category.** Solstice eUSX, Huma PST-USDC and Jupiter Lend's jlUSDC are added by coin id in `src/server/staking/yieldDollars.ts`.
- **Rebasing tokens show no APY.** Tokens such as USD+ pay their yield as extra tokens, which a price cannot show.
- **Exponent's figures need filtering.** APYs are fractions; `liquidity` is in the quote token's smallest unit. Some underlying APYs are nonsense (hyloSOL showed 487,598,906%) and tokens it does not track show 0, so both read as unknown. CoinGecko does not price PT tokens, so their prices come from Exponent.
- **JLP's yield is Jupiter's figure, never fitted from its price.** JLP's price follows its basket, so a price fit gives the market's move (−71% in one test), not the fees. Jupiter's dollar amounts are integers in millionths.
- **Pool fee APR covers the whole pool.** It uses 7-day average volume, because one busy day can inflate a 24-hour figure several times over. Pools trading more than 10 times their reserve a day are left out as likely wash trading. Megafilter's `on_coingecko` check covers only the base token, so the quote token's CoinGecko id is checked too, and megafilter has no APR sort, so only the 30 busiest pools are ranked.
- **Panels must not swallow cancelled renders.** `rethrowUnlessDataFailure` lets Next.js errors and aborted cache fills through, so an aborted prerender is never saved as "unavailable".
- **The request limit is counted per server instance**, so several instances each allow the full 60 checks a minute. A visitor is told apart by the last address in `x-forwarded-for`, the one the nearest proxy added, because earlier ones can be written by the visitor. That assumes exactly one trusted proxy in front of the app; behind two, every visitor would share the inner proxy's address and its limit.
- **Saved choices live in `localStorage`** (theme, learning preferences, the last visit), read and written through `src/lib/storage.ts`. Where the visitor blocks site data, reading gives nothing and writing is skipped, so the pages still work and the choice is simply not kept.

<img src="docs/divider.svg" width="100%" alt="">

## <img src="docs/icons/license.svg" width="20" height="20"> Disclaimer and license

For research and education only. Solwise is not investment, financial or legal advice, and its safety scores do not cover smart contract, oracle or curator risk.

- **Built with AI assistance.** The code and documentation were written with Claude Code, directed and reviewed by the author.
- **Libraries** (versions locked in `pnpm-lock.yaml`): Next.js, React, Base UI, `@solana/kit`, Lenis, undici, TypeScript and ESLint; the Plus Jakarta Sans and Sora fonts (Google Fonts through `next/font`, SIL Open Font License 1.1), with Plus Jakarta Sans also embedded in the README banner. Work from Loopo by Ingot UI, Tabler Icons and Fabric Kit, all MIT, keeps its notices in [`THIRD_PARTY_LICENSES.md`](THIRD_PARTY_LICENSES.md), with notes on the fonts, the CoinGecko marks and the npm packages. Section icons in this README are Tabler Icons.
- **Data.** Market and onchain data from the CoinGecko API, credited wherever it is shown as CoinGecko's attribution guide asks; lending, vault, fixed-yield and perps data from each platform's public API; Solana accounts read over RPC. CoinGecko's name and logo are its trademarks and do not mean CoinGecko endorses Solwise.

Released under the **MIT License**; see [LICENSE](LICENSE).
