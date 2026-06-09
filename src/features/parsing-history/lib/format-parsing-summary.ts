/**
 * Format a parsing-summary projection into a single human-readable line.
 *
 * Example: "Code H1 · 12 rows · 13 groups · 93 items · 395 total".
 * The warnings count is intentionally omitted so the summary line stays
 * concise; it is surfaced elsewhere when relevant.
 */

import type { ParsingRecordSummary } from "@/features/parsing-history/types/parsing-record";

export function formatParsingSummary(
  summary: Pick<
    ParsingRecordSummary,
    "code" | "sourceRows" | "extractedGroups" | "atomicItems" | "totalQuantity"
  >,
): string {
  return `Code ${summary.code} · ${summary.sourceRows} row${summary.sourceRows === 1 ? "" : "s"} · ${summary.extractedGroups} group${summary.extractedGroups === 1 ? "" : "s"} · ${summary.atomicItems} item${summary.atomicItems === 1 ? "" : "s"} · ${summary.totalQuantity} total`;
}
