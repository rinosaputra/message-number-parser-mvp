/**
 * TanStack Query mutation hook for deleting a draft parser version.
 *
 * The repository refuses to delete a published version
 * (`PublishedVersionImmutableError`). The Firestore Security Rules in
 * G4 enforce the same invariant.
 *
 * On success, both the versions list query and the deleted version's
 * detail query are invalidated.
 */

import { useMutation, useQueryClient } from "@tanstack/react-query";

import { deleteParserVersion } from "@/features/parser-config/lib/firestore-parser-versions";
import { parserConfigKeys } from "@/features/parser-config/lib/parser-config.keys";

export interface DeleteParserVersionInput {
  presetId: string;
  versionId: string;
}

export function useDeleteParserVersion(uid: string) {
  const queryClient = useQueryClient();

  return useMutation<void, Error, DeleteParserVersionInput>({
    mutationFn: ({ presetId, versionId }) => deleteParserVersion(presetId, versionId),
    onSuccess: (_data, input) => {
      void queryClient.invalidateQueries({
        queryKey: parserConfigKeys.versionsList(uid, input.presetId),
      });
      void queryClient.invalidateQueries({
        queryKey: parserConfigKeys.versionsDetail(uid, input.presetId, input.versionId),
      });
    },
  });
}
