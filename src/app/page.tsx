import type { Metadata } from "next";
import Link from "next/link";
import { Fragment, type CSSProperties, type ReactNode } from "react";
import { Icon } from "@/components/icons/Icon";
import { CTA, FAQ, FEATURES, FLOW_OUTPUTS, FOOT_TAGLINE, HERO, LEARN, LEVELS, PROBLEM, SAFETY, SOLUTION, SOURCES, STEPS } from "@/components/landing/content";
import { CursorTrail } from "@/components/landing/CursorTrail";
import { FeatureBento } from "@/components/landing/FeatureBento";
import { FlowSection } from "@/components/landing/FlowSection";
import { FlickerBand } from "@/components/landing/FlickerBand";
import { HeroHeadline } from "@/components/landing/HeroHeadline";
import styles from "@/components/landing/Landing.module.css";
import { LandingFooter } from "@/components/landing/LandingFooter";
import { LandingNav } from "@/components/landing/LandingNav";
import { LearnCards } from "@/components/landing/LearnCards";
import { Opening } from "@/components/landing/Opening";
import { Owl, OWL_BODY } from "@/components/landing/Owl";
import { ProblemStat } from "@/components/landing/ProblemFigures";
import { ProblemStack } from "@/components/landing/ProblemStack";
import { OwlGaze } from "@/components/landing/OwlGaze";
import { Reveal } from "@/components/landing/Reveal";
import { ScrollScrub } from "@/components/landing/ScrollScrub";
import { SkyGround } from "@/components/landing/SkyGround";
import { FooterReveal } from "@/components/landing/FooterReveal";
import { SmoothScroll } from "@/components/landing/SmoothScroll";
import { BAND_FLOORS } from "@/lib/safety";
import { SAFE_SCORE } from "@/lib/yieldFinder";

export const metadata: Metadata = { title: { absolute: "Solwise · Find a yield, see its risk, learn as you go" } };

/** The headline's owl, which LandingNav flies up into the navbar. */
const HERO_OWL_ID = "hero-owl";

const SECTIONS: { href: `#${string}`; label: string }[] = [
  { href: "#problem", label: "Problem" },
  { href: "#features", label: "What it does" },
  { href: "#tools", label: "Tools" },
  { href: "#how", label: "How it works" },
  { href: "#safety", label: "Safety score" },
  { href: "#learn", label: "Learn" },
  { href: "#faq", label: "FAQ" },
];

/** The safety bands of src/lib/safety.ts: Poor, Weak, Fair and Strong. */
const BANDS = [
  { from: 0, to: BAND_FLOORS.weak, color: "var(--bad-fill)" },
  { from: BAND_FLOORS.weak, to: BAND_FLOORS.fair, color: "var(--warn-fill)" },
  { from: BAND_FLOORS.fair, to: BAND_FLOORS.strong, color: "var(--brand)" },
  { from: BAND_FLOORS.strong, to: 100, color: "var(--good-fill)" },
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
        <Icon name="ArrowRight" size={18} />
      </span>
    </Link>
  );
}

function SectionHead({ id, label, title, lead }: { id: string; label: string; title: string; lead?: string }) {
  return (
    <div className={styles.head} id={id} data-scrub="0.72">
      <span className={styles.label}>{label}</span>
      <h2>{title}</h2>
      {lead && <p>{lead}</p>}
    </div>
  );
}

