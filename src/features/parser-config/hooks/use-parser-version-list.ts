/**
 * TanStack Query hook for the current user's parser versions scoped
 * to a single parser preset.
 *
 * Disabled until both `uid` and `presetId` are non-empty.
 */

import { useQuery } from "@tanstack/react-query";

import { listCurrentUserParserVersions } from "@/features/parser-config/lib/firestore-parser-versions";
import { parserConfigKeys } from "@/features/parser-config/lib/parser-config.keys";
import type { ParserVersion } from "@/features/parser-config/types/parser-version";

export function useParserVersionList(uid: string, presetId: string) {
  const isEnabled = uid.length > 0 && presetId.length > 0;
  return useQuery<ParserVersion[]>({
    queryKey: isEnabled
      ? parserConfigKeys.versionsList(uid, presetId)
      : ["parserConfig", "versions", "list", "disabled"],
    queryFn: () => listCurrentUserParserVersions(presetId),
    enabled: isEnabled,
  });
}
