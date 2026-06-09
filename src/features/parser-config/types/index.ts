/**
 * Barrel re-export for the parser-configuration types module.
 *
 * Re-exports the typed interfaces from the `.ts` files and the Zod
 * schemas from the `.schema.ts` files. UI layers, hooks, and
 * repositories should import from `@/features/parser-config/types`
 * rather than reaching into individual files.
 */

export type {
  OutputConfiguration,
  OutputTableConfiguration,
  OutputTableSort,
  SummaryCardAggregation,
  TableCellAlignment,
  TableColumnConfiguration,
  TableColumnType,
  TableDensity,
} from "./output-configuration";
export {
  outputConfigurationSchema,
  type OutputConfigurationSchema,
} from "./output-configuration.schema";

export {
  PARSER_VERSION_LIFECYCLES,
  type ParserVersion,
  type ParserVersionDocument,
  type ParserVersionInput,
  type ParserVersionLifecycle,
  type ParserVersionPublishedSnapshot,
} from "./parser-version";
export {
  parserVersionInputSchema,
  parserVersionLifecycleSchema,
  type ParserVersionInputSchema,
} from "./parser-version.schema";

export {
  TRANSFORMATION_STEP_TYPES,
  type TransformationStep,
  type TransformationStepBase,
  type TransformationStepType,
} from "./transformation-step";
export {
  transformationStepSchema,
  transformationStepTypeSchema,
  type TransformationStepSchema,
} from "./transformation-step.schema";

export type { ExampleCase, ExampleCaseDocument, ExampleCaseInput } from "./example-case";
export { exampleCaseInputSchema, type ExampleCaseInputSchema } from "./example-case.schema";

export type { ParserPreset, ParserPresetDocument, ParserPresetInput } from "./parser-preset";
export { parserPresetInputSchema, type ParserPresetInputSchema } from "./parser-preset.schema";
