import Link from "next/link";
import { EmptyState } from "@/components/dashboard/EmptyState";
import { Panel } from "@/components/dashboard/Panel";
import button from "@/components/ui/Button.module.css";
import styles from "./error.module.css";

export default function NotFound() {
  return (
    <Panel icon="Search" title="Page not found">
      <EmptyState icon="Search">
        There is no page at this address.
        <Link href="/" className={`${button.accent} ${styles.retry}`}>
          Go to the overview
        </Link>
      </EmptyState>
    </Panel>
  );
}
