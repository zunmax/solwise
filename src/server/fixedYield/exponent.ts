import "server-only";

import { cacheLife } from "next/cache";
import { fitAnnualYield, isReliable } from "@/lib/annualYield";
import { getDailyPrices } from "@/server/coingecko/history";
import { DAY_MS } from "@/lib/units";
import { getOnchainTokens } from "@/server/coingecko/onchainTokens";
import { getFreshPrices } from "@/server/coingecko/prices";
import { readJson } from "@/server/http";

const API_URL = "https://api.exponent.finance/markets";
/** A market this close to maturity has almost no fixed yield left to lock in. */
const MIN_DAYS_LEFT = 7;
const MIN_LIQUIDITY_USD = 50_000;
/** Exponent reports nonsense underlying APYs for some tokens (hyloSOL: 487,598,906%); above this the figure is dropped. */
const MAX_PLAUSIBLE_APY = 100;
/** Quote assets that are dollars: the underlying's dollar price shows its yield, and liquidity is sized at $1 a unit. */
export const DOLLAR_QUOTES = new Set(["USD", "USDC"]);
const REALIZED_WINDOW_DAYS = 90;
const MIN_REALIZED_DAYS = 60;

type Asset = { mint: string; ticker: string };
/** APYs are fractions. `liquidity` is in the quote asset's smallest unit, with `decimals` places. */
type Market = {
  vaultAddress: string;
  platformName: string;
  underlyingAsset: Asset;
  quoteAsset: Asset;
  ptMint: string;
  ptPriceInAsset: number;
  impliedApy: number;
  underlyingApy: number | null;
  liquidity: number;
  decimals: number;
  maturityDateUnixTs: number;
  marketStatus: string;
};

/**
 * A fixed-yield market: buying its principal token (PT) for less than one unit of the quote asset and holding it to
 * maturity, when it redeems for one, locks in `fixedApy`. Percent figures; `underlyingApy` is null when Exponent has
 * no plausible figure. */
export type FixedYieldMarket = {
  vault: string;
  platform: string;
  underlyingSymbol: string;
  underlyingMint: string;
  quoteSymbol: string;
  /** Not a real mint for a plain dollar quote, which Exponent writes as "USD111…". */
  quoteMint: string;
  ptMint: string;
  /** In the quote asset, the unit the PT and its yield token split: their two prices add up to 1. */
  ptPrice: number;
  fixedApy: number;
  underlyingApy: number | null;
  maturity: number;
  daysLeft: number;
  liquidityUsd: number;
};

/** Active markets with a week or more to run and enough liquidity to buy into, highest fixed APY first. */
export async function getFixedYieldMarkets(): Promise<FixedYieldMarket[]> {
  "use cache";
  cacheLife("market");

  const markets = await readJson<Market[]>("Exponent", API_URL);
  const live = markets.filter(
    (market) => market.marketStatus === "active" && (market.maturityDateUnixTs * 1000 - Date.now()) / DAY_MS >= MIN_DAYS_LEFT,
  );
  const quotes = await getOnchainTokens(live.filter((market) => !DOLLAR_QUOTES.has(market.quoteAsset.ticker)).map((market) => market.quoteAsset.mint));
  const quotePrice = (asset: Asset) => (DOLLAR_QUOTES.has(asset.ticker) ? 1 : (quotes[asset.mint]?.priceUsd ?? null));
  return live
    .flatMap((market) => {
      const price = quotePrice(market.quoteAsset);
      if (price === null) return [];
      const underlyingApy = market.underlyingApy === null ? null : market.underlyingApy * 100;
      return {
        vault: market.vaultAddress,
        platform: market.platformName,
        underlyingSymbol: market.underlyingAsset.ticker,
        underlyingMint: market.underlyingAsset.mint,
        quoteSymbol: market.quoteAsset.ticker,
        quoteMint: market.quoteAsset.mint,
        ptMint: market.ptMint,
        ptPrice: market.ptPriceInAsset,
        fixedApy: market.impliedApy * 100,
        /** Exponent reports 0 for tokens whose yield it does not track. */
        underlyingApy: underlyingApy && underlyingApy <= MAX_PLAUSIBLE_APY ? underlyingApy : null,
        maturity: market.maturityDateUnixTs * 1000,
        daysLeft: Math.floor((market.maturityDateUnixTs * 1000 - Date.now()) / DAY_MS),
        liquidityUsd: (market.liquidity / 10 ** market.decimals) * price,
      };
    })
    .filter((market) => market.liquidityUsd >= MIN_LIQUIDITY_USD)
    .sort((a, b) => b.fixedApy - a.fixedApy);
}

/** CoinGecko's view of a market's underlying token: its 24-hour price change, and for dollar-quoted tokens the yield it earned. */
export type UnderlyingCheck = { change24h: number | null; realizedApy: number | null };

export async function getUnderlyingChecks(markets: FixedYieldMarket[]): Promise<Record<string, UnderlyingCheck>> {
  const tokens = await getOnchainTokens(markets.map((market) => market.underlyingMint));
  const coinIdOf = (mint: string) => tokens[mint]?.coinId ?? null;
  const coinIds = [...new Set(markets.flatMap((market) => coinIdOf(market.underlyingMint) ?? []))];
  const realizedFor = [
    ...new Set(markets.filter((market) => DOLLAR_QUOTES.has(market.quoteSymbol)).flatMap((market) => coinIdOf(market.underlyingMint) ?? [])),
  ];
  const [prices, histories] = await Promise.all([
    getFreshPrices(coinIds),
    Promise.all(realizedFor.map((coinId) => getDailyPrices(coinId, REALIZED_WINDOW_DAYS))),
  ]);
  const realized = Object.fromEntries(
    realizedFor.map((coinId, index) => {
      const fitted = histories[index].length >= MIN_REALIZED_DAYS ? fitAnnualYield(histories[index]) : null;
      return [coinId, isReliable(fitted) ? fitted.apy : null];
    }),
  );
  return Object.fromEntries(
    markets.map((market) => {
      const coinId = coinIdOf(market.underlyingMint);
      return [
        market.vault,
        { change24h: coinId ? (prices[coinId]?.change24h ?? null) : null, realizedApy: coinId ? (realized[coinId] ?? null) : null },
      ];
    }),
  );
}
