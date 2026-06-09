import { useCallback } from "react";
import { useNavigate } from "react-router-dom";

import { queryClient } from "@/app/query-client";
import { auth } from "@/lib/firebase/firebase-auth";
import { useParserDraftStore } from "@/features/parser/stores/parser-draft.store";

export function useLogout() {
  const navigate = useNavigate();

  return useCallback(async () => {
    try {
      await auth.signOut();
    } catch {
      // signOut is best-effort; local state is still cleared below
    } finally {
      queryClient.clear();
      useParserDraftStore.getState().reset();
      navigate("/login", { replace: true });
    }
  }, [navigate]);
}
