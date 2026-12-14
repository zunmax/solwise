import Image from "next/image";
import Link from "next/link";
import type { Metadata } from "next";
import { Suspense } from "react";
import { RankedBars } from "@/components/charts/RankedBars";
import { CopyAddress } from "@/components/dashboard/CopyAddress";
import { EmptyState } from "@/components/dashboard/EmptyState";
import table from "@/components/dashboard/DataTable.module.css";
import { Change } from "@/components/dashboard/Change";
import type { Info } from "@/components/dashboard/InfoButton";
import { PowersMatrix } from "@/components/dashboard/IssuerPowers";
import grid from "@/components/dashboard/PageGrid.module.css";
import { Panel } from "@/components/dashboard/Panel";
import { StatCard } from "@/components/dashboard/StatCard";
import { PageTour, type TourStep } from "@/components/learn/PageTour";
import { Term } from "@/components/learn/Term";
import { RANKED_BARS_HEIGHT, STAT_CARD_HEIGHT, tableHeight } from "@/components/loading/blockHeights";
import { LoadBlock } from "@/components/loading/LoadBlock";
import { StageMarker } from "@/components/loading/StagePanel";
import { StageTrace } from "@/components/loading/StageTrace";
import { StageProvider, type Stage } from "@/components/loading/Stages";
import { PageHeader } from "@/components/shell/PageHeader";
import { formatPercent, formatPrice, formatUsd } from "@/lib/format";
import { getStablecoins, type Stablecoin } from "@/server/coingecko/listings";
import { getFreshPrices } from "@/server/coingecko/prices";
import { orNull } from "@/server/apiResponse";
import { countPowers, getSolanaPowersByCoin, getSolanaSupplyByCoin } from "@/server/stablecoins";

export const metadata: Metadata = { title: "Stablecoins" };

const STAGES: Stage[] = [
  { id: "list", label: "Stablecoins", source: "CoinGecko markets" },
  { id: "prices", label: "Prices", source: "CoinGecko prices" },
  { id: "solana", label: "Solana supply", source: "CoinGecko onchain tokens" },
  { id: "powers", label: "Issuer powers", source: "Solana mint accounts" },
];
const CHART_COINS = 15;

const POWERS_METHOD =
  "Read straight from each token's mint account on Solana. \"Unknown\" means the chain could not confirm either way, which is not the same as \"no\".";

const SOLANA_SUPPLY_METHOD = "The supply of each coin's Solana mint times its onchain price, so tokens on other chains are not counted.";

const INFO = {
  supply: {
    about: "The total value of the 30 largest stablecoins on every chain, how much of it is on Solana, and the biggest coin's share.",
    method: SOLANA_SUPPLY_METHOD,
  },
  freeze: {
    about: "How many of these stablecoins' issuers can freeze the tokens in your wallet on Solana, so you cannot move them.",
    method: POWERS_METHOD,
  },
  takeBack: {
    about: "How many issuers can take tokens out of any wallet (a permanent delegate) or pause all transfers on Solana.",
    method: POWERS_METHOD,
  },
  table: {
    about: "The 30 largest stablecoins with their price, 24-hour change, how much is on Solana and how many chains each is on.",
    method: "Prices older than 15 minutes are hidden. Not every stablecoin aims for $1: EURC follows the euro.",
  },
  onSolana: {
    about: "The stablecoins with the most value on Solana.",
    method: SOLANA_SUPPLY_METHOD,
  },
  powers: {
    about: "What each issuer can do to tokens held on Solana: freeze them, take them back, pause transfers, or mint more.",
    method: POWERS_METHOD,
  },
} satisfies Record<string, Info>;

const TOUR: TourStep[] = [
  { target: "stable-supply", title: "Dollars on the chain", text: "Stablecoins are tokens built to stay at one dollar. This is how much of them exists, and how much sits on Solana." },
  { target: "stable-freeze", title: "Who can freeze your tokens", text: "Most stablecoins are run by a company. This counts how many of those companies can freeze the tokens in your wallet." },
  { target: "stable-table", title: "The largest stablecoins", text: "Each coin's price, how much of it is on Solana, and its Solana address to copy. A dollar coin far from $1 has lost its peg." },
  { target: "stable-powers", title: "Every issuer's powers", text: "What each company can do to tokens you hold: freeze them, take them back, pause transfers or mint more. Read straight from Solana." },
];

