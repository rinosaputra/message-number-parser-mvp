/**
 * TanStack Query mutation hook for creating or patching an example
 * case on a parser version.
 *
 * The input shape carries an optional `caseId`:
 *  - When `caseId` is omitted, a new case is created.
 *  - When `caseId` is provided, the existing case is patched.
 *
 * On success, the example-cases list query for the owning version is
 * invalidated.
 */

import { useMutation, useQueryClient } from "@tanstack/react-query";

import {
  addExampleCase,
  updateExampleCase,
} from "@/features/parser-config/lib/firestore-example-cases";
import { parserConfigKeys } from "@/features/parser-config/lib/parser-config.keys";
import type {
  ExampleCase,
  ExampleCaseInput,
} from "@/features/parser-config/types/example-case";

export interface SaveExampleCaseInput extends ExampleCaseInput {
  presetId: string;
  versionId: string;
  caseId?: string;
}

export function useSaveExampleCase(uid: string) {
  const queryClient = useQueryClient();

  return useMutation<ExampleCase | void, Error, SaveExampleCaseInput>({
    mutationFn: (input) => {
      const { presetId, versionId, caseId, ...rest } = input;
      if (caseId !== undefined) {
        return updateExampleCase(presetId, versionId, caseId, rest).then(() => undefined);
      }
      return addExampleCase(presetId, versionId, rest);
    },
    onSuccess: (_data, input) => {
      void queryClient.invalidateQueries({
        queryKey: parserConfigKeys.exampleCasesList(uid, input.presetId, input.versionId),
      });
    },
  });
}
