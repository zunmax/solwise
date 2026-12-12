# Bagcheck

Bagcheck is a Solana trading and risk dashboard built on CoinGecko data. It plans LP positions, compares perp funding across venues, compares where to lend, borrow, stake and provide liquidity, tracks stablecoin issuers and market mood, and reads a wallet for exit value, issuer powers and loan health.

## Setup

1. Install Node 22 or newer and pnpm 10.
2. Run `pnpm install`.
3. Create `.env` in this folder:

   | Variable | Purpose |
   |---|---|
   | `COINGECKO_API_KEY` | CoinGecko Pro key, Analyst plan or higher. Wallet balances, megafilter, news and the Fear & Greed chart need it. Server only. |
   | `SOLANA_RPC_URL` | Solana RPC endpoint, for example `https://api.mainnet-beta.solana.com`. |

4. Run `pnpm dev` and open http://localhost:3000.

`pnpm lint` and `pnpm exec tsc --noEmit` check the code.

## Structure

| Path | Holds |
|---|---|
| `src/app` | One folder per section, plus the root layout with the fixed sidebar. |
| `src/app/api` | JSON routes. They validate input and shape the response, nothing else. |
| `src/components/shell` | Sidebar (a drawer on narrow screens), page header, wallet address search. |
| `src/components/loading` | The step bar, `StagePanel` and skeletons that make each section load step by step. |
| `src/components/dashboard` | Stat cards, panels, tables, lists, issuer-power matrix, loan cards, planner controls. |
| `src/components/charts` | The pill bar chart and the line chart, both plain SVG and CSS. |
| `src/server/coingecko` | CoinGecko client, prices, exchange depth, coin lists, market mood data, platform tokens with TVL. |
| `src/server/lp` | Pair pools from CoinGecko, fee rates read from pool accounts, daily candles, the pool fee APR ranking. |
| `src/server/funding` | Perpetual tickers from CoinGecko and each venue's funding interval. |
| `src/server/lending` | Supply and borrow rates from Kamino, Jupiter Lend, Save and Project 0 in one shared shape, priced with CoinGecko. |
| `src/server/fixedYield` | Exponent's fixed-yield markets (`api.exponent.finance/markets`, no key) and CoinGecko's check on each underlying token. |
| `src/server/perps` | Jupiter's JLP pool from its Perps API (`perps-api.jup.ag/v1/jlp-info`, no key). |
| `src/server/hylo` | Hylo's accounts on Solana (program addresses, offsets, decoding) and the protocol state assembled from them. |
| `src/server/staking` | Liquid staking tokens and yield-bearing dollars from CoinGecko categories, with yields fitted from their prices. |
| `src/server/loans` | Kamino and Jupiter Lend loans in one shared shape. |
| `src/server/tokenPowers` | Who can freeze, take back, pause or mint a token, read from the chain. |
| `src/server/holdings.ts`, `src/server/stablecoins.ts` | Combine the sources above. |
| `src/lib` | Calculations and constants shared by the server and the browser: formatting, chart scales, impermanent loss, the LP plan, yield fitting, pairs, coins and lending assets on offer. |

Cache times are in `next.config.ts`.

## Sections

