/**
 * Zod schema for the `parser-version` domain.
 *
 * Phase 9 only validates the write boundary (`ParserVersionInput`).
 * Server-managed fields (`userId`, `createdAt`, `updatedAt`, `versionNumber`,
 * `lifecycle`, `publishedAt`) are filled in by the repository in G2 and
 * are not part of the input contract.
 */

import { z } from "zod";

import { outputConfigurationSchema } from "./output-configuration.schema";
import { transformationStepSchema } from "./transformation-step.schema";
import { PARSER_VERSION_LIFECYCLES, type ParserVersionInput } from "./parser-version";

export const parserVersionLifecycleSchema = z.enum(PARSER_VERSION_LIFECYCLES);

export const parserVersionInputSchema = z.object({
  parserPresetId: z.string().min(1),
  label: z.string().min(1),
  steps: z.array(transformationStepSchema),
  outputConfiguration: outputConfigurationSchema.optional(),
}) satisfies z.ZodType<ParserVersionInput>;

export type ParserVersionInputSchema = typeof parserVersionInputSchema;
