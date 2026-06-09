import type { ReactNode } from "react";

import { Spinner } from "@/components/ui/spinner";
import { useParserDraftStore } from "@/features/parser/stores/parser-draft.store";

type HydrationGateProps = {
  children: ReactNode;
};

/**
 * Renders `children` only once the parser-draft store has finished
 * hydrating for the current user. Prevents an empty/IDB-stale draft
 * from briefly replacing the saved one on mount.
 */
export function HydrationGate({ children }: HydrationGateProps) {
  const status = useParserDraftStore((s) => s.status);

  if (status !== "ready") {
    return (
      <div
        role="status"
        aria-live="polite"
        className="text-muted-foreground flex items-center gap-2 text-sm"
      >
        <Spinner className="size-3.5" />
        <span>Loading draft…</span>
      </div>
    );
  }

  return <>{children}</>;
}