| Page | Shows |
|---|---|
| `/` Overview | Market cap, Fear & Greed and stablecoin supply, with a card into every section. |
| `/lp?pair=&deposit=&range=` LP planner | Orca, Raydium and Meteora pools for a pair, each with its onchain fee, past fees earned, impermanent loss and net result for a deposit. |
| `/funding?coin=` Funding & basis | Perp funding per venue on one 8-hour period and per year, basis against index, open interest, perps against spot. |
| `/lending?asset=` Lend & borrow | Supply APY, borrow APY, utilization, max LTV and size of every market for one token, the best place to lend and to borrow, Kamino's curated vaults for that token (current, reward, 30- and 90-day APY, curator fees, size, holders, withdrawal queue), and each platform's TVL. |
| `/staking` Liquid staking | The 90-day yield, price in SOL and size of the largest liquid staking tokens, and yield-bearing dollars with their Solana liquidity. |
| `/pools?group=` Pool yields | The busiest Orca, Raydium and Meteora pools ranked by fee APR, for all pools, SOL pairs or stablecoin pairs, and each DEX's TVL. |
| `/fixed-yield` Fixed yield | Exponent's open PT markets with fixed APY, the underlying's APY and the premium between them, what the underlying earned over 90 days and its 24-hour price change from CoinGecko, maturity, PT price and liquidity. |
| `/jlp` Jupiter JLP | Jupiter's JLP fee APY and APR, pool value against its cap, exit liquidity and holders from CoinGecko, each basket asset's weight against target, utilization, shorts open and short traders' P&L, and JLP's 90-day price. |
| `/hylo` Hylo | A pause banner from Hylo's onchain flag, hyUSD price and supply, overall backing, the Earn Pool share value, each collateral pool's ratio and distance to selling and to under-backing, each xASSET's leverage and market price against its backing, Hylo's LST rates against the stake pools', and hyUSD's 30-day price. |
| `/stablecoins` | Supply, prices, chains and issuer powers on Solana for the 30 largest stablecoins. |
| `/stablecoins/{id}` | 30-day price, price range across venues, sell depth, issuer powers per chain. |
| `/mood` Market mood | Market cap, Fear & Greed history, trending coins, Solana gainers and losers, sectors, Solana news. |
| `/wallet?section=` | The address form; `section=loans` leads to Loans instead of Holdings. |
| `/wallet/{address}` Holdings | Wallet value, token risks, holdings chart and table, exit value per token. |
| `/wallet/{address}/loans` Loans | Kamino and Jupiter Lend loans with health, collateral, debt and the repayment to reach health 1.5. |

The sidebar remembers the last wallet opened (browser storage key `bagcheck:wallet`), so Holdings and Loans open it from any section.

### Step-by-step loading

Each section only loads its own data. Its step bar lists the data loads in order, names the request running now, and ticks each step when that data reaches the page. Every panel streams on its own, so a slow or failing source blanks only its panel.

```mermaid
flowchart LR
  P[Page] --> SP[StageProvider: steps]
  P --> SB[StageBar]
  P --> S1["Suspense > StagePanel step 1"]
  P --> S2["Suspense > StagePanel step 2"]
  S1 -- data arrives --> D1[StageDone marks step 1]
  S2 -- data arrives --> D2[StageDone marks step 2]
  D1 --> SB
  D2 --> SB
```

Pages call the server modules directly instead of the API routes. The wallet pages apply the same request limit as the API, so both share one count per client.

The look follows CoinGecko's palette: brand green `#4BCC00`, dark green `#239200`, slate neutrals. Colors, radii and dark-mode values are CSS variables in `src/app/globals.css`. Icons come from Hugeicons (free set), the font is Plus Jakarta Sans.

## Routes

| Route | Returns |
|---|---|
| `GET /api/wallets/{address}` | Holdings with exit value, total value and loans. Each source has its own status, so one failure does not hide the rest. |
| `GET /api/stablecoins` | The 30 largest stablecoins with price, chains and issuer powers on Solana. |
| `GET /api/stablecoins/{id}` | One stablecoin with its price range across venues, 30-day history and issuer powers per chain. |