export default function LandingPage() {
  const sol = <Owl body={OWL_BODY.sol} />;
  const featureById = Object.fromEntries(FEATURES.map((feature) => [feature.id, feature]));

  return (
    <div className={styles.page}>
      {/** The cream round owl: the hero's green one would vanish into the green opening card. */}
      <Opening owl={<Owl body={OWL_BODY.cream} />} />
      <SmoothScroll />
      <OwlGaze />
      <Reveal />
      <ScrollScrub />
      <FooterReveal />
      <LandingNav links={SECTIONS} cta={{ href: "/overview", label: "Open Solwise" }} owl={sol} home={HERO_OWL_ID} />

      <main>
        <CursorTrail />
        <section className={styles.hero} id="top">
          <SkyGround />
          <HeroHeadline terms={HERO.terms} owl={<Owl body={OWL_BODY.sol} />} owlId={HERO_OWL_ID} />
          <p className={styles.sub}>{HERO.sub}</p>
          <div className={styles.actions}>
            <RoundLink href="/overview">Open Solwise</RoundLink>
            <RoundLink href="/learn" light>
              Meet Sol
            </RoundLink>
          </div>
        </section>

        <div className={styles.column}>
          <SectionHead id="problem" label="The problem" title={PROBLEM.title} lead={PROBLEM.lead} />
          <ProblemStack>
            {PROBLEM.items.map((item, index) => (
              <Fragment key={item.title}>
                <div data-marker aria-hidden="true" />
                <article className={`${styles.stackCard} ${index % 2 ? styles.deep : ""}`} data-state="out" data-scrub="0.75" data-scrub-side style={{ "--index": index } as CSSProperties}>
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
                    <a className={styles.cardSource} href={item.source.href} target="_blank" rel="noopener noreferrer">
                      Source: {item.source.label}
                    </a>
                  </div>
                </article>
              </Fragment>
            ))}
          </ProblemStack>

          <SectionHead id="features" label="What Solwise provides" title={SOLUTION.title} lead={SOLUTION.text} />
        </div>
        {/** The panel grows and rises inside this wrapper; ScrollScrub measures the wrapper, which never moves. */}
        <div data-scrub="0.55">
          <div className={styles.flowPanel}>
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
        </div>
        <div className={styles.column}>
          <SectionHead id="tools" label="Inside Solwise" title={`${FEATURES.length} tools, one place.`} lead="Each one opens its own section, with fresh data, its sources named and its figures explained in plain words." />
        </div>
        <div className={styles.wideColumn}>
          <FeatureBento features={FEATURES} />
        </div>
        <div className={styles.column}>

          <SectionHead id="how" label="How it works" title="Four steps to a clear choice." />
          <ol className={styles.deal} data-reveal>
            {STEPS.map((step, index) => (
              <li key={step.title} data-reveal data-enter="deal" style={{ "--index": index } as CSSProperties}>
                <b>{index + 1}</b>
                <h3>{step.title}</h3>
                <p>{step.text}</p>
              </li>
            ))}
          </ol>

          <SectionHead id="safety" label="The safety score" title={SAFETY.title} lead={SAFETY.lead} />
          <div className={styles.gauge} data-reveal>
            <svg viewBox="0 0 400 252" role="img" aria-label={`Safety gauge: Safe starts at a score of ${SAFE_SCORE}%`}>
              {BANDS.map((band) => (
                <path key={band.from} className={styles.arc} stroke={band.color} d={`M${gaugePoint(band.from + 0.5, 170)} A170 170 0 0 1 ${gaugePoint(band.to - 0.5, 170)}`} />
              ))}
              <g className={styles.needle}>
                <path d="M200 200 L200 52" strokeWidth="6" strokeLinecap="round" />
                <circle cx="200" cy="200" r="14" />
              </g>
              <text x="200" y="246" textAnchor="middle">
                Safe starts at {SAFE_SCORE}%
              </text>
            </svg>
          </div>
          <div className={styles.safety}>
            <div className={styles.panel} data-scrub="0.7">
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
            <div className={`${styles.panel} ${styles.deep}`} data-scrub="0.7">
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

          <SectionHead id="faq" label="Questions" title="Before you open it" />
          {/** Sharing one `name` makes the questions an exclusive accordion: opening one closes the one that was open. */}
          <div className={styles.faq}>
            {FAQ.map((item, index) => (
              <details key={item.q} name="faq" data-scrub="0.82" style={{ "--side": index % 2 ? 1 : -1 } as CSSProperties}>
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

        <section className={styles.band} data-scrub="0.55">
          <FlickerBand />
          <div className={styles.bandBox}>
            <h2>{CTA.title}</h2>
            <p>{CTA.text}</p>
            <RoundLink href="/overview">Open Solwise</RoundLink>
          </div>
        </section>
      </main>

      <LandingFooter features={FEATURES} tagline={FOOT_TAGLINE} />
    </div>
  );
}
