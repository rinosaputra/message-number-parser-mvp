/**
 * TanStack Query hook for a single parser version by id.
 *
 * Disabled until `uid`, `presetId`, and `versionId` are all non-empty.
 */

import { useQuery } from "@tanstack/react-query";

import { getCurrentUserParserVersionById } from "@/features/parser-config/lib/firestore-parser-versions";
import { parserConfigKeys } from "@/features/parser-config/lib/parser-config.keys";
import type { ParserVersion } from "@/features/parser-config/types/parser-version";

export function useParserVersionDetail(
  uid: string,
  presetId: string,
  versionId: string,
) {
  const isEnabled =
    uid.length > 0 && presetId.length > 0 && versionId.length > 0;
  return useQuery<ParserVersion | null>({
    queryKey: isEnabled
      ? parserConfigKeys.versionsDetail(uid, presetId, versionId)
      : ["parserConfig", "versions", "detail", "disabled"],
    queryFn: () => getCurrentUserParserVersionById(presetId, versionId),
    enabled: isEnabled,
  });
}
