<div align="center">

# Solwise

**A Solana DeFi dashboard powered by the CoinGecko API. Beginners learn DeFi in plain words, yield hunters compare every platform on one list, LPs compare pools before they deposit, and traders check funding and any token, with the risk shown next to every number.**

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="assets/banner-dark.svg">
  <img src="assets/banner-light.svg" width="100%" alt="Sol the owl and the Solwise name over lines that cycle from 'Find a yield. See its risk.' through pools, tokens, perps and loans, above 'Learn as you go.', on a band of flickering green and grey squares, with the caption 'Solana DeFi in plain words · Data from CoinGecko API'.">
</picture>

🌐 **Live app: [trysolwise.xyz](https://trysolwise.xyz)** · 🎬 **Demo video: [2:41 on YouTube](https://youtu.be/OWMqQJM5ZZA)**

Entry for CoinGecko × Superteam "Long Tail" · Trading & Financial Markets track

[What it does](#what-solwise-does) · [Run it locally](#run-it-locally) · [CoinGecko API](#how-coingecko-api-is-used) · [Solana](#how-solana-is-used) · [How it works](#how-it-works) · [Judging notes](JUDGING.md)

</div>

> [!NOTE]
> **Judges:** [JUDGING.md](JUDGING.md) maps every track requirement to where it is met, gives a five-minute walkthrough, and explains where each number comes from.

<img src="assets/divider.svg" width="100%" alt="">

<a name="what-solwise-does"></a>
<h2 align="center">🧭 What Solwise does 🧭</h2>

Solwise reads the CoinGecko API and Solana together and turns them into one dashboard for Solana DeFi. Every rate comes with what it is based on, a safety score, how much money can leave at once and the fees already taken, so the risk never hides behind a single number.

| Who | What they get |
| --- | --- |
| **Beginners** | A Learn hub of 28 lessons in 7 topics, each a comic strip with Sol the owl, a hands-on playground, a quiz and a practice problem. Learning mode underlines terms across the app and explains each on hover or tap. |
| **Yield hunters** | The **Yield finder** compares lending on Kamino, Jupiter Lend, Save and Project 0, Kamino curated vaults, liquid staking, yield-bearing dollars, DEX pools, Exponent fixed yield, JLP and Hylo on one list, ranked by yield with each one's safety and exit. **Weigh up** sets two side by side, and **Grow** replays what a liquid staking token or yield-bearing dollar paid over real stretches of its history. |
| **Liquidity providers** | The **LP planner** compares Orca, Raydium and Meteora pools for one pair: fees earned against impermanent loss for a deposit made 30, 90 or 180 days ago. |
| **Traders** | **Funding & basis** compares perp funding across centralised and Solana venues; **Token check** shows whether any Solana token CoinGecko tracks can be frozen, who holds it and its large trades; **Market mood** and **Stablecoins** cover the wider market. |
| **Wallet holders** | **Holdings** reads any wallet's value, token risks, idle money and profit and loss; **Loans** shows each Kamino and Jupiter Lend loan's health and how far its collateral can fall before liquidation. |

No account or wallet connection is needed: a wallet is read from a pasted address, and the CoinGecko key stays on the server. Safety scores and estimates are Solwise's own, computed from CoinGecko and Solana data.

| Yield finder | LP planner |
|---|---|
| <img src="assets/screenshots/yield-finder.jpg" alt="Yield finder: dollar options ranked by yield, with safety, exit, fees and size"> | <img src="assets/screenshots/lp-planner.jpg" alt="LP planner: SOL/USDC pools with fees earned against impermanent loss"> |
| **Funding & basis** | **Stablecoins** |
| <img src="assets/screenshots/funding.jpg" alt="Funding and basis: SOL funding by venue, normalised to 8 hours"> | <img src="assets/screenshots/stablecoins.jpg" alt="Stablecoins: supply on all chains and on Solana, with issuer powers"> |

<img src="assets/divider.svg" width="100%" alt="">

<a name="why-i-built-it"></a>
<h2 align="center">💡 Why I built it 💡</h2>

When I went looking for a yield on Solana, every app showed a rate and little else. While building Solwise I kept finding what a rate hides: a pool reporting a large balance while its USDC side held $2, fake tokens valued at billions sitting in USDC's busiest pools, a staking token trading 12.7% below what it redeems for. Solwise puts those checks next to every rate and explains them in plain words, so a beginner can follow and a pro can compare. The full list of what I found is in [JUDGING.md](JUDGING.md#-what-i-found-in-live-data).

<img src="assets/divider.svg" width="100%" alt="">

<a name="run-it-locally"></a>
<h2 align="center">🚀 Run it locally 🚀</h2>

You need Node.js 22.19 or newer, pnpm 10, a CoinGecko API key on the Analyst plan or higher, and a Solana mainnet RPC URL.

```bash
git clone https://github.com/zunmax/solwise.git
cd solwise
pnpm install
cp .env.example .env    # fill in the two values below
pnpm dev                # then open http://localhost:3000
```

| Variable | Purpose |
| --- | --- |
| `COINGECKO_API_KEY` | CoinGecko Pro key, Analyst plan or higher. Read on the server only and sent only to `pro-api.coingecko.com`. |
| `SOLANA_RPC_URL` | A Solana mainnet RPC endpoint, such as `https://api.mainnet-beta.solana.com`; a provider's endpoint answers faster. |

`pnpm typecheck` and `pnpm lint` check the code and report no errors when it is clean. For production, run `pnpm build` with both values set, then `pnpm start`. Allow server requests of at least 25 seconds: one page of a large wallet's balances can take CoinGecko about 12 seconds, and Solwise gives each page up to 25 seconds, retries included. Host the server outside the US: Binance and Bybit refuse US traffic, so their funding intervals would go unread. On Vercel, `vercel.json` runs it in Frankfurt.

<img src="assets/divider.svg" width="100%" alt="">

<a name="how-coingecko-api-is-used"></a>
<h2 align="center">🦎 How CoinGecko API is used 🦎</h2>

CoinGecko is the main source: 33 endpoints, 17 of them onchain, feed every data section.

- **Prices and markets:** `/simple/price`, `/coins/markets` (with categories for stablecoins, liquid staking and yield-bearing dollars), `/coins/{id}`, `/coins/{id}/market_chart`, `/coins/{id}/tickers`, `/coins/list`, `/coins/categories`, `/coins/megafilter`.
- **Onchain (GeckoTerminal):** tokens, pools, daily OHLCV, trades, top holders and holder history for Solana tokens; pool composition for exit liquidity; pool search, megafilter, trending and new pools.
- **Wallets:** balances, profit and loss, swaps and transfers for any Solana wallet.
- **Derivatives:** `/derivatives` and `/derivatives/underlyings` for funding, basis and open interest.
- **Market mood:** `/global`, `/global/fear_and_greed_chart`, `/search/trending`, `/news` and `/companies/public_treasury/solana`.
- **Events:** `/insights` for platform and token events on the Yield finder, option pages and Token check.

CoinGecko data is credited with its official symbol and "Powered by Coingecko API" in the sidebar on every app page (in the menu on phones) and in the landing page's footer. The endpoint behind every figure is listed in [JUDGING.md](JUDGING.md#-every-coingecko-endpoint).

<img src="assets/divider.svg" width="100%" alt="">

<a name="how-solana-is-used"></a>
<h2 align="center">⛓️ How Solana is used ⛓️</h2>

- **Token powers:** freeze, mint, pause and take-back authorities are read from each token's mint account, including Token-2022 extensions. They feed Token check, the stablecoin matrix, a wallet's token risks and the safety score.
- **Pool fees:** fee rates and protocol cuts are read from each Orca, Raydium and Meteora pool account, and set every pool's fee APR.
- **Staking and protocols:** stake pools give what each liquid staking token redeems for and its fees; Hylo's program accounts give its collateral ratios and pause; the Jupiter Perps pool account gives JLP's fees.
- **Wallets:** any Solana wallet is read by its address. Holdings checks each token it holds against its mint account, and Loans reads its Kamino and Jupiter Lend positions through those platforms' APIs.

<img src="assets/divider.svg" width="100%" alt="">

<a name="how-it-works"></a>
<h2 align="center">🗺️ How it works 🗺️</h2>

```mermaid
flowchart LR
  B[Browser] -- "pages" --> N["Next.js server"]
  N --> CG["CoinGecko API"]
  N --> RPC["Solana RPC"]
  N --> LA["Platform APIs<br/>Kamino, Jupiter Lend, Save,<br/>Project 0, Exponent, Jupiter Perps"]
  N --> EX["Exchange APIs<br/>funding intervals"]
  N --> EVM["EVM and Tron RPCs<br/>stablecoin issuer powers"]
```

Each page reads its sources on the server and caches them for as long as the data stays fresh. Every panel streams in on its own, so a slow or failing source blanks only its own panel and says so. Scores and estimates are worked out in `src/lib`. The code map and how each part works are in [JUDGING.md](JUDGING.md#-code-map).

<img src="assets/divider.svg" width="100%" alt="">

<a name="license"></a>
<h2 align="center">📜 License 📜</h2>

Released under the [MIT License](LICENSE). Notices for Loopo by Ingot UI, Tabler Icons, Fabric Kit and the fonts are in [THIRD_PARTY_LICENSES.md](THIRD_PARTY_LICENSES.md). CoinGecko's name and logo are its trademarks and do not mean CoinGecko endorses Solwise.

For research and education only, not investment, financial or legal advice.
