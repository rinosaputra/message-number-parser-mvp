/**
 * Zod schema for the `output-configuration` domain.
 *
 * Phase 9 stores the Phase 11.5 stub shape so parser-version documents
 * have a stable output-configuration field. The builder UI is added in
 * Phase 11.5; this schema is the contract.
 */

import { z } from "zod";

import type { OutputConfiguration } from "./output-configuration";

const tableColumnTypeSchema = z.enum([
  "text",
  "number",
  "badge",
  "badgeList",
  "boolean",
  "date",
  "json",
]);

const tableCellAlignmentSchema = z.enum(["left", "center", "right"]);

const tableDensitySchema = z.enum(["compact", "comfortable"]);

const tableColumnConfigurationSchema = z.object({
  id: z.string().min(1),
  sourcePath: z.string().min(1),
  label: z.string().min(1),
  type: tableColumnTypeSchema,
  alignment: tableCellAlignmentSchema.optional(),
  width: z.number().int().positive().optional(),
  hidden: z.boolean().optional(),
  sortable: z.boolean().optional(),
  mobileHidden: z.boolean().optional(),
});

const outputTableSortSchema = z.object({
  columnId: z.string().min(1),
  direction: z.enum(["asc", "desc"]),
});

const outputTableConfigurationSchema = z.object({
  columns: z.array(tableColumnConfigurationSchema),
  defaultSort: z.array(outputTableSortSchema).optional(),
  density: tableDensitySchema.optional(),
  showRowNumber: z.boolean().optional(),
});

const summaryCardAggregationSchema = z.object({
  columnId: z.string().min(1),
  function: z.enum(["count", "sum", "min", "max", "average"]),
  label: z.string().min(1),
});

export const outputConfigurationSchema = z.object({
  table: outputTableConfigurationSchema,
  summaryCards: z.array(summaryCardAggregationSchema).optional(),
}) satisfies z.ZodType<OutputConfiguration>;

export type OutputConfigurationSchema = typeof outputConfigurationSchema;
