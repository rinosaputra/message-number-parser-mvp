/**
 * TanStack Query mutation hook for publishing a draft parser version.
 *
 * The repository reads the draft and writes a new immutable
 * `lifecycle: "published"` document. The mutation returns the new
 * snapshot's id, which the hook uses to invalidate the matching
 * detail key.
 *
 * On success, three query keys are invalidated:
 *  - the versions list (the new snapshot appears);
 *  - the new snapshot's detail key (so an open detail page re-fetches);
 *  - the parent preset's detail key, because Phase 11 will surface
 *    `latestPublishedVersionId` on the preset document.
 */

import { useMutation, useQueryClient } from "@tanstack/react-query";

import { publishParserVersion } from "@/features/parser-config/lib/firestore-parser-versions";
import { parserConfigKeys } from "@/features/parser-config/lib/parser-config.keys";
import type { ParserVersionPublishedSnapshot } from "@/features/parser-config/types/parser-version";

export interface PublishParserVersionInput {
  presetId: string;
  versionId: string;
}

export function usePublishParserVersion(uid: string) {
  const queryClient = useQueryClient();

  return useMutation<ParserVersionPublishedSnapshot, Error, PublishParserVersionInput>({
    mutationFn: ({ presetId, versionId }) => publishParserVersion(presetId, versionId),
    onSuccess: (snapshot, input) => {
      void queryClient.invalidateQueries({
        queryKey: parserConfigKeys.versionsList(uid, input.presetId),
      });
      void queryClient.invalidateQueries({
        queryKey: parserConfigKeys.versionsDetail(uid, input.presetId, snapshot.id),
      });
      void queryClient.invalidateQueries({
        queryKey: parserConfigKeys.presetsDetail(uid, input.presetId),
      });
    },
  });
}