```mermaid
flowchart LR
  B[Browser] --> P[Pages]
  B --> R[API routes]
  P --> LP[lp]
  P --> F[funding]
  P --> LE[lending]
  P --> ST[staking]
  LE --> CG
  LE --> LA[Kamino, Jupiter Lend, Save, Project 0 APIs]
  ST --> CG
  P --> M[market mood]
  P --> H[holdings]
  P --> L[loans]
  P --> S[stablecoins]
  R --> H
  R --> L
  R --> S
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

### Issuer powers on other chains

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
- In `/api/stablecoins/{id}`, `powers` is the string `"unreadable-chain"` for chains without an endpoint (TON, Aptos, Stellar, zkSync Era, …) and `"no-contract"` when the address holds no contract.

## How CoinGecko API is used

| Data | Endpoint |
|---|---|
| Wallet balances | `/onchain/wallets/{address}/balances` |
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
| Lending and DEX platform TVL, market cap ÷ TVL | `/coins/{id}` (`market_data.total_value_locked`, `mcap_to_tvl_ratio`) |
| Prices that turn lending amounts into dollars | `/simple/price` |
| Liquid staking tokens, yield-bearing dollars | `/coins/markets?category=liquid-staked-sol`, `/coins/markets?category=yield-bearing-stablecoins` |
| Liquid staking yield | `/onchain/networks/solana/tokens/{mint}/pools`, then `/onchain/networks/solana/pools/{pool}/ohlcv/day?currency=token` over 90 days |
| Yield-bearing dollar yield and Solana liquidity | `/coins/{id}/market_chart?interval=daily`, `/onchain/networks/solana/tokens/multi/{mints}` |
| Pools ranked by fee APR | `/onchain/pools/megafilter?checks=on_coingecko&include=base_token,quote_token`, then 7 daily candles per pool |

Lending rates come from the platforms, since CoinGecko has none: Kamino `api.kamino.finance` (`/v2/kamino-market`, `/reserves/batch/stats?market=`), Jupiter Lend `api.jup.ag/lend/v1` (`/earn/tokens`, `/borrow/vaults`), Save `api.save.finance/v1` (`/markets/configs`, `/reserves?ids=`) and Project 0 `ai.0.xyz/v1/banks?venue=P0`. Kamino's curated vaults come from `/kvaults/vaults?type=live` and `/kvaults/vaults/metrics?pubkeys=`. None needs a key.

Every card and panel has an info button that explains what it shows and how its numbers are worked out. The sidebar carries the "Data powered by CoinGecko" credit with CoinGecko's official symbol, linked as CoinGecko's attribution guide asks; `public/brand/coingecko-symbol.svg` comes unchanged from CoinGecko's Brand Kit. Token mints, contract addresses, pool addresses and loan accounts can be copied with a copy icon.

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
- Collateral is priced with CoinGecko, not Pyth, so ratios read a little higher than Hylo's own, which uses Pyth's price minus its confidence band. The page says these are Bagcheck's estimates.
- The page shows no Earn Pool APY or borrow rate: Hylo's own figures assume 182 epochs a year while Solana now runs about 340, and harvesting stops while the protocol is paused.
- hyUSD's 0.1%/0.3% fees in the Hylo account are a legacy V1 field the program no longer reads, so they are not shown.

## How Solana is used

- Holdings and loans are read for a Solana wallet.
- Freeze, mint, pause and permanent delegate authorities are read from each token's mint account.
- LP fee rates and protocol cuts are read from each pool account (Orca Whirlpool and legacy, Raydium CLMM, CPMM and AMM v4, Meteora DLMM, DAMM v1 and v2), with Raydium's fee config read from a second account.

## Points that cause confusion

- **Health factor uses the lending protocol's own prices**, because those decide liquidation. Jupiter Lend has no price feed for most borrowed dollar tokens and counts them as exactly $1, so a depeg does not change its health factor. Kamino uses market prices. `debtHasPriceFeed` carries this.
- **Kamino's `ltv` includes borrow factors.** It can be higher than borrows divided by deposits.
- **CoinGecko returns very old prices without an error.** `getFreshPrices` leaves out anything older than 15 minutes.
- **CoinGecko ignores unknown query parameters**, so a misspelled filter returns unfiltered results. `/coins/markets` cannot sort by price change, so Solana movers come from megafilter.
- **The onchain price of a token comes from its largest pool**, and fake pools report enormous sizes. A fresh coin price always wins, and LP pools are matched on mints, never on names.
- **Unlisted tokens can copy a known symbol and its price.** They are marked as lookalikes and left out of the wallet total.
- **Not every stablecoin targets $1.** EURC follows the euro and REUSD grows in value, and CoinGecko's stablecoin list has no peg field, so the pages show prices but never call a coin depegged from $1.
- **"unknown" is not "no".** Ethereum-style contracts name freeze functions differently, so a missing function proves nothing.
- **CoinGecko's perp `basis` has the reverse sign.** It is (index − last) / last. The premium is −b / (1 + b/100), and the perp price is index / (1 + b/100); `price` is rounded to cents in USD and is not used.
- **Funding intervals are set per symbol, not per venue.** On Binance SOL pays every 8 hours and JUP every 4. Rates are compared only where the interval is read from the venue (Binance, Bybit, OKX, Gate, Bitget, WhiteBIT) or fixed (Hyperliquid and dYdX, 1 hour); the page counts the markets it leaves out.
- **Some venues' open interest comes out at about half their own figure** in CoinGecko (Bybit, Bitget, MEXC, Hyperliquid). It is shown as reported, with a note.
- **LP results are estimates.** A concentrated position is credited the pool-average fee yield only on days that close inside its range, which understates a tight range while it is in range. Meteora DLMM fees use the base fee; the variable fee comes on top. DAMM v2 pools with a fee scheduler are skipped.
- **Lending platforms report rates in different units.** Kamino gives APY as a fraction, Jupiter Lend APR in basis points, Save APR in percent (its supply rate equals borrow × utilization × 0.8 without compounding) and Project 0 APY in percent. `aprToApy` turns every APR into APY with continuous compounding, because interest accrues every slot.
- **Supply APY leaves out a staking token's own yield.** Kamino's `underlying` and Project 0's `native_apy_pct` are the token's staking yield, which is the same on every platform, so they are not added.
- **Jupiter Lend's borrow rate depends on the collateral.** Each collateral and debt pair is a vault with its own rate and LTV; the table shows the lowest rate and the highest LTV. Vault debt comes from a liquidity layer that also holds vault collateral, so Jupiter's borrowed amount is shown as unknown.
- **A curated vault's deposits already sit in Kamino's markets**, so vault sizes are never added to market sizes. Kamino's `apy` leaves out farm rewards, which are shown beside it.
- **Project 0 gives a collateral weight, not an LTV.** It works the same way for borrowing stablecoins; volatile debts carry an extra liability weight.
- **Kamino markets run by outside curators are left out**, and so are Save's small permissionless markets. A failing platform is named as unavailable rather than dropped, so the best rate is never quietly wrong.
- **Liquid staking yield is measured, not quoted.** A straight line is fitted through the logarithm of 90 daily closes of the token priced in SOL, from whichever of its three busiest SOL pools has the steadiest price and traded on at least 60 days. This is the yield earned over the period: JitoSOL came out at 4.67% against 4.84% from Jito's own exchange rate. CoinGecko's aggregated `market_chart` price is noisier (4.41%), so it is used only for yield-bearing dollars, which trade against dollars rather than SOL.
- **A fitted yield carries its standard error.** The ± figure is how far price noise alone could move the yield; above 0.25 percentage points the page says "Too noisy" instead. Liquid staking tokens worth under $5M are left out.
- **Some yield-bearing dollars are not in CoinGecko's category.** Solstice eUSX, Huma PST-USDC and Jupiter Lend's jlUSDC are added by coin id in `src/server/staking/yieldDollars.ts`.
- **Rebasing tokens show "Price not rising".** Tokens such as USD+ pay their yield as extra tokens, which a price cannot show.
- **Exponent's figures need filtering.** APYs are fractions; `liquidity` is in the quote token's smallest unit. Some underlying APYs are nonsense (hyloSOL showed 487,598,906%) and tokens it does not track show 0, so both read as unknown. CoinGecko does not price PT tokens, so their prices come from Exponent.
- **JLP's yield is Jupiter's figure, never fitted from its price.** JLP's price follows its basket, so a price fit gives the market's move (−71% in one test), not the fees. Jupiter's dollar amounts are integers in millionths.
- **Pool fee APR covers the whole pool.** It uses 7-day average volume, because one busy day can inflate a 24-hour figure several times over. Pools trading more than 10 times their reserve a day are left out as likely wash trading. Megafilter's `on_coingecko` check covers only the base token, so the quote token's CoinGecko id is checked too, and megafilter has no APR sort, so only the 30 busiest pools are ranked.
- **Panels must not swallow cancelled renders.** `rethrowUnlessDataFailure` lets Next.js errors and aborted cache fills through, so an aborted prerender is never saved as "unavailable".
- **The request limit is counted per server instance.**
