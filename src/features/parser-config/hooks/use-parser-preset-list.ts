/**
 * TanStack Query hook for the current user's parser-preset list.
 *
 * The query key is scoped to `uid` (see `parserConfigKeys.presetsList`)
 * so a logout + sign-in to a different account never reads from the
 * previous account's cache. Disabled when `uid` is empty so a guest
 * cannot fire a query.
 */

import { useQuery } from "@tanstack/react-query";

import { listCurrentUserParserPresets } from "@/features/parser-config/lib/firestore-parser-presets";
import { parserConfigKeys } from "@/features/parser-config/lib/parser-config.keys";
import type { ParserPreset } from "@/features/parser-config/types/parser-preset";

export function useParserPresetList(uid: string) {
  return useQuery<ParserPreset[]>({
    queryKey:
      uid.length > 0
        ? parserConfigKeys.presetsList(uid)
        : ["parserConfig", "presets", "list", "disabled"],
    queryFn: () => listCurrentUserParserPresets(),
    enabled: uid.length > 0,
  });
}
