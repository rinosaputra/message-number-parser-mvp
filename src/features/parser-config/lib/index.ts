/**
 * Barrel re-export for the parser-configuration Firestore repositories.
 *
 * The repository is the **only** place in the parser-config feature that
 * imports `firebase/firestore`. UI components and hooks must go through
 * this barrel.
 */

export {
  addExampleCase,
  deleteExampleCase,
  listExampleCases,
  updateExampleCase,
} from "./firestore-example-cases";

export {
  createParserPreset,
  deleteCurrentUserParserPreset,
  getCurrentUserParserPresetById,
  listCurrentUserParserPresets,
  renameParserPreset,
} from "./firestore-parser-presets";

export {
  createDraftParserVersion,
  deleteParserVersion,
  getCurrentUserParserVersionById,
  listCurrentUserParserVersions,
  publishParserVersion,
  updateDraftParserVersion,
} from "./firestore-parser-versions";

export { FirestoreAuthError, PublishedVersionImmutableError } from "./parser-config.errors";
export { parserConfigKeys } from "./parser-config.keys";

export {
  BUILT_IN_PARSERS,
  H1_DEFAULT_OUTPUT_CONFIGURATION,
  builtInParserIdSchema,
  type BuiltInParserId,
} from "./built-in-parsers";
export {
  executeBuiltInParser,
  getBuiltInParser,
  isBuiltIn,
  listBuiltInParserIds,
} from "./built-in-parser.helpers";
