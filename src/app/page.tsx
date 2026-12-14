import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Fragment, type CSSProperties, type ReactNode } from "react";
import { Icon } from "@/components/icons/Icon";
import { CTA, FAQ, FEATURES, FLOW_OUTPUTS, FOOT_NOTE, HERO, LEARN, LEVELS, PROBLEM, SAFETY, SOLUTION, SOURCES, STEPS, TRUST } from "@/components/landing/content";
import { CursorTrail } from "@/components/landing/CursorTrail";
import { FlowSection } from "@/components/landing/FlowSection";
import { DitherField } from "@/components/landing/DitherField";
import { FlickerBand } from "@/components/landing/FlickerBand";
import styles from "@/components/landing/Landing.module.css";
import { LandingMenu } from "@/components/landing/LandingMenu";
import { LearnCards } from "@/components/landing/LearnCards";
import { CAST, Owl } from "@/components/landing/Owl";
import { OwlPile } from "@/components/landing/OwlPile";
import { ProblemStat } from "@/components/landing/ProblemFigures";
import { ProblemStack } from "@/components/landing/ProblemStack";
import { Reveal } from "@/components/landing/Reveal";
import { OwlMark } from "@/components/shell/OwlMark";

export const metadata: Metadata = { title: { absolute: "Solwise · Every rate on Solana, with its risk" } };

const COINGECKO_URL = "https://www.coingecko.com/en/api?utm_source=solwise&utm_medium=referral";
const TOSS_ID = "toss-owl";

const MENU = [
  { href: "#problem", label: "Problem" },
  { href: "#features", label: "What it does" },
  { href: "#how", label: "How it works" },
  { href: "#safety", label: "Safety score" },
  { href: "#learn", label: "Learn" },
  { href: "#faq", label: "FAQ" },
  { href: "/overview", label: "Open Solwise" },
];

/** The safety bands of src/lib/safety.ts: Poor below 35, Weak to 55, Fair to 75, Strong from 75. */
const BANDS = [
  { from: 0, to: 35, color: "var(--bad-fill)" },
  { from: 35, to: 55, color: "var(--warn-fill)" },
  { from: 55, to: 75, color: "var(--brand)" },
  { from: 75, to: 100, color: "var(--good-fill)" },
];

/** A point on the gauge's half circle, centre (200, 200): 0% at the far left, 100% at the far right. */
const gaugePoint = (percent: number, radius: number) => {
  const angle = ((180 + percent * 1.8) * Math.PI) / 180;
  return `${(200 + radius * Math.cos(angle)).toFixed(1)} ${(200 + radius * Math.sin(angle)).toFixed(1)}`;
};

function RoundLink({ href, children, light = false }: { href: string; children: ReactNode; light?: boolean }) {
  return (
    <Link href={href} className={`${styles.round} ${light ? styles.roundLight : ""}`}>
      {children}
      <span className={styles.roundDisc}>
        <Icon name="ArrowRight" size={20} />
      </span>
    </Link>
  );
}

function SectionHead({ id, label, title, lead }: { id: string; label: string; title: string; lead?: string }) {
  return (
    <div className={styles.head} id={id}>
      <span className={styles.label}>{label}</span>
      <h2>{title}</h2>
      {lead && <p>{lead}</p>}
    </div>
  );
}

const GeckoLogo = ({ size }: { size: number }) => <Image src="/brand/coingecko-symbol.svg" alt="" width={size} height={size} unoptimized />;

