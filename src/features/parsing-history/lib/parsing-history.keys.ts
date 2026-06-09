/**
 * Query-key factory for TanStack Query hooks that read or mutate the
 * `parsingRecords` Firestore collection.
 *
 * Scoping keys by `userId` from the start prevents cross-account cache
 * leakage and gives `queryClient.removeQueries()` (called on logout) a
 * stable target.
 *
 * All key tuples are `readonly` to prevent accidental mutation.
 */

/**
 * Root key — the Firestore collection identifier.
 */
export const parsingKeys = {
  all: ["parsingRecords"] as const,

  lists: ["parsingRecords", "list"] as const,

  /**
   * Returns the key tuple for a user-scoped list query.
   * @param uid — Firebase UID; rejected if falsy.
   */
  list(uid: string): readonly ["parsingRecords", "list", string] {
    if (!uid) throw new Error("parsingKeys.list requires a non-empty uid");
    return ["parsingRecords", "list", uid] as const;
  },

  details: ["parsingRecords", "detail"] as const,

  /**
   * Returns the key tuple for a user-scoped detail query.
   * @param uid — Firebase UID.
   * @param id — Firestore document ID.
   */
  detail(uid: string, id: string): readonly ["parsingRecords", "detail", string, string] {
    return ["parsingRecords", "detail", uid, id] as const;
  },
};
