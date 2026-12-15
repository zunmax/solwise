import "server-only";

import { cacheLife } from "next/cache";
import { getSolanaMints } from "@/server/coingecko/listings";
import { SOL_MINT } from "@/server/config";
import { getOnchainTokens } from "@/server/coingecko/onchainTokens";
import { getMultipleAccounts, type RawAccount } from "@/server/solanaRpc";
import { solPerTokenOf } from "@/server/staking/stakePools";
import { getCoreAddresses, getExoAddresses, getLstHeaderAddress, OFFSETS, reader, tokenAccountOf } from "./accounts";

/** LSTs Hylo's SOL pool holds, by CoinGecko coin id. */
const SOL_POOL_LST_COIN_IDS = ["jito-staked-sol", "hylo-staked-sol"];

/** One collateral pool. Its hyUSD is backed by the collateral; the xASSET holds whatever is left and so carries the
pool's leverage. Dollar values use CoinGecko's onchain prices, so they are Solwise's estimate: Hylo itself uses the
Pyth oracle price minus its confidence band. */
export type HyloPool = {
  collateralSymbol: string;
  collateralMint: string;
  xSymbol: string;
  xMint: string;
  collateralAmount: number;
  collateralPriceUsd: number | null;
  /** hyUSD issued against this pool. */
  hyUsd: number;
  xSupply: number;
  xPriceUsd: number | null;
  /** The pool's own pause, on top of the protocol-wide one. */
  paused: boolean;
  /** hyUSD the Earn Pool has absorbed for this pool's losses, still on the ledger. */
  drawdown: number;
};

/** Earn Pool shares (eHYUSD, shown as sHYUSD onchain) are claims on the hyUSD in the pool, which absorbs pool losses first. */
type EarnPool = { shareMint: string; hyUsd: number };

/** An LST in the SOL pool, valued three ways: Hylo's stored rate, the stake pool's own rate, and its market price. */
export type LstRate = { symbol: string; mint: string; hyloRate: number; stakePoolRate: number | null; marketRate: number | null };

export type HyloState = {
  protocolPaused: boolean;
  hyUsdMint: string;
  hyUsdPriceUsd: number | null;
  pools: HyloPool[];
  earnPool: EarnPool;
  lsts: LstRate[];
};

const mintSupply = (account: RawAccount) => {
  const data = reader(account);
  return data.u64(OFFSETS.mint.supply) / 10 ** data.u8(OFFSETS.mint.decimals);
};

function required(accounts: (RawAccount | null)[], names: string[]): RawAccount[] {
  return accounts.map((account, index) => {
    if (!account) throw new Error(`Hylo account missing: ${names[index]}`);
    return account;
  });
}

