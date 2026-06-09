/**
 * ParsingDetailPage
 *
 * Reads a saved parsing record by `parsingId` from the URL params and
 * `uid` from the auth context. Renders `LoadingState` while the auth
 * context is hydrating or the query is in flight, a "Record not found"
 * empty state when the query resolves to `null`, an `HistoryErrorState`
 * on `isError`, and the full `ParsingDetailView` (with all four tabs)
 * otherwise.
 */

import { useCallback, useState } from "react";
import { useParams } from "react-router-dom";

import { useAuth } from "@/features/auth/hooks/use-auth";
import { useParsingHistoryDetail } from "@/features/parsing-history/hooks/use-parsing-history-detail";
import { useDeleteParsingRecordWithRedirect } from "@/features/parsing-history/hooks/use-delete-parsing-record-with-redirect";
import { DeleteParsingRecordDialog } from "@/features/parsing-history/components/delete-parsing-record-dialog";
import { HistoryErrorState } from "@/features/parsing-history/components/history-error-state";
import { HistoryLoadingState } from "@/features/parsing-history/components/history-loading-state";
import { ParsingDetailView } from "@/features/parsing-history/components/parsing-detail-view";

export function ParsingDetailPage() {
  const { user, isLoading: isAuthLoading } = useAuth();
  const { parsingId } = useParams<{ parsingId: string }>();
  const uid = user?.uid ?? "";
  const isAuthReady = !isAuthLoading && uid.length > 0;

  const query = useParsingHistoryDetail(isAuthReady ? uid : "", parsingId ?? "");
  const { deleteAndRedirect } = useDeleteParsingRecordWithRedirect(uid);

  const [showDeleteDialog, setShowDeleteDialog] = useState(false);

  const handleDeleteConfirm = useCallback(() => {
    if (parsingId) {
      deleteAndRedirect(parsingId);
    }
    setShowDeleteDialog(false);
  }, [parsingId, deleteAndRedirect]);

  const handleOpenChange = useCallback((open: boolean) => {
    setShowDeleteDialog(open);
  }, []);

  if (!isAuthReady || query.isLoading) {
    return <HistoryLoadingState />;
  }

  if (query.isError) {
    return <HistoryErrorState message={query.error?.message ?? "Unknown error"} />;
  }

  if (query.data === null || query.data === undefined) {
    return (
      <div
        data-testid="parsing-detail-not-found"
        className="text-muted-foreground flex min-h-[50vh] items-center justify-center text-sm"
      >
        Record not found.
      </div>
    );
  }

  const record = query.data;

  return (
    <div className="flex flex-col gap-6">
      <ParsingDetailView record={record} onDelete={() => setShowDeleteDialog(true)} />
      <DeleteParsingRecordDialog
        open={showDeleteDialog}
        onOpenChange={handleOpenChange}
        onConfirm={handleDeleteConfirm}
      />
    </div>
  );
}
