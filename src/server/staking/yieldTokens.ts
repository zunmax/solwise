/** A row of CoinGecko's `/coins/markets` for a category. */
export type CategoryCoin = {
  id: string;
  symbol: string;
  name: string;
  image: string;
  current_price: number | null;
  market_cap: number | null;
  total_volume: number | null;
  last_updated: string | null;
};

/** A token whose value grows by itself, such as a liquid staking token or a yield-bearing dollar. */
export type YieldToken = {
  id: string;
  symbol: string;
  name: string;
  imageUrl: string;
  mint: string;
  priceUsd: number | null;
  marketCapUsd: number | null;
  volume24hUsd: number | null;
};

/** CoinGecko keeps listing retired tokens with their last market data; anything not updated for a day is left out. */
const MAX_QUOTE_AGE_MS = 86_400_000;

export const isFreshQuote = (coin: CategoryCoin) =>
  coin.last_updated !== null && Date.now() - Date.parse(coin.last_updated) < MAX_QUOTE_AGE_MS;
