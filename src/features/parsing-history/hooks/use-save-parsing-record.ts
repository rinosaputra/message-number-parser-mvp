/**
 * TanStack Query mutation hook for creating a new parsing record.
 *
 * On success, the list query for the current `uid` is invalidated so the
 * history page picks up the new record on the next refetch. Detail caches
 * are left alone (a new id has no detail cache yet).
 */

import { useMutation, useQueryClient } from "@tanstack/react-query";

import { createParsingRecord } from "@/features/parsing-history/lib/firestore-parsing-records";
import { parsingKeys } from "@/features/parsing-history/lib/parsing-history.keys";
import type {
  ParsingRecord,
  ParsingRecordInput,
} from "@/features/parsing-history/types/parsing-record";

export function useSaveParsingRecord(uid: string) {
  const queryClient = useQueryClient();

  return useMutation<ParsingRecord, Error, ParsingRecordInput>({
    mutationFn: (input) => createParsingRecord(input),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: parsingKeys.list(uid) });
    },
  });
}
