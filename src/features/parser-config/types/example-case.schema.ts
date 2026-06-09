/**
 * Zod schema for the `example-case` domain.
 *
 * Phase 9 only validates the write boundary (`ExampleCaseInput`).
 * Server-managed fields (`userId`, `createdAt`, `updatedAt`) are filled
 * in by the repository in G2.
 */

import { z } from "zod";

import type { ExampleCaseInput } from "./example-case";

const expectedRowSchema = z.object({
  value: z.string(),
  breakdown: z.array(z.number()),
  quantity: z.number(),
});

export const exampleCaseInputSchema = z.object({
  name: z.string().min(1),
  rawInput: z.string().min(1),
  expectedAggregatedRows: z.array(expectedRowSchema),
  expectedAtomicItems: z.number().optional(),
  expectedTotalQuantity: z.number().optional(),
}) satisfies z.ZodType<ExampleCaseInput>;

export type ExampleCaseInputSchema = typeof exampleCaseInputSchema;
