/**
 * Query-key factory for TanStack Query hooks that read or mutate the
 * `parserPresets` collection and its nested sub-collections.
 *
 * Mirrors the structure of `parsing-history.keys.ts`:
 *  - all keys are scoped by `userId` (Firebase UID) to prevent
 *    cross-account cache leakage on logout + sign-in;
 *  - all key tuples are `readonly` to prevent accidental mutation;
 *  - factory functions throw on empty inputs so a key is never
 *    constructed with an empty uid or id.
 *
 * Nested scopes (`versions`, `exampleCases`) include every parent id
 * in the key path so the same TanStack Query client can serve multiple
 * presets without colliding on the same `(uid, presetId)` key.
 */

const ROOT = "parserConfig";

/**
 * Root key — the parser-config feature namespace.
 */
export const parserConfigKeys = {
  all: [ROOT] as const,

  presets: [ROOT, "presets"] as const,

  /**
   * Returns the key tuple for a user-scoped parser-preset list query.
   * @param uid — Firebase UID; rejected if falsy.
   */
  presetsList(uid: string): readonly [typeof ROOT, "presets", "list", string] {
    if (!uid) throw new Error("parserConfigKeys.presetsList requires a non-empty uid");
    return [ROOT, "presets", "list", uid] as const;
  },

  /**
   * Returns the key tuple for a user-scoped parser-preset detail query.
   * @param uid — Firebase UID; rejected if falsy.
   * @param presetId — Firestore document id; rejected if falsy.
   */
  presetsDetail(
    uid: string,
    presetId: string,
  ): readonly [typeof ROOT, "presets", "detail", string, string] {
    if (!uid) throw new Error("parserConfigKeys.presetsDetail requires a non-empty uid");
    if (!presetId)
      throw new Error("parserConfigKeys.presetsDetail requires a non-empty presetId");
    return [ROOT, "presets", "detail", uid, presetId] as const;
  },

  versions: [ROOT, "versions"] as const,

  /**
   * Returns the key tuple for a parser-version list query scoped to a
   * single preset.
   * @param uid — Firebase UID; rejected if falsy.
   * @param presetId — Owning parser preset id; rejected if falsy.
   */
  versionsList(
    uid: string,
    presetId: string,
  ): readonly [typeof ROOT, "versions", "list", string, string] {
    if (!uid) throw new Error("parserConfigKeys.versionsList requires a non-empty uid");
    if (!presetId)
      throw new Error("parserConfigKeys.versionsList requires a non-empty presetId");
    return [ROOT, "versions", "list", uid, presetId] as const;
  },

  /**
   * Returns the key tuple for a parser-version detail query.
   * @param uid — Firebase UID; rejected if falsy.
   * @param presetId — Owning parser preset id; rejected if falsy.
   * @param versionId — Firestore document id; rejected if falsy.
   */
  versionsDetail(
    uid: string,
    presetId: string,
    versionId: string,
  ): readonly [typeof ROOT, "versions", "detail", string, string, string] {
    if (!uid) throw new Error("parserConfigKeys.versionsDetail requires a non-empty uid");
    if (!presetId)
      throw new Error("parserConfigKeys.versionsDetail requires a non-empty presetId");
    if (!versionId)
      throw new Error("parserConfigKeys.versionsDetail requires a non-empty versionId");
    return [ROOT, "versions", "detail", uid, presetId, versionId] as const;
  },

  exampleCases: [ROOT, "exampleCases"] as const,

  /**
   * Returns the key tuple for an example-case list query scoped to a
   * single parser version.
   * @param uid — Firebase UID; rejected if falsy.
   * @param presetId — Owning parser preset id; rejected if falsy.
   * @param versionId — Owning parser version id; rejected if falsy.
   */
  exampleCasesList(
    uid: string,
    presetId: string,
    versionId: string,
  ): readonly [typeof ROOT, "exampleCases", "list", string, string, string] {
    if (!uid) throw new Error("parserConfigKeys.exampleCasesList requires a non-empty uid");
    if (!presetId)
      throw new Error("parserConfigKeys.exampleCasesList requires a non-empty presetId");
    if (!versionId)
      throw new Error("parserConfigKeys.exampleCasesList requires a non-empty versionId");
    return [ROOT, "exampleCases", "list", uid, presetId, versionId] as const;
  },
};
