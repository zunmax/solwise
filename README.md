# Bagcheck

Bagcheck is a Solana trading and risk dashboard built on CoinGecko data. It plans LP positions, compares perp funding across venues, tracks stablecoin issuers and market mood, and reads a wallet for exit value, issuer powers and loan health.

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
| `src/server/coingecko` | CoinGecko client, prices, exchange depth, coin lists, market mood data. |
| `src/server/lp` | Pair pools from CoinGecko, fee rates read from pool accounts, daily candles. |
| `src/server/funding` | Perpetual tickers from CoinGecko and each venue's funding interval. |
| `src/server/loans` | Kamino and Jupiter Lend loans in one shared shape. |
| `src/server/tokenPowers` | Who can freeze, take back, pause or mint a token, read from the chain. |
| `src/server/holdings.ts`, `src/server/stablecoins.ts` | Combine the sources above. |
| `src/lib` | Calculations and constants shared by the server and the browser: formatting, chart scales, impermanent loss, the LP plan, pairs and coins on offer. |

Cache times are in `next.config.ts`.

## Sections

| Page | Shows |
|---|---|
| `/` Overview | Market cap, Fear & Greed and stablecoin supply, with a card into every section. |
| `/lp?pair=&deposit=&range=` LP planner | Orca, Raydium and Meteora pools for a pair, each with its onchain fee, past fees earned, impermanent loss and net result for a deposit. |
| `/funding?coin=` Funding & basis | Perp funding per venue on one 8-hour period and per year, basis against index, open interest, perps against spot. |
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

Every card and panel has an info button that explains what it shows and how its numbers are worked out. The sidebar carries the "Data powered by CoinGecko" credit with CoinGecko's official symbol, linked as CoinGecko's attribution guide asks; `public/brand/coingecko-symbol.svg` comes unchanged from CoinGecko's Brand Kit. Token mints, contract addresses, pool addresses and loan accounts can be copied with a copy icon.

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
- **Panels must not swallow cancelled renders.** `rethrowUnlessDataFailure` lets Next.js errors and aborted cache fills through, so an aborted prerender is never saved as "unavailable".
- **The request limit is counted per server instance.**
