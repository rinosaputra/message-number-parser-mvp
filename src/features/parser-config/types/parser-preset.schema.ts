/**
 * Zod schema for the `parser-preset` domain.
 *
 * Phase 9 only validates the write boundary (`ParserPresetInput`).
 * Server-managed fields (`userId`, `createdAt`, `updatedAt`,
 * `currentDraftVersionId`, `latestPublishedVersionId`) are filled in by
 * the repository in G2 and are not part of the input contract.
 */

import { z } from "zod";

import type { ParserPresetInput } from "./parser-preset";

export const parserPresetInputSchema = z.object({
  name: z.string().min(1),
  description: z.string().optional(),
  builtIn: z.boolean(),
}) satisfies z.ZodType<ParserPresetInput>;

export type ParserPresetInputSchema = typeof parserPresetInputSchema;
