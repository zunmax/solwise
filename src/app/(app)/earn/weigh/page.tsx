import type { Metadata } from "next";
import { Suspense } from "react";
import { EmptyState } from "@/components/dashboard/EmptyState";
import type { Info } from "@/components/dashboard/InfoButton";
import grid from "@/components/dashboard/PageGrid.module.css";
import { Panel } from "@/components/dashboard/Panel";
import { PlannerSentence } from "@/components/dashboard/PlannerSentence";
import { StatCard } from "@/components/dashboard/StatCard";
import { WeighRows } from "@/components/dashboard/WeighRows";
import { SentenceSkeleton, StatsSkeleton } from "@/components/loading/Skeletons";
import { StageMarker } from "@/components/loading/StagePanel";
import { StageTrace } from "@/components/loading/StageTrace";
import { StageProvider, type Stage } from "@/components/loading/Stages";
import { PageHeader } from "@/components/shell/PageHeader";
import { LinkSelect } from "@/components/ui/LinkSelect";
import { SearchSelect, type SearchOption, type SelectColumn } from "@/components/ui/SearchSelect";
import { formatPercent, formatUsd, listWords } from "@/lib/format";
import { pickById } from "@/lib/searchParams";
import { optionName, weighPoints } from "@/lib/weigh";
import { EXPOSURES, HOLDING_WORDS, rankingYield, SAFETY_METHOD } from "@/lib/yieldFinder";
import { getOpportunities, highestYield, safestOption, type ScoredOpportunity } from "@/server/earn/opportunities";

export const metadata: Metadata = { title: "Weigh up" };

const STAGES: Stage[] = [{ id: "options", label: "Yield options", source: "Kamino, Jupiter, Save, Project 0, Exponent, Hylo, Solana and CoinGecko" }];

/** Liquid staking tokens are where comparing side by side helps most, so SOL is the default exposure. */
const DEFAULT_EXPOSURE = EXPOSURES[1];

const INFO = {
  option: { about: "This option's yield a year, what the yield is based on, and its safety band. Its own page has the full detail.", method: SAFETY_METHOD },
  tradeoff: {
    about: "What you gain and give up in yield and in safety score by choosing the first option instead of the second.",
    method: "Yield is the yield finder's figure: the 7-day average where the platform publishes one. Safety is Solwise's own score.",
  },
  points: {
    about: "Each point on its own: the beam tips toward the option it favours. The points are not added up, because what matters most is yours to decide.",
    method:
      "Getting out compares how much can leave at once: a pool can be left any time; \"free now\" is what a lending market has not lent out; \"to sell\" is how much selling the token's pools can absorb. Amounts within 10% of each other count as level.",
  },
} satisfies Record<string, Info>;

/** Rows come highest yield first, by the same figure the yield column shows. */
const OPTION_COLUMNS: SelectColumn[] = [
  { label: "Yield", look: "figure", sorted: true },
  { label: "Safety", look: "badge" },
  { label: "Money in it", look: "quiet", phoneHidden: true },
];

function menuOption(row: ScoredOpportunity, href: string): SearchOption {
  const yearly = rankingYield(row);
  return {
    id: row.id,
    label: `${row.name} · ${row.platform}`,
    href,
    name: row.name,
    detail: row.platform,
    cells: [
      { text: yearly === null ? "No figure" : formatPercent(yearly) },
      { text: row.safety.score === null ? row.safety.band.label : `${row.safety.score}%`, tone: row.safety.band.tone },
      { text: row.sizeUsd === null ? "Unknown" : formatUsd(row.sizeUsd) },
    ],
  };
}

function WeighSentence({ exposureId, rows, left, right }: { exposureId: string; rows: ScoredOpportunity[]; left: ScoredOpportunity; right: ScoredOpportunity }) {
  const href = (a: string, b: string) => `/earn/weigh?${new URLSearchParams({ exposure: exposureId, a, b })}`;
  return (
    <PlannerSentence>
      I hold{" "}
      <LinkSelect
        label="I hold"
        selected={exposureId}
        options={EXPOSURES.map((entry) => ({ id: entry.id, label: HOLDING_WORDS[entry.id], href: `/earn/weigh?exposure=${entry.id}` }))}
      />{" "}
      and want to weigh{" "}
      <SearchSelect
        label="First option"
        selected={left.id}
        columns={OPTION_COLUMNS}
        options={rows.filter((row) => row.id !== right.id).map((row) => menuOption(row, href(row.id, right.id)))}
      />{" "}
      against{" "}
      <SearchSelect
        label="Second option"
        selected={right.id}
        columns={OPTION_COLUMNS}
        options={rows.filter((row) => row.id !== left.id).map((row) => menuOption(row, href(left.id, row.id)))}
      />
      .
    </PlannerSentence>
  );
}

