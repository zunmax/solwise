import Link from "next/link";
import { EmptyState } from "@/components/dashboard/EmptyState";
import { Panel } from "@/components/dashboard/Panel";
import button from "@/components/ui/Button.module.css";

export function NotFoundPanel() {
  return (
    <Panel icon="Search" title="Page not found">
      <EmptyState
        icon="Search"
        action={
          <Link href="/overview" className={button.accent}>
            Go to the overview
          </Link>
        }
      >
        There is no page at this address.
      </EmptyState>
    </Panel>
  );
}
