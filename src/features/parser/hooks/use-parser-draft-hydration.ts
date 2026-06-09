import { useEffect } from "react";

import { useParserDraftStore } from "@/features/parser/stores/parser-draft.store";

export function useParserDraftHydration(uid: string | null): void {
  useEffect(() => {
    if (uid === null) {
      return;
    }
    void useParserDraftStore.getState().hydrate(uid);
  }, [uid]);
}
