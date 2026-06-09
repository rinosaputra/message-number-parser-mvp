/**
 * HistoryPage
 *
 * Signed-in user's parsing history. Reads the per-user `parsingRecords`
 * list via TanStack Query, then renders the appropriate state
 * (loading / empty / error / populated). The list is bounded by the
 * repository's 50-item cap; infinite scroll is not in this phase.
 */

import { Link } from "react-router-dom";

import { Button } from "@/components/ui/button";
import { useAuth } from "@/features/auth/hooks/use-auth";
import { useParsingHistoryList } from "@/features/parsing-history/hooks/use-parsing-history-list";
import { HistoryEmptyState } from "@/features/parsing-history/components/history-empty-state";
import { HistoryErrorState } from "@/features/parsing-history/components/history-error-state";
import { HistoryListItem } from "@/features/parsing-history/components/history-list-item";
import { HistoryLoadingState } from "@/features/parsing-history/components/history-loading-state";

export function HistoryPage() {
  const { user, isLoading: isAuthLoading } = useAuth();
  const uid = user?.uid ?? "";
  const isAuthReady = !isAuthLoading && uid.length > 0;
  const query = useParsingHistoryList(isAuthReady ? uid : "");

  return (
    <div className="flex flex-col gap-6">
      <header className="flex flex-col gap-1 sm:flex-row sm:items-end sm:justify-between sm:gap-4">
        <div className="flex flex-col gap-1">
          <h1 className="text-2xl font-semibold tracking-tight">History</h1>
          <p className="text-muted-foreground text-sm">Review your saved parsing results.</p>
        </div>
        <Button asChild variant="outline">
          <Link to="/parsing/new" data-testid="history-new-parsing-link">
            New parsing
          </Link>
        </Button>
      </header>

      {!isAuthReady ? (
        <HistoryLoadingState />
      ) : query.isLoading ? (
        <HistoryLoadingState />
      ) : query.isError ? (
        <HistoryErrorState message={query.error?.message ?? "Unknown error"} />
      ) : (query.data?.length ?? 0) === 0 ? (
        <HistoryEmptyState />
      ) : (
        <ul className="flex flex-col gap-3" data-testid="history-list">
          {query.data?.map((record) => (
            <li key={record.id}>
              <HistoryListItem record={record} />
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
