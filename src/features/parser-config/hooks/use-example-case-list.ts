/**
 * TanStack Query hook for the example cases attached to a single
 * parser version.
 *
 * Disabled until `uid`, `presetId`, and `versionId` are all non-empty.
 */

import { useQuery } from "@tanstack/react-query";

import { listExampleCases } from "@/features/parser-config/lib/firestore-example-cases";
import { parserConfigKeys } from "@/features/parser-config/lib/parser-config.keys";
import type { ExampleCase } from "@/features/parser-config/types/example-case";

export function useExampleCaseList(uid: string, presetId: string, versionId: string) {
  const isEnabled =
    uid.length > 0 && presetId.length > 0 && versionId.length > 0;
  return useQuery<ExampleCase[]>({
    queryKey: isEnabled
      ? parserConfigKeys.exampleCasesList(uid, presetId, versionId)
      : ["parserConfig", "exampleCases", "list", "disabled"],
    queryFn: () => listExampleCases(presetId, versionId),
    enabled: isEnabled,
  });
}
