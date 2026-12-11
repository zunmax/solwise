# Bagcheck

Bagcheck reads a Solana wallet and shows what could put its money at risk: stablecoins losing their peg or being frozen, loans close to liquidation, and tokens that cannot be sold for their stated value.

## Setup

1. Install Node 22 or newer and pnpm 10.
2. Run `pnpm install`.
3. Create `.env` in this folder:

   | Variable | Purpose |
   |---|---|
   | `COINGECKO_API_KEY` | CoinGecko Pro key, Analyst plan or higher. Wallet balances need it. Server only. |
   | `SOLANA_RPC_URL` | Solana RPC endpoint, for example `https://api.mainnet-beta.solana.com`. |

4. Run `pnpm dev` and open http://localhost:3000.

`pnpm lint` and `pnpm exec tsc --noEmit` check the code.

## Structure

| Path | Holds |
|---|---|
| `src/app/api` | JSON routes. They validate input and shape the response, nothing else. |
| `src/server/coingecko` | CoinGecko client, prices, exchange depth, coin lists. |
| `src/server/loans` | Kamino and Jupiter Lend loans in one shared shape. |
| `src/server/tokenPowers` | Who can freeze, take back, pause or mint a token, read from the chain. |
| `src/server/holdings.ts`, `src/server/stablecoins.ts` | Combine the sources above. |
| `src/lib` | Calculations shared by the server and the browser. |

Cache times are in `next.config.ts`.

## Routes

| Route | Returns |
|---|---|
| `GET /api/wallets/{address}` | Holdings, total value and loans. Each source has its own status, so one failure does not hide the rest. |
| `GET /api/stablecoins` | The 30 largest stablecoins with price, chains and issuer powers on Solana. |
| `GET /api/stablecoins/{id}` | One stablecoin with its price range across venues, 30-day history and issuer powers per chain. |

```mermaid
flowchart LR
  B[Browser] --> R[API routes]
  R --> H[holdings]
  R --> L[loans]
  R --> S[stablecoins]
  H --> CG[CoinGecko]
  S --> CG
  L --> K[Kamino API]
  L --> J[Jupiter Lend API]
  H --> T[tokenPowers]
  S --> T
  T --> SOL[Solana RPC]
  T --> EVM[EVM RPCs]
```

## How CoinGecko API is used

| Data | Endpoint |
|---|---|
| Wallet balances | `/onchain/wallets/{address}/balances` |
| Prices | `/simple/price` |
| Price range and sell depth across venues | `/coins/{id}/tickers?depth=true` |
| 30-day stablecoin history | `/coins/{id}/market_chart` |
| Stablecoin list, well-known symbols | `/coins/markets` |
| Contract address on every chain | `/coins/list?include_platform=true` |

## How Solana is used

Holdings and loans are read for a Solana wallet. Freeze, mint, pause and permanent delegate authorities are read from each token's mint account.

## Points that cause confusion

- **Health factor uses the lending protocol's own prices**, because those decide liquidation. Jupiter Lend has no price feed for most borrowed dollar tokens and counts them as exactly $1, so a depeg does not change its health factor. Kamino uses market prices. `debtHasPriceFeed` carries this.
- **Kamino's `ltv` includes borrow factors.** It can be higher than borrows divided by deposits.
- **CoinGecko returns very old prices without an error.** `getFreshPrices` leaves out anything older than 15 minutes.
- **CoinGecko ignores unknown query parameters**, so a misspelled filter returns unfiltered results.
- **The onchain price of a token comes from its largest pool**, and fake pools report enormous sizes. A fresh coin price always wins.
- **Unlisted tokens can copy a known symbol and its price.** They are marked as lookalikes and left out of the wallet total.
- **"unknown" is not "no".** Ethereum-style contracts name freeze functions differently, so a missing function proves nothing.
- **The request limit is counted per server instance.**
