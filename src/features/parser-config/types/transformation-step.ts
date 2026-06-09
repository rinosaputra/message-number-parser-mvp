/**
 * Transformation-step domain for the parser-configuration feature.
 *
 * A transformation step is the smallest unit of work in a parser version
 * (Phase 10+). The shape here is intentionally narrow in Phase 9: it has
 * to be representable and Zod-validatable, but the runtime execution
 * config for each primitive is filled in by Phase 10.
 */

/** All transformation-step primitive types planned for the MVP. */
export const TRANSFORMATION_STEP_TYPES = [
  "SPLIT_ONCE",
  "SPLIT",
  "MATCH_ALL",
  "REPLACE_ALL",
  "TRIM",
  "FILTER_EMPTY",
  "TO_NUMBER",
  "DEFAULT_VALUE",
  "VALIDATE_REGEX",
  "FLATTEN_ITEMS",
  "GROUP_BY",
  "SUM",
  "SORT",
] as const;

export type TransformationStepType = (typeof TRANSFORMATION_STEP_TYPES)[number];

/**
 * Stable client-side identifier for a step inside an ordered pipeline.
 * `id` is not the document id — it is the per-step handle that the builder
 * UI uses to reorder, disable, and reference a step.
 */
export interface TransformationStepBase {
  id: string;
  /** When `false`, the executor skips this step. Default `true` at execution. */
  enabled: boolean;
  /**
   * Per-primitive configuration. Phase 9 keeps the shape loose (`unknown`)
   * because the concrete config for each primitive is finalized in
   * Phase 10. The Zod schema accepts any JSON-serializable value here
   * so Phase 9 does not paint Phase 10 into a corner.
   */
  config: unknown;
}

/**
 * A transformation step is a discriminated union by `type`. The
 * `TransformationStep` value type is exported from the schema module so
 * that downstream code can import the Zod-inferred type rather than
 * redeclaring the union.
 */
export interface TransformationStep extends TransformationStepBase {
  type: TransformationStepType;
}
