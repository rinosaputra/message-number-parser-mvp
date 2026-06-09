/**
 * useDeleteParsingRecordWithRedirect
 *
 * Thin wrapper around `useDeleteParsingRecord` that also redirects the
 * user to `/history` after a successful delete. Centralising the
 * navigation here keeps the page component free of `useNavigate` so it
 * can stay declarative.
 */

import { useCallback } from "react";
import { useNavigate } from "react-router-dom";

import { useDeleteParsingRecord } from "@/features/parsing-history/hooks/use-delete-parsing-record";

export function useDeleteParsingRecordWithRedirect(uid: string) {
  const navigate = useNavigate();
  const mutation = useDeleteParsingRecord(uid);

  const deleteAndRedirect = useCallback(
    (parsingId: string) => {
      mutation.mutate(parsingId, {
        onSuccess: () => {
          navigate("/history");
        },
      });
    },
    [mutation, navigate],
  );

  return { ...mutation, deleteAndRedirect };
}
