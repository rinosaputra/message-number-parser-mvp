/**
 * HistoryLoadingState
 *
 * Thin wrapper around the shared `LoadingState` so the page can render
 * a focused message while the history list is in flight.
 */

import { LoadingState } from "@/components/shared/loading-state";

export function HistoryLoadingState() {
  return <LoadingState label="Loading history..." />;
}
