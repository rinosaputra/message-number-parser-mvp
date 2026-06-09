/**
 * TanStack Query mutation hook for deleting a parsing record by id.
 *
 * On success, both the list query and the deleted record's detail query
 * are invalidated. The detail key is built from the *mutated* id so the
 * cache stays consistent for the specific record the caller removed.
 */

import { useMutation, useQueryClient } from "@tanstack/react-query";

import { deleteCurrentUserParsingRecord } from "@/features/parsing-history/lib/firestore-parsing-records";
import { parsingKeys } from "@/features/parsing-history/lib/parsing-history.keys";

export function useDeleteParsingRecord(uid: string) {
  const queryClient = useQueryClient();

  return useMutation<void, Error, string>({
    mutationFn: (parsingId) => deleteCurrentUserParsingRecord(parsingId),
    onSuccess: (_data, parsingId) => {
      void queryClient.invalidateQueries({ queryKey: parsingKeys.list(uid) });
      void queryClient.invalidateQueries({
        queryKey: parsingKeys.detail(uid, parsingId),
      });
    },
  });
}
