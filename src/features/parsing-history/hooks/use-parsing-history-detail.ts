/**
 * TanStack Query hook for a single parsing record by id.
 *
 * Returns `null` from the queryFn when the document is missing or hidden
 * by the security rules. The hook is disabled until both `uid` and `id`
 * are non-empty so route-level hydration never fires a query against an
 * empty key.
 */

import { useQuery } from "@tanstack/react-query";

import { getCurrentUserParsingRecordById } from "@/features/parsing-history/lib/firestore-parsing-records";
import { parsingKeys } from "@/features/parsing-history/lib/parsing-history.keys";
import type { ParsingRecord } from "@/features/parsing-history/types/parsing-record";

export function useParsingHistoryDetail(uid: string, parsingId: string) {
  const isEnabled = uid.length > 0 && parsingId.length > 0;
  return useQuery<ParsingRecord | null>({
    queryKey: isEnabled
      ? parsingKeys.detail(uid, parsingId)
      : ["parsingRecords", "detail", "disabled"],
    queryFn: () => getCurrentUserParsingRecordById(parsingId),
    enabled: isEnabled,
  });
}
