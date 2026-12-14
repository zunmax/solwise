import { AppShell } from "@/components/shell/AppShell";
import { NotFoundPanel } from "@/components/shell/NotFoundPanel";

/** An address that matches no page; it sits outside the app's layout, so it brings the app shell with it. */
export default function NotFound() {
  return (
    <AppShell>
      <NotFoundPanel />
    </AppShell>
  );
}
