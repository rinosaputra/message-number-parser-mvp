/**
 * TanStack Query mutation hook for creating or renaming a parser
 * preset.
 *
 * The input shape carries an optional `id`:
 *  - When `id` is omitted, a new preset is created.
 *  - When `id` is provided, the existing preset is renamed.
 *
 * On success, the preset list query is invalidated. When `id` is
 * provided, the matching detail key is also invalidated so an open
 * detail page re-fetches the renamed record.
 */

import { useMutation, useQueryClient } from "@tanstack/react-query";

import { createParserPreset, renameParserPreset } from "@/features/parser-config/lib/firestore-parser-presets";
import { parserConfigKeys } from "@/features/parser-config/lib/parser-config.keys";
import type {
  ParserPreset,
  ParserPresetInput,
} from "@/features/parser-config/types/parser-preset";

export interface SaveParserPresetInput {
  /** Existing preset id when renaming; omitted when creating. */
  id?: string;
  /** New name (used for both create and rename). */
  name: string;
  /** Optional description. */
  description?: string;
}

export function useSaveParserPreset(uid: string) {
  const queryClient = useQueryClient();

  return useMutation<ParserPreset | void, Error, SaveParserPresetInput>({
    mutationFn: (input) => {
      if (input.id !== undefined) {
        return renameParserPreset(input.id, input.name).then(() => undefined);
      }
      const createInput: ParserPresetInput = {
        name: input.name,
        ...(input.description !== undefined ? { description: input.description } : {}),
        builtIn: false,
      };
      return createParserPreset(createInput);
    },
    onSuccess: (_data, input) => {
      void queryClient.invalidateQueries({ queryKey: parserConfigKeys.presetsList(uid) });
      if (input.id !== undefined) {
        void queryClient.invalidateQueries({
          queryKey: parserConfigKeys.presetsDetail(uid, input.id),
        });
      }
    },
  });
}
