import "server-only";

import { cacheLife } from "next/cache";
import { coingecko } from "./client";

/** A Solana DEX pool as the trending and new-pool lists show it, priced by its base token. */
export type DexPool = {
  address: string;
  /** "BONK / SOL". */
  name: string;
  dex: string;
  baseSymbol: string;
  baseMint: string;
  /** A CoinGecko logo, or null when the token has none there. */
  imageUrl: string | null;
  priceUsd: number | null;
  change24h: number | null;
  volume24hUsd: number;
  reserveUsd: number | null;
  /** Hours since the pool opened, as of when the list was read; the list is cached for minutes, not hours. */
  ageHours: number;
};

const HOUR_MS = 3_600_000;

type PoolsResponse = {
  data: {
    attributes: {
      address: string;
      name: string;
      base_token_price_usd: string | null;
      price_change_percentage: { h24: string | null };
      volume_usd: { h24: string | null };
      reserve_in_usd: string | null;
      pool_created_at: string;
    };
    relationships: { base_token: { data: { id: string } }; quote_token: { data: { id: string } }; dex: { data: { id: string } } };
  }[];
  included?: { id: string; type: string; attributes: { address?: string; symbol?: string; name?: string; image_url?: string | null } }[];
};

const numberOrNull = (text: string | null | undefined) => (text == null || text === "" ? null : Number(text));

/** Only logos on CoinGecko's own image host are allowed by the app's image settings; others show a plain mark. */
const coinGeckoLogo = (url: string | null | undefined) => (url && url.startsWith("https://coin-images.coingecko.com/coins/images/") ? url : null);

function toPools({ data, included = [] }: PoolsResponse): DexPool[] {
  const byId = new Map(included.map((entry) => [entry.id, entry.attributes]));
  const now = Date.now();
  return data.map(({ attributes, relationships }) => {
    const base = byId.get(relationships.base_token.data.id);
    const quote = byId.get(relationships.quote_token.data.id);
    const dex = byId.get(relationships.dex.data.id);
    return {
      address: attributes.address,
      name: base?.symbol && quote?.symbol ? `${base.symbol} / ${quote.symbol}` : attributes.name,
      dex: dex?.name ?? relationships.dex.data.id,
      baseSymbol: base?.symbol ?? attributes.name.split(" / ")[0],
      baseMint: base?.address ?? relationships.base_token.data.id.replace(/^solana_/, ""),
      imageUrl: coinGeckoLogo(base?.image_url),
      priceUsd: numberOrNull(attributes.base_token_price_usd),
      change24h: numberOrNull(attributes.price_change_percentage.h24),
      volume24hUsd: numberOrNull(attributes.volume_usd.h24) ?? 0,
      reserveUsd: numberOrNull(attributes.reserve_in_usd),
      ageHours: (now - Date.parse(attributes.pool_created_at)) / HOUR_MS,
    };
  });
}

const INCLUDE = "base_token,quote_token,dex";

/** The 20 Solana pools trending on GeckoTerminal over the last 24 hours, by its mix of views, trades and volume. */
export async function getTrendingDexPools(): Promise<DexPool[]> {
  "use cache";
  cacheLife("market");
  return toPools(await coingecko<PoolsResponse>("/onchain/networks/solana/trending_pools", { include: INCLUDE, duration: "24h" }));
}

/** The 20 newest Solana pools, all created in the last 48 hours, newest first. */
export async function getNewDexPools(): Promise<DexPool[]> {
  "use cache";
  cacheLife("market");
  return toPools(await coingecko<PoolsResponse>("/onchain/networks/solana/new_pools", { include: INCLUDE }));
}