/** What choosing `left` over `right` gains and gives up, in yield and safety. */
function tradeoffSentence(left: ScoredOpportunity, right: ScoredOpportunity): string {
  const leftName = optionName(left, right);
  const rightName = optionName(right, left);
  const leftYield = rankingYield(left);
  const rightYield = rankingYield(right);
  const yieldPart =
    leftYield === null || rightYield === null
      ? "the yields cannot be compared"
      : `${leftYield >= rightYield ? "adds" : "gives up"} ${formatPercent(Math.abs(leftYield - rightYield))} a year`;
  const leftScore = left.safety.score;
  const rightScore = right.safety.score;
  const safetyPart =
    leftScore === null || rightScore === null
      ? "not both have a safety score"
      : leftScore === rightScore
        ? "keeps the same safety score"
        : `${leftScore > rightScore ? "gains" : "costs"} ${Math.abs(leftScore - rightScore)} safety points`;
  return `Choosing ${leftName} over ${rightName} ${yieldPart}, and ${safetyPart}.`;
}

function OptionCard({ row, other }: { row: ScoredOpportunity; other: ScoredOpportunity }) {
  const yearly = rankingYield(row);
  return (
    <StatCard
      icon="MoneybagBulk"
      title={optionName(row, other)}
      info={INFO.option}
      value={yearly === null ? undefined : formatPercent(yearly)}
      unit="a year"
      tag={{ label: row.safety.score === null ? row.safety.band.label : `Safety ${row.safety.score}%`, tone: row.safety.band.tone }}
      empty="No yield figure"
      sentence={`${row.platform}. ${row.apyBasis}.`}
    />
  );
}

async function Weigh({ searchParams }: Pick<PageProps<"/earn/weigh">, "searchParams">) {
  const query = await searchParams;
  const exposure = pickById(EXPOSURES, query.exposure, DEFAULT_EXPOSURE);
  const { rows, unavailable } = await getOpportunities(exposure.id);
  if (rows.length < 2) {
    return (
      <>
        <PageHeader title="Weigh up" />
        <EmptyState icon={unavailable.length ? "AlertTriangleBulk" : "ScaleBulk"}>
          {unavailable.length
            ? `${listWords(unavailable)} could not be read, so fewer than two ways to earn with ${HOLDING_WORDS[exposure.id]} can be weighed right now`
            : `Fewer than two ways to earn with ${HOLDING_WORDS[exposure.id]} are listed right now`}
        </EmptyState>
      </>
    );
  }
  const left = rows.find((row) => row.id === query.a) ?? highestYield(rows) ?? rows[0];
  const right = rows.find((row) => row.id === query.b && row.id !== left.id) ?? [safestOption(rows), ...rows].find((row) => row && row.id !== left.id)!;
  const leftYield = rankingYield(left);
  const rightYield = rankingYield(right);
  const yieldGap = leftYield !== null && rightYield !== null ? leftYield - rightYield : null;

  return (
    <StageProvider key={`${exposure.id}:${left.id}:${right.id}`} stages={STAGES}>
      <PageHeader title="Weigh up">
        <StageTrace />
      </PageHeader>
      <Suspense fallback={null}>
        <StageMarker stage="options" load={Promise.resolve()} />
      </Suspense>
      <WeighSentence exposureId={exposure.id} rows={rows} left={left} right={right} />
      <div className={grid.stats}>
        <OptionCard row={left} other={right} />
        <OptionCard row={right} other={left} />
        <StatCard
          icon="ScaleBulk"
          title="The trade-off"
          info={INFO.tradeoff}
          value={yieldGap === null ? undefined : formatPercent(yieldGap, true)}
          unit="a year"
          empty="Not comparable"
          sentence={tradeoffSentence(left, right)}
        />
      </div>
      <Panel icon="ScaleBulk" title="Point by point" info={INFO.points}>
        <WeighRows leftName={optionName(left, right)} rightName={optionName(right, left)} points={weighPoints(left, right)} />
      </Panel>
    </StageProvider>
  );
}

/** The options load with the page, so its loader sizes the sentence with typical option names instead. */
const SHAPE_SENTENCE = (
  <PlannerSentence>
    I hold <b>SOL</b> and want to weigh <b>Jito Staked SOL · Liquid staking</b> against <b>Marinade Staked SOL · Liquid staking</b>.
  </PlannerSentence>
);

export default function WeighPage({ searchParams }: PageProps<"/earn/weigh">) {
  return (
    <Suspense
      fallback={
        <StageProvider stages={STAGES}>
          <PageHeader title="Weigh up">
            <StageTrace />
          </PageHeader>
          <SentenceSkeleton sentence={SHAPE_SENTENCE} />
          <StatsSkeleton />
        </StageProvider>
      }
    >
      <Weigh searchParams={searchParams} />
    </Suspense>
  );
}
