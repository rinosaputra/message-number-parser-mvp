/**
 * Zod schema for the `transformation-step` domain.
 *
 * The schema is intentionally narrow: it validates the discriminator
 * (`type`) and the per-step metadata (`id`, `enabled`, `config`). The
 * concrete shape of `config` is filled in by Phase 10 — Phase 9 only
 * requires that the step is representable in a parser-version document.
 */

import { z } from "zod";

import { TRANSFORMATION_STEP_TYPES, type TransformationStep } from "./transformation-step";

export const transformationStepTypeSchema = z.enum(TRANSFORMATION_STEP_TYPES);

export const transformationStepSchema = z.object({
  id: z.string().min(1),
  enabled: z.boolean(),
  type: transformationStepTypeSchema,
  /**
   * Per-primitive configuration. The Phase 9 contract accepts any
   * JSON-serializable value because the concrete schema for each
   * primitive is finalized in Phase 10.
   */
  config: z.unknown(),
}) satisfies z.ZodType<TransformationStep>;

export type TransformationStepSchema = typeof transformationStepSchema;
