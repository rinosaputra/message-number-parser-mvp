/**
 * TanStack Query hook for a single parser preset by id.
 *
 * Returns `null` from the queryFn when the document is missing or
 * hidden by the security rules. The hook is disabled until both `uid`
 * and `presetId` are non-empty so route-level hydration never fires a
 * query against an empty key.
 */

import { useQuery } from "@tanstack/react-query";

import { getCurrentUserParserPresetById } from "@/features/parser-config/lib/firestore-parser-presets";
import { parserConfigKeys } from "@/features/parser-config/lib/parser-config.keys";
import type { ParserPreset } from "@/features/parser-config/types/parser-preset";

export function useParserPresetDetail(uid: string, presetId: string) {
  const isEnabled = uid.length > 0 && presetId.length > 0;
  return useQuery<ParserPreset | null>({
    queryKey: isEnabled
      ? parserConfigKeys.presetsDetail(uid, presetId)
      : ["parserConfig", "presets", "detail", "disabled"],
    queryFn: () => getCurrentUserParserPresetById(presetId),
    enabled: isEnabled,
  });
}