export default function LandingPage() {
  const sol = <Owl look={CAST[0]} />;
  const featureById = Object.fromEntries(FEATURES.map((feature) => [feature.id, feature]));

  return (
    <div className={styles.page}>
      <CursorTrail />
      <Reveal />
      <header className={styles.top}>
        <Link href="/" className={styles.logo}>
          <OwlMark size={30} />
          solwise
        </Link>
        <LandingMenu links={MENU} />
      </header>

      <main>
        <section className={styles.hero} id="top">
          <DitherField />
          <OwlPile tosser={TOSS_ID} />
          <h1>
            Every rate, with its risk. One{" "}
            <button type="button" id={TOSS_ID} className={styles.inlineOwl} aria-label="Toss an owl into the pile">
              <Owl look={CAST[0]} />
            </button>{" "}
            at a time.
          </h1>
          <p className={styles.sub}>{HERO.sub}</p>
          <div className={styles.actions}>
            <RoundLink href="/overview">Open Solwise</RoundLink>
            <RoundLink href="/learn" light>
              Meet Sol
            </RoundLink>
          </div>
          <p className={styles.hint}>Tap the owl in the headline, then drag the pile around.</p>
        </section>

        <div className={styles.column}>
          <SectionHead id="problem" label="The problem" title={PROBLEM.title} lead={PROBLEM.lead} />
          <ProblemStack>
            {PROBLEM.items.map((item, index) => (
              <Fragment key={item.title}>
                <div data-marker aria-hidden="true" />
                <article className={`${styles.stackCard} ${index % 2 ? styles.deep : ""}`} data-state="out" style={{ "--index": index } as CSSProperties}>
                  <div className={styles.stackInner}>
                    <div className={styles.stackTop}>
                      <span className={`${styles.stackCount} tabular`}>
                        0{index + 1} / 0{PROBLEM.items.length}
                      </span>
                      <span className={styles.disc}>
                        <Icon name={item.icon} size={28} />
                      </span>
                    </div>
                    <ProblemStat stat={item.stat} figure={item.figure} />
                    <p className={styles.caption}>{item.caption}</p>
                    <h3>{item.title}</h3>
                    <p>{item.text}</p>
                  </div>
                </article>
              </Fragment>
            ))}
          </ProblemStack>

          <SectionHead id="features" label="What Solwise provides" title={SOLUTION.title} lead={SOLUTION.text} />
        </div>
        <div className={styles.flowPanel} data-reveal>
          <FlowSection
            sources={SOURCES}
            outputs={FLOW_OUTPUTS.map((id) => featureById[id])}
            core={
              <>
                <span className={styles.hubOwl}>{sol}</span>
                <b>Scores, ranks and explains</b>
              </>
            }
          />
          <p className={styles.flowNote}>{SOLUTION.note}</p>
        </div>
        <div className={styles.column}>
          <ul className={styles.features}>
            {FEATURES.map((feature, index) => (
              <li key={feature.id} data-reveal style={{ "--index": index % 2 } as CSSProperties}>
                <Link href={feature.href}>
                  <span className={styles.featureIcon}>
                    <Icon name={feature.icon} size={22} />
                  </span>
                  <span>
                    <b>{feature.name}</b>
                    <span>{feature.text}</span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>

          <SectionHead id="how" label="How it works" title="Four cards, dealt in order." />
          <ol className={styles.deal} data-reveal>
            {STEPS.map((step, index) => (
              <li key={step.title} style={{ "--index": index } as CSSProperties}>
                <b>{index + 1}</b>
                <h3>{step.title}</h3>
                <p>{step.text}</p>
              </li>
            ))}
          </ol>

          <SectionHead id="safety" label="The safety score" title={SAFETY.title} lead={SAFETY.lead} />
          <div className={styles.gauge} data-reveal>
            <svg viewBox="0 0 400 252" role="img" aria-label="Safety gauge: Safe starts at a score of 75%">
              {BANDS.map((band) => (
                <path key={band.from} className={styles.arc} stroke={band.color} d={`M${gaugePoint(band.from + 0.5, 170)} A170 170 0 0 1 ${gaugePoint(band.to - 0.5, 170)}`} />
              ))}
              <g className={styles.needle}>
                <path d="M200 200 L200 52" strokeWidth="6" strokeLinecap="round" />
                <circle cx="200" cy="200" r="14" />
              </g>
              <text x="200" y="246" textAnchor="middle">
                Safe starts at 75%
              </text>
            </svg>
          </div>
          <div className={styles.safety}>
            <div className={styles.panel} data-reveal>
              <h3>Five things it checks</h3>
              <ol className={styles.factors}>
                {SAFETY.factors.map((factor) => (
                  <li key={factor.label}>
                    {factor.label}
                    <span className="tabular">{factor.weight}%</span>
                  </li>
                ))}
              </ol>
            </div>
            <div className={`${styles.panel} ${styles.deep}`} data-reveal style={{ "--index": 1 } as CSSProperties}>
              <h3>Three risk levels</h3>
              <div className={styles.levels}>
                {LEVELS.map((level) => (
                  <div key={level.label}>
                    <b>{level.label}</b>
                    <span>{level.rule}</span>
                  </div>
                ))}
              </div>
              <p className={styles.note}>{SAFETY.note}</p>
            </div>
          </div>

          <SectionHead id="learn" label="Learn" title={LEARN.title} lead={LEARN.text} />
          <LearnCards topics={LEARN.topics} first={LEARN.first} lines={LEARN.lines} sol={sol} />

          <SectionHead id="trust" label="Where the numbers come from" title="Real data, clear sources, nothing to sign." />
          <ul className={styles.trust}>
            {TRUST.map((item, index) => (
              <li key={item.title} data-reveal style={{ "--index": index } as CSSProperties}>
                {item.icon ? <Icon name={item.icon} size={26} /> : <GeckoLogo size={26} />}
                <p>
                  <b>{item.title}</b>
                  <span>{item.text}</span>
                </p>
              </li>
            ))}
          </ul>

          <SectionHead id="faq" label="Questions" title="Before you open it" />
          <div className={styles.faq}>
            {FAQ.map((item) => (
              <details key={item.q}>
                <summary>
                  {item.q}
                  <span className={styles.faqDisc}>
                    <Icon name="ChevronDown" size={20} />
                  </span>
                </summary>
                <p>{item.a}</p>
              </details>
            ))}
          </div>
        </div>

        <section className={styles.band}>
          <FlickerBand />
          <div className={styles.bandBox}>
            <h2>{CTA.title}</h2>
            <p>{CTA.text}</p>
            <RoundLink href="/overview">Open Solwise</RoundLink>
          </div>
        </section>
      </main>

      <footer className={styles.foot}>
        <span className={styles.footBrand}>
          <OwlMark size={26} />
          solwise
        </span>
        <a href={COINGECKO_URL} target="_blank" rel="noopener noreferrer">
          <GeckoLogo size={20} />
          Powered by Coingecko API
        </a>
        <p>{FOOT_NOTE}</p>
      </footer>
    </div>
  );
}
