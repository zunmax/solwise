import { Icon, type IconName } from "@/components/icons/Icon";
import { Panel } from "@/components/dashboard/Panel";
import { DitherGround } from "@/components/ui/DitherGround";
import { AddressSearch, type AddressDestination } from "./AddressSearch";
import styles from "./AddressEntry.module.css";

type Props = {
  icon: IconName;
  title: string;
  text?: string;
  destination: AddressDestination;
  /** A panel sized to the form, or a card floating on a moving field of dither dots. */
  look?: "panel" | "dither";
  /** The icon's colour in the dither look: the brand green, or amber when the address could not be used. */
  tone?: "brand" | "warn";
};

/** The address form, centred on the page. */
export function AddressEntry({ icon, title, text, destination, look = "panel", tone = "brand" }: Props) {
  if (look === "dither") {
    return (
      <section className={styles.ground}>
        <DitherGround className={styles.dots} />
        <div className={styles.card}>
          <span className={`${styles.badge} ${tone === "warn" ? styles.warn : ""}`}>
            <Icon name={icon} size={24} />
          </span>
          <h2 className={styles.title}>{title}</h2>
          {text && <p className={styles.text}>{text}</p>}
          <AddressSearch destination={destination} />
        </div>
      </section>
    );
  }
  return (
    <div className={styles.frame}>
      <Panel icon={icon} title={title}>
        <div className={styles.entry}>
          {text && <p>{text}</p>}
          <AddressSearch destination={destination} />
        </div>
      </Panel>
    </div>
  );
}