type PriceTableProps = {
  stablecoins: Stablecoin[];
  prices: Awaited<ReturnType<typeof getFreshPrices>>;
  solanaSupply: Record<string, number | null>;
};

function PriceTable({ stablecoins, prices, solanaSupply }: PriceTableProps) {
  return (
    <div className={`${table.wrap} scroll-list`}>
      <table className={table.table}>
        <thead>
          <tr>
            <th scope="col">Stablecoin</th>
            <th scope="col">Price</th>
            <th scope="col">24h</th>
            <th scope="col">
              <Term id="marketCap">Market cap</Term>
            </th>
            <th scope="col">On Solana</th>
            <th scope="col">Chains</th>
            <th scope="col">Solana mint</th>
          </tr>
        </thead>
        <tbody>
          {stablecoins.map((coin) => {
            const price = prices[coin.id];
            return (
              <tr key={coin.id}>
                <td>
                  <div className={table.token}>
                    <Image className={table.logo} src={coin.imageUrl} alt="" width={32} height={32} />
                    <div>
                      <Link href={`/stablecoins/${coin.id}`} className={table.name}>
                        {coin.name}
                      </Link>
                      <span className={table.symbol}>{coin.symbol}</span>
                    </div>
                  </div>
                </td>
                <td>{price ? formatPrice(price.usd) : <span className={table.muted}>No fresh price</span>}</td>
                <td>
                  <Change value={price?.change24h ?? null} />
                </td>
                <td>{coin.marketCapUsd === null ? <span className={table.muted}>Unknown</span> : formatUsd(coin.marketCapUsd)}</td>
                <td>
                  {!coin.addressByChain.solana ? (
                    <span className={table.muted}>Not on Solana</span>
                  ) : solanaSupply[coin.id] == null ? (
                    <span className={table.muted}>Unknown</span>
                  ) : (
                    formatUsd(solanaSupply[coin.id]!)
                  )}
                </td>
                <td>{Object.keys(coin.addressByChain).length}</td>
                <td>
                  {coin.addressByChain.solana ? (
                    <CopyAddress address={coin.addressByChain.solana} label={`${coin.symbol} mint`} showAddress />
                  ) : (
                    <span className={table.muted}>Not on Solana</span>
                  )}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

export default function StablecoinsPage() {
  const stablecoins = getStablecoins();
  const prices = stablecoins.then((list) => getFreshPrices(list.map((coin) => coin.id)));
  const powers = stablecoins.then(getSolanaPowersByCoin);
  const solanaSupply = stablecoins.then(getSolanaSupplyByCoin);
  /** Solana supply is one column of the table and one figure of the supply card, so both still load when that read fails. */
  const supplyRead = orNull(solanaSupply);
  const listWithPowers = Promise.all([stablecoins, powers]);

  return (
    <StageProvider stages={STAGES}>
      <PageHeader title="Stablecoins">
        <StageTrace />
      </PageHeader>
      <PageTour id="stablecoins" steps={TOUR} />
      <Suspense fallback={null}>
        <StageMarker stage="list" load={stablecoins} />
      </Suspense>
      <div className={grid.stats}>
        <LoadBlock stage="solana" height={STAT_CARD_HEIGHT} load={Promise.all([stablecoins, supplyRead])}>
          {([list, onSolana]) => {
            const total = list.reduce((sum, coin) => sum + (coin.marketCapUsd ?? 0), 0);
            const solanaTotal = onSolana && Object.values(onSolana).reduce<number>((sum, value) => sum + (value ?? 0), 0);
            return (
              <StatCard
                icon="CurrencyDollarBulk"
                title="Stablecoin supply"
                tour="stable-supply"
                info={INFO.supply}
                value={list.length ? formatUsd(total) : undefined}
                unit="on all chains"
                tag={list.length && total ? { label: `${list[0].symbol} ${formatPercent(((list[0].marketCapUsd ?? 0) / total) * 100)}`, tone: "brand" } : undefined}
                empty="No stablecoins listed"
                sentence={
                  !list.length
                    ? "CoinGecko lists no stablecoins right now."
                    : solanaTotal === null
                      ? `The ${list.length} largest stablecoins. How much of it is on Solana could not be read.`
                      : `The ${list.length} largest stablecoins, of which ${formatUsd(solanaTotal)} is on Solana. ${list[0].symbol} is the biggest.`
                }
              />
            );
          }}
        </LoadBlock>
        <LoadBlock stage="powers" height={STAT_CARD_HEIGHT} load={powers}>
          {(byCoin) => {
            const total = Object.keys(byCoin).length;
            const unknown = countPowers(byCoin, "canFreeze", "unknown");
            return (
              <StatCard
                icon="LockBulk"
                title="Freeze power"
                term="freeze"
                tour="stable-freeze"
                info={INFO.freeze}
                value={total ? `${countPowers(byCoin, "canFreeze", "yes")} of ${total}` : undefined}
                unit="can freeze"
                tag={unknown ? { label: `${unknown} unknown`, tone: "neutral" } : undefined}
                empty="None read"
                sentence={
                  total
                    ? `Issuers that can freeze the tokens in your wallet, among the ${total} large stablecoins on Solana.`
                    : "No stablecoin's mint account could be read on Solana."
                }
              />
            );
          }}
        </LoadBlock>
        <LoadBlock stage="powers" height={STAT_CARD_HEIGHT} load={powers}>
          {(byCoin) => {
            const total = Object.keys(byCoin).length;
            const canPause = countPowers(byCoin, "canPause", "yes");
            return (
              <StatCard
                icon="ShieldBulk"
                title="Take-back power"
                term="takeBack"
                info={INFO.takeBack}
                value={total ? `${countPowers(byCoin, "canTakeBack", "yes")} of ${total}` : undefined}
                unit="can take back"
                tag={total ? { label: `${canPause} can pause`, tone: canPause ? "warn" : "neutral" } : undefined}
                empty="None read"
                sentence={
                  total
                    ? `Issuers that can take tokens out of any wallet, among the ${total} on Solana. A pause would stop every transfer.`
                    : "No stablecoin's mint account could be read on Solana."
                }
              />
            );
          }}
        </LoadBlock>
      </div>
      <Panel icon="CurrencyDollarBulk" title="Largest stablecoins" info={INFO.table} tour="stable-table">
        <LoadBlock stage="prices" height={tableHeight(8.5)} load={Promise.all([stablecoins, prices, supplyRead])}>
          {([list, priceById, onSolana]) =>
            list.length ? (
              <PriceTable stablecoins={list} prices={priceById} solanaSupply={onSolana ?? {}} />
            ) : (
              <EmptyState icon="CurrencyDollarBulk">No stablecoins listed right now</EmptyState>
            )
          }
        </LoadBlock>
      </Panel>
      <Panel icon="ListBulk" title="Largest on Solana" info={INFO.onSolana}>
        <LoadBlock stage="solana" height={RANKED_BARS_HEIGHT} load={Promise.all([stablecoins, solanaSupply])}>
          {([list, onSolana]) => {
            const charted = list
              .flatMap((coin) => (onSolana[coin.id] ? [{ ...coin, onSolana: onSolana[coin.id]! }] : []))
              .sort((a, b) => b.onSolana - a.onSolana)
              .slice(0, CHART_COINS);
            if (!charted.length) return <EmptyState icon="ListBulk">No stablecoin value read on Solana</EmptyState>;
            return (
              <RankedBars
                description={`Value on Solana of the ${charted.length} stablecoins with the most there`}
                labelHeading="Stablecoin"
                valueHeading="On Solana"
                rows={charted.map((coin) => ({
                  id: coin.id,
                  label: coin.symbol,
                  detail: coin.marketCapUsd === null ? coin.name : `${coin.name} · ${formatUsd(coin.marketCapUsd)} on all chains`,
                  value: coin.onSolana,
                  display: formatUsd(coin.onSolana),
                }))}
              />
            );
          }}
        </LoadBlock>
      </Panel>
      <Panel icon="LayoutGridBulk" title="Issuer powers on Solana" info={INFO.powers} tour="stable-powers">
        <LoadBlock stage="powers" height={tableHeight(8.5, 60)} load={listWithPowers}>
          {([list, byCoin]) => (
            <PowersMatrix
              firstColumn="Stablecoin"
              rows={list.flatMap((coin) =>
                byCoin[coin.id]
                  ? [{ key: coin.id, name: coin.symbol, detail: coin.name, address: coin.addressByChain.solana, powers: byCoin[coin.id] }]
                  : [],
              )}
            />
          )}
        </LoadBlock>
      </Panel>
    </StageProvider>
  );
}