/** Reads Hylo's state from Solana in three rounds, each needing addresses found in the one before, then prices it. */
export async function getHyloState(): Promise<HyloState> {
  "use cache";
  cacheLife("prices");

  const core = await getCoreAddresses();
  const lstMintsById = await getSolanaMints(SOL_POOL_LST_COIN_IDS);
  const lstMints = SOL_POOL_LST_COIN_IDS.flatMap((id) => (lstMintsById[id] ? [lstMintsById[id]] : []));

  const coreNames = ["hylo", "hyUsdMint", "xSolMint", "exoRegistry"] as const;
  const [hylo, hyUsdMint, xSolMint, exoRegistry] = required(
    await getMultipleAccounts<RawAccount>(coreNames.map((name) => core[name]), "base64"),
    [...coreNames],
  );

  const registry = reader(exoRegistry);
  const exoMints = Array.from({ length: registry.u8(OFFSETS.exoRegistry.count) }, (_, index) => {
    const offset = OFFSETS.exoRegistry.entries + index * OFFSETS.exoRegistry.entrySize;
    return { collateral: registry.pubkey(offset), x: registry.pubkey(offset + 32) };
  });
  const exoAddresses = await Promise.all(exoMints.map((entry) => getExoAddresses(entry.collateral)));
  const lstHeaders = await Promise.all(lstMints.map(getLstHeaderAddress));

  const secondRound = [
    ...exoAddresses.map((entry) => entry.pair),
    ...exoMints.map((entry) => entry.collateral),
    ...exoMints.map((entry) => entry.x),
    ...lstHeaders,
  ];
  const second = required(await getMultipleAccounts<RawAccount>(secondRound, "base64"), secondRound);
  const count = exoMints.length;
  const pairs = second.slice(0, count);
  const collateralMints = second.slice(count, 2 * count);
  const xMints = second.slice(2 * count, 3 * count);
  const headers = second.slice(3 * count);

  const vaults = await Promise.all(
    exoMints.map((entry, index) => tokenAccountOf(exoAddresses[index].vaultAuthority, entry.collateral, collateralMints[index].owner)),
  );
  const earnHyUsdAccount = await tokenAccountOf(core.poolAuthority, core.hyUsdMint, hyUsdMint.owner);
  const stakePools = headers.map((header) => reader(header).pubkey(OFFSETS.lstHeader.stakePool));
  const thirdRound = [...vaults, ...stakePools, earnHyUsdAccount];
  const third = await getMultipleAccounts<RawAccount>(thirdRound, "base64");

  const tokens = await getOnchainTokens([
    SOL_MINT,
    core.hyUsdMint,
    core.xSolMint,
    ...lstMints,
    ...exoMints.flatMap((entry) => [entry.collateral, entry.x]),
  ]);
  const priceOf = (mint: string) => tokens[mint]?.priceUsd ?? null;
  const symbolOf = (mint: string, fallback: string) => tokens[mint]?.symbol ?? fallback;

  const state = reader(hylo);
  const solPool: HyloPool = {
    collateralSymbol: "SOL",
    collateralMint: SOL_MINT,
    xSymbol: symbolOf(core.xSolMint, "xSOL"),
    xMint: core.xSolMint,
    collateralAmount: state.fixed(OFFSETS.hylo.totalSol),
    collateralPriceUsd: priceOf(SOL_MINT),
    hyUsd: state.fixed(OFFSETS.hylo.virtualStablecoin),
    xSupply: mintSupply(xSolMint),
    xPriceUsd: priceOf(core.xSolMint),
    /** The SOL pool takes liquid staking tokens, so Hylo's `lst_pair_paused` flag is its pause. */
    paused: state.bool(OFFSETS.hylo.lstPairPaused),
    drawdown: state.fixed(OFFSETS.hylo.drawdown),
  };
  const exoPools = exoMints.map((entry, index): HyloPool => {
    const pair = reader(pairs[index]);
    const vault = third[index];
    const decimals = reader(collateralMints[index]).u8(OFFSETS.mint.decimals);
    return {
      collateralSymbol: symbolOf(entry.collateral, "Collateral"),
      collateralMint: entry.collateral,
      xSymbol: symbolOf(entry.x, "xASSET"),
      xMint: entry.x,
      collateralAmount: vault ? reader(vault).u64(OFFSETS.tokenAccount.amount) / 10 ** decimals : 0,
      collateralPriceUsd: priceOf(entry.collateral),
      hyUsd: pair.fixed(OFFSETS.exoPair.virtualStablecoin),
      xSupply: mintSupply(xMints[index]),
      xPriceUsd: priceOf(entry.x),
      paused: pair.bool(OFFSETS.exoPair.paused),
      drawdown: pair.fixed(OFFSETS.exoPair.drawdown),
    };
  });

  const earnHyUsd = third[third.length - 1];
  const pooledHyUsd = earnHyUsd ? reader(earnHyUsd).u64(OFFSETS.tokenAccount.amount) / 10 ** reader(hyUsdMint).u8(OFFSETS.mint.decimals) : 0;
  const solPrice = priceOf(SOL_MINT);

  return {
    protocolPaused: state.bool(OFFSETS.hylo.protocolPaused),
    hyUsdMint: core.hyUsdMint,
    hyUsdPriceUsd: priceOf(core.hyUsdMint),
    pools: [solPool, ...exoPools],
    earnPool: { shareMint: core.earnShareMint, hyUsd: pooledHyUsd },
    lsts: lstMints.map((mint, index) => {
      const stakePool = third[vaults.length + index];
      const lstPrice = priceOf(mint);
      return {
        symbol: symbolOf(mint, "LST"),
        mint,
        hyloRate: reader(headers[index]).fixed(OFFSETS.lstHeader.priceSol),
        stakePoolRate: stakePool ? solPerTokenOf(stakePool) : null,
        marketRate: lstPrice !== null && solPrice ? lstPrice / solPrice : null,
      };
    }),
  };
}
