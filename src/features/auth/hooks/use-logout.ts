import { useCallback } from "react";
import { useNavigate } from "react-router-dom";

import { queryClient } from "@/app/query-client";
import { auth } from "@/lib/firebase/firebase-auth";

export function useLogout() {
  const navigate = useNavigate();

  return useCallback(async () => {
    try {
      await auth.signOut();
      queryClient.clear();
      // Clear in-memory parser state once the draft store exists (Phase 4 integration requirement)
    } catch {
      // signOut is best-effort; navigate away regardless
    } finally {
      navigate("/login", { replace: true });
    }
  }, [navigate]);
}
