import type { IconName } from "@/components/icons/Icon";
import type { TermId } from "./terms";

export type Tone = "brand" | "good" | "warn" | "bad" | "neutral";

/** A flat drawing beside a comic panel's words: shapes and short labels only, chosen by `kind`. */
export type Picture =
  /** Two coin stacks with an arrow: what you start with and what you end with. */
  | { kind: "coins"; from: string; to: string; note: string; loss?: boolean }
  /** A grid of 100 squares with `count` filled: "4 of every 100". */
  | { kind: "grid"; count: number; caption: string }
  /** Bars side by side, each with a label under it and a value over it. */
  | { kind: "bars"; items: { label: string; share: number; value: string; tone?: Tone }[] }
  /** Seven daily dots jumping around a dashed average line. */
  | { kind: "dots"; caption: string }
  /** A zone bar with a marker, for loan health or market mood. */
  | { kind: "meter"; zones: "health" | "mood"; share: number; caption: string }
  /** Two symbols joined by a word, such as "You → lend → Borrower". */
  | { kind: "pair"; left: { icon: IconName; label: string; tone?: Tone }; link: string; right: { icon: IconName; label: string; tone?: Tone } }
  /** One large symbol with a caption. */
  | { kind: "symbol"; icon: IconName; label: string; tone?: Tone }
  /** A pizza with one slice taken: a cut kept by someone else. */
  | { kind: "slice"; main: string; cut: string }
  /** A price line with a shaded range, the price inside it or outside it. */
  | { kind: "range"; inside: boolean; caption: string };

export type Panel = { say: string; picture: Picture };

export type Question = { question: string; options: string[]; answer: number; why: string };

/** A practice problem worked with hints. A number answer accepts "$530", "530" and "530.00" alike. */
export type Practice = {
  question: string;
  /** `$M` and `$B` answers are in millions and billions of dollars. */
  answer: { kind: "number"; value: number; unit: "$" | "$M" | "$B" | "%" | "SOL" | "" } | { kind: "choice"; options: string[]; answer: number };
  hints: [string, string, string];
  solution: string;
  /** Answers that are a common slip, each with a message pointing at the missed step. */
  nearMiss?: { value: number; message: string }[];
};

/** Which hands-on playground the lesson uses, and its settings. Each kind lives in `src/components/learn/playground`. */
export type PlaygroundSpec =
  | { kind: "jar"; action: "lend" | "stake"; coinValue: number; unit: "$" | "SOL"; rate: number; coins: number }
  | { kind: "safety" }
  | { kind: "riskLevel" }
  | { kind: "lendingPool" }
  | { kind: "poolShare"; focus: "share" | "fees" }
  | { kind: "priceMove"; withFees: boolean }
  | { kind: "range" }
  | { kind: "perp"; mode: "pnl" | "funding" | "basis" | "openInterest" }
  | { kind: "health"; mode: "borrow" | "drop" | "liquidation" | "repay" }
  | { kind: "powers" }
  | { kind: "peg"; mode: "value" | "spread" }
  | { kind: "mood" }
  | { kind: "marketCap" }
  | { kind: "depth" }
  | { kind: "spot"; prompt: string; items: { label: string; detail: string; pick: boolean; why: string }[] };

export type Lesson = {
  id: string;
  title: string;
  minutes: number;
  /** The one sentence to keep if the reader reads nothing else. */
  summary: string;
  /** The comic strip: the owl explains one step per panel, from zero, with a drawing. */
  panels: Panel[];
  playground: PlaygroundSpec;
  quiz: Question[];
  practice: Practice;
  /** The Solwise page where the idea is used. */
  section: { label: string; href: string };
  terms: TermId[];
};

export type Topic = { id: string; title: string; blurb: string; lessons: Lesson[] };
