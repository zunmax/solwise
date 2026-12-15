import { OwlMark } from "@/components/shell/OwlMark";
import type { Panel } from "@/lib/learn/types";
import { LessonPicture } from "./LessonPicture";
import styles from "./ComicStrip.module.css";

/** The lesson told as a comic: Sol the owl explains one step per panel, beside a drawing. The strip scrolls inside its box. */
export function ComicStrip({ panels }: { panels: Panel[] }) {
  return (
    <div className={styles.comic}>
      <ol className={`${styles.strip} scroll-list`} tabIndex={0} aria-label={`The story in ${panels.length} panels`}>
        {panels.map((panel, index) => (
          <li key={index} className={styles.panel}>
            <span className={styles.number}>{index + 1}</span>
            <div className={styles.say}>
              <span className={styles.owl}>
                <OwlMark size={22} />
              </span>
              <p className={styles.bubble}>{panel.say}</p>
            </div>
            <LessonPicture picture={panel.picture} />
          </li>
        ))}
      </ol>
    </div>
  );
}
