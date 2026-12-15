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
import { TokenLogo } from "@/components/dashboard/TokenLogo";
import { Term } from "@/components/learn/Term";
import { RANKED_BARS_HEIGHT, STAT_CARD_HEIGHT, tableHeight } from "@/components/loading/blockHeights";
import { LoadBlock } from "@/components/loading/LoadBlock";
import { StageMarker } from "@/components/loading/StagePanel";
import { StageTrace } from "@/components/loading/StageTrace";
import { StageProvider, type Stage } from "@/components/loading/Stages";
import { PageHeader } from "@/components/shell/PageHeader";
import { formatPercent, formatPrice, formatUsd } from "@/lib/format";
import { getStablecoins, STABLECOIN_COUNT, type Stablecoin } from "@/server/coingecko/listings";
import { getFreshPrices } from "@/server/coingecko/prices";
import { orNull } from "@/server/dataFailure";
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
    about: `The total value of the ${STABLECOIN_COUNT} largest stablecoins on every chain, how much of it is on Solana, and the biggest coin's share.`,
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
    about: `The ${STABLECOIN_COUNT} largest stablecoins with their price, 24-hour change, how much is on Solana and how many chains each is on.`,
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
                    <TokenLogo src={coin.imageUrl} symbol={coin.symbol} size={32} letters={1} className={table.logo} markClassName={table.avatar} />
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
                info={INFO.supply}
                value={list.length ? formatUsd(total) : undefined}
                unit="all chains"
                empty="No stablecoins listed"
                sentence={
                  !list.length
                    ? "CoinGecko lists no stablecoins right now."
                    : `The ${list.length} largest stablecoins. ${solanaTotal === null ? "The Solana share could not be read." : `${formatUsd(solanaTotal)} of it is on Solana.`} ${
                        list[0].symbol
                      } makes up ${formatPercent(total ? ((list[0].marketCapUsd ?? 0) / total) * 100 : 0)}.`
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
                info={INFO.freeze}
                value={total ? `${countPowers(byCoin, "canFreeze", "yes")} of ${total}` : undefined}
                unit="can freeze"
                tag={unknown ? { label: `${unknown} unknown`, tone: "neutral" } : undefined}
                empty="None on Solana"
                sentence={
                  total
                    ? `Issuers that can freeze the tokens in your wallet, among the ${total} large stablecoins on Solana.`
                    : "None of the largest stablecoins has a Solana mint."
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
                empty="None on Solana"
                sentence={
                  total
                    ? `Issuers that can take tokens out of any wallet, among the ${total} on Solana. A pause would stop every transfer.`
                    : "None of the largest stablecoins has a Solana mint."
                }
              />
            );
          }}
        </LoadBlock>
      </div>
      <Panel icon="CurrencyDollarBulk" title="Largest stablecoins" info={INFO.table}>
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
      <Panel icon="LayoutGridBulk" title="Issuer powers on Solana" info={INFO.powers}>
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
