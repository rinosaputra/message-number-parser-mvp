/**
 * TanStack Query hook for the current user's parsing-records list.
 *
 * The query key is scoped to `uid` (see `parsingKeys.list`) so a logout +
 * sign-in to a different account never reads from the previous account's
 * cache. Disabled when `uid` is empty so a guest cannot fire a query.
 */

import { useQuery } from "@tanstack/react-query";

import { listCurrentUserParsingRecords } from "@/features/parsing-history/lib/firestore-parsing-records";
import { parsingKeys } from "@/features/parsing-history/lib/parsing-history.keys";
import type { ParsingRecord } from "@/features/parsing-history/types/parsing-record";

export function useParsingHistoryList(uid: string) {
  return useQuery<ParsingRecord[]>({
    queryKey: uid.length > 0 ? parsingKeys.list(uid) : ["parsingRecords", "list", "disabled"],
    queryFn: () => listCurrentUserParsingRecords(),
    enabled: uid.length > 0,
  });
}
