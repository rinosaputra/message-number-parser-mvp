/**
 * TanStack Query mutation hook for creating or patching a draft
 * parser version.
 *
 * The input shape carries an optional `versionId`:
 *  - When `versionId` is omitted, a new draft is created.
 *  - When `versionId` is provided, the existing draft is patched.
 *
 * Published versions cannot be patched through this hook — the
 * repository in G2 throws `PublishedVersionImmutableError` and the
 * security rules in G4 enforce the same invariant.
 *
 * On success, the versions list query is invalidated. When
 * `versionId` is provided, the matching detail key is also
 * invalidated.
 */

import { useMutation, useQueryClient } from "@tanstack/react-query";

import {
  createDraftParserVersion,
  updateDraftParserVersion,
} from "@/features/parser-config/lib/firestore-parser-versions";
import { parserConfigKeys } from "@/features/parser-config/lib/parser-config.keys";
import type {
  ParserVersion,
  ParserVersionInput,
} from "@/features/parser-config/types/parser-version";

export interface SaveDraftParserVersionInput {
  /** Owning parser preset id. */
  presetId: string;
  /** Existing draft version id when patching; omitted when creating. */
  versionId?: string;
  /** Human-readable label. */
  label: string;
  /** Ordered transformation steps. */
  steps: ParserVersionInput["steps"];
  /** Optional output configuration override. */
  outputConfiguration?: ParserVersionInput["outputConfiguration"];
}

export function useSaveDraftParserVersion(uid: string) {
  const queryClient = useQueryClient();

  return useMutation<ParserVersion | void, Error, SaveDraftParserVersionInput>({
    mutationFn: (input) => {
      if (input.versionId !== undefined) {
        const patch: Parameters<typeof updateDraftParserVersion>[2] = {
          label: input.label,
          steps: input.steps,
          ...(input.outputConfiguration !== undefined
            ? { outputConfiguration: input.outputConfiguration }
            : {}),
        };
        return updateDraftParserVersion(input.presetId, input.versionId, patch).then(
          () => undefined,
        );
      }
      const createInput: ParserVersionInput = {
        parserPresetId: input.presetId,
        label: input.label,
        steps: input.steps,
        ...(input.outputConfiguration !== undefined
          ? { outputConfiguration: input.outputConfiguration }
          : {}),
      };
      return createDraftParserVersion(input.presetId, createInput);
    },
    onSuccess: (_data, input) => {
      void queryClient.invalidateQueries({
        queryKey: parserConfigKeys.versionsList(uid, input.presetId),
      });
      if (input.versionId !== undefined) {
        void queryClient.invalidateQueries({
          queryKey: parserConfigKeys.versionsDetail(uid, input.presetId, input.versionId),
        });
      }
    },
  });
}
