/**
 * Barrel re-export for the parser-config TanStack Query hooks.
 *
 * UI components must import from `@/features/parser-config/hooks`
 * rather than reaching into individual files.
 */

export { useParserPresetList } from "./use-parser-preset-list";
export { useParserPresetDetail } from "./use-parser-preset-detail";
export { useSaveParserPreset } from "./use-save-parser-preset";
export type { SaveParserPresetInput } from "./use-save-parser-preset";
export { useDeleteParserPreset } from "./use-delete-parser-preset";

export { useParserVersionList } from "./use-parser-version-list";
export { useParserVersionDetail } from "./use-parser-version-detail";
export { useSaveDraftParserVersion } from "./use-save-draft-parser-version";
export type { SaveDraftParserVersionInput } from "./use-save-draft-parser-version";
export { usePublishParserVersion } from "./use-publish-parser-version";
export type { PublishParserVersionInput } from "./use-publish-parser-version";
export { useDeleteParserVersion } from "./use-delete-parser-version";
export type { DeleteParserVersionInput } from "./use-delete-parser-version";

export { useExampleCaseList } from "./use-example-case-list";
export { useSaveExampleCase } from "./use-save-example-case";
export type { SaveExampleCaseInput } from "./use-save-example-case";
export { useDeleteExampleCase } from "./use-delete-example-case";
export type { DeleteExampleCaseInput } from "./use-delete-example-case";
