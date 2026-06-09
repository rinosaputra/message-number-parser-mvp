/** A single atomic item (e.g. "07", "42"). Always a string — never converted to number. */
export type ParserAtomicItem = string;

/** A group of items extracted from one raw row (e.g. a number like "30" with its breakdown). */
export interface ParserExtractedGroup {
  /** Exact-string value. Leading zeros preserved (e.g. "07" !== "7"). */
  value: string;
  /** Quantity breakdown (e.g. [3, 4] for "30x3" then "30x4"). */
  breakdown: number[];
  /** Sum of the breakdown array. */
  quantity: number;
}

/** One trace entry per source row. */
export interface ParserTraceEntry {
  /** Zero-based row index. */
  rowIndex: number;
  /** Original raw row string. */
  rawRow: string;
  /** Groups extracted from this row. */
  groups: string[];
  /** Warnings or errors that prevented this row from contributing to aggregatedRows. */
  error?: string;
}

/** Summary counts the UI renders on summary cards. */
export interface ParserSummary {
  code: string;
  sourceRows: number;
  extractedGroups: number;
  atomicItems: number;
  totalQuantity: number;
  warnings: number;
}

/** A validation error produced during parsing. */
export interface ParserValidationError {
  code: "missing-equals" | "alphabetic-item";
  message: string;
}

/** Full result returned by parseNumberMessage. */
export interface ParserResult {
  /** The parsed code (part before the first `=`). */
  code: string;
  /** All groups across all rows. */
  rawGroups: ParserExtractedGroup[];
  /** Aggregated rows (duplicates merged, quantities summed). */
  aggregatedRows: ParserExtractedGroup[];
  /** One trace entry per source row. */
  trace: ParserTraceEntry[];
  /** Summary counts for the UI. */
  summary: ParserSummary;
  /** Validation errors that prevented the parse from succeeding fully. */
  errors: ParserValidationError[];
}
