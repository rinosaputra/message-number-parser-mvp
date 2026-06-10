/**
 * TanStack Query mutation hook for deleting an example case.
 *
 * On success, the example-cases list query for the owning version is
 * invalidated.
 */

import { useMutation, useQueryClient } from "@tanstack/react-query";

import { deleteExampleCase } from "@/features/parser-config/lib/firestore-example-cases";
import { parserConfigKeys } from "@/features/parser-config/lib/parser-config.keys";

export interface DeleteExampleCaseInput {
  presetId: string;
  versionId: string;
  caseId: string;
}

export function useDeleteExampleCase(uid: string) {
  const queryClient = useQueryClient();

  return useMutation<void, Error, DeleteExampleCaseInput>({
    mutationFn: ({ presetId, versionId, caseId }) =>
      deleteExampleCase(presetId, versionId, caseId),
    onSuccess: (_data, input) => {
      void queryClient.invalidateQueries({
        queryKey: parserConfigKeys.exampleCasesList(uid, input.presetId, input.versionId),
      });
    },
  });
}
