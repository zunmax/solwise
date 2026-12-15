import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  poweredByHeader: false,
  /** Development only: keeps the Next.js badge off the sidebar's data credit in the bottom-left corner. */
  devIndicators: { position: "bottom-right" },
  /** CoinGecko logo URLs end in a version query string, so `search` is left open. Both hosts serve logos directly, and a
  redirect would skip the host check, so none is followed. */
  images: {
    maximumRedirects: 0,
    remotePatterns: [
      { protocol: "https", hostname: "coin-images.coingecko.com", port: "", pathname: "/coins/images/**" },
      { protocol: "https", hostname: "assets.geckoterminal.com", port: "", pathname: "/**" },
    ],
  },
  /** Times are in seconds. After `expire`, a request waits for fresh values instead of getting old ones. */
  cacheLife: {
    prices: { stale: 15, revalidate: 20, expire: 60 },
    loans: { stale: 15, revalidate: 20, expire: 60 },
    wallet: { stale: 30, revalidate: 60, expire: 300 },
    depth: { stale: 60, revalidate: 120, expire: 600 },
    market: { stale: 60, revalidate: 300, expire: 900 },
    history: { stale: 300, revalidate: 900, expire: 3600 },
    /** Daily price points and finished daily candles, which CoinGecko adds once a day. */
    daily: { stale: 3600, revalidate: 21_600, expire: 86_400 },
    listings: { stale: 3600, revalidate: 21_600, expire: 86_400 },
  },
};

export default nextConfig;
