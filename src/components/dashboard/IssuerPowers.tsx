import { Term } from "@/components/learn/Term";
import type { TermId } from "@/lib/learn/terms";
import type { Answer, TokenPowers, Unread } from "@/server/tokenPowers/types";
import type { Tone } from "@/lib/tone";
import { Badge } from "./Badge";
import { CopyAddress } from "./CopyAddress";
import { EmptyState } from "./EmptyState";
import styles from "./IssuerPowers.module.css";

const POWERS: { key: keyof TokenPowers; term: TermId; label: string; yes: string; unknown: string }[] = [
  { key: "canFreeze", term: "freeze", label: "Freeze", yes: "Can freeze", unknown: "Freeze unknown" },
  { key: "canTakeBack", term: "takeBack", label: "Take back", yes: "Can take back", unknown: "Take-back unknown" },
  { key: "canPause", term: "pause", label: "Pause", yes: "Can pause", unknown: "Pause unknown" },
  { key: "canMint", term: "mint", label: "Mint", yes: "Can mint", unknown: "Mint unknown" },
];

const ANSWER_TONE: Record<Answer, Tone> = { yes: "warn", no: "good", unknown: "neutral" };
const ANSWER_TEXT: Record<Answer, string> = { yes: "Yes", no: "No", unknown: "Unknown" };

/** Lists the powers an issuer holds or may hold. "No" answers are left out to keep rows short. */
export function PowerChips({ powers }: { powers: TokenPowers | null }) {
  if (!powers) return <Badge tone="neutral">No issuer</Badge>;
  const shown = POWERS.filter((power) => powers[power.key] !== "no");
  if (!shown.length) return <Badge tone="good">No issuer powers</Badge>;
  return (
    <span className={styles.chips}>
      {shown.map((power) => (
        <Badge key={power.key} tone={ANSWER_TONE[powers[power.key]]}>
          {powers[power.key] === "yes" ? power.yes : power.unknown}
        </Badge>
      ))}
    </span>
  );
}

/**
 * `address` is the token's contract or mint on that row's chain, shown with a copy button. When the powers were not
 * read, the row says why in place of four "Unknown" answers. */
type Row = { key: string; name: string; detail?: string; address?: string; powers: TokenPowers | Unread };

const UNREAD_TEXT: Record<Unread, string> = {
  "unreadable-chain": "Not checked on this chain",
  "no-contract": "No contract at this address",
};

/** One row per token or chain, one column per power. Scrolls inside its card past eight rows. */
export function PowersMatrix({ rows, firstColumn }: { rows: Row[]; firstColumn: string }) {
  if (!rows.length) return <EmptyState icon="LayoutGridBulk">No contract addresses to check</EmptyState>;
  return (
    <div className={`${styles.matrix} scroll-list`} tabIndex={0}>
      <table className={styles.table}>
        <thead>
          <tr>
            <th scope="col">{firstColumn}</th>
            {POWERS.map((power) => (
              <th key={power.key} scope="col">
                <Term id={power.term}>{power.label}</Term>
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.key}>
              <th scope="row">
                <span className={styles.name}>
                  <span className={styles.nameText} title={row.name}>
                    {row.name}
                  </span>
                  {row.address && <CopyAddress address={row.address} label={`${row.name} address`} />}
                </span>
                {row.detail && <span className={styles.detail}>{row.detail}</span>}
              </th>
              {typeof row.powers === "string" ? (
                <td colSpan={POWERS.length}>
                  <span className={`${styles.cell} ${styles.notChecked}`}>{UNREAD_TEXT[row.powers]}</span>
                </td>
              ) : (
                POWERS.map((power) => {
                  const answer = (row.powers as TokenPowers)[power.key];
                  return (
                    <td key={power.key}>
                      <span className={`${styles.cell} ${styles[answer]}`}>{ANSWER_TEXT[answer]}</span>
                    </td>
                  );
                })
              )}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
