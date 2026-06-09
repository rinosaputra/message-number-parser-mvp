import { useCallback } from "react";

import { useParserDraftStore } from "@/features/parser/stores/parser-draft.store";

export function useClearLocalDraft(): () => Promise<void> {
  return useCallback(async () => {
    await useParserDraftStore.getState().clearDraft();
  }, []);
}
