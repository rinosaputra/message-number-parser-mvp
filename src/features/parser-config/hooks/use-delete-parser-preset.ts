/**
 * TanStack Query mutation hook for deleting a parser preset.
 *
 * On success, both the preset list query and the deleted preset's
 * detail query are invalidated. The detail key is built from the
 * mutated id so the cache stays consistent for the specific preset
 * the caller removed.
 */

import { useMutation, useQueryClient } from "@tanstack/react-query";

import { deleteCurrentUserParserPreset } from "@/features/parser-config/lib/firestore-parser-presets";
import { parserConfigKeys } from "@/features/parser-config/lib/parser-config.keys";

export function useDeleteParserPreset(uid: string) {
  const queryClient = useQueryClient();

  return useMutation<void, Error, string>({
    mutationFn: (presetId) => deleteCurrentUserParserPreset(presetId),
    onSuccess: (_data, presetId) => {
      void queryClient.invalidateQueries({ queryKey: parserConfigKeys.presetsList(uid) });
      void queryClient.invalidateQueries({
        queryKey: parserConfigKeys.presetsDetail(uid, presetId),
      });
    },
  });
}
