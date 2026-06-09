/**
 * Output-configuration domain for the parser-configuration feature.
 *
 * This module stubs the table-presentation and summary-card contracts that
 * the Table UI Builder (Phase 11.5) will fill in. Phase 9 stores the empty
 * default so that parser-version documents have a stable shape.
 */

export type TableColumnType =
  | "text"
  | "number"
  | "badge"
  | "badgeList"
  | "boolean"
  | "date"
  | "json";

export type TableCellAlignment = "left" | "center" | "right";

export type TableDensity = "compact" | "comfortable";

export interface OutputTableSort {
  /** The `id` of the TableColumnConfiguration to sort on. */
  columnId: string;
  /** `asc` or `desc`. Default `asc`. */
  direction: "asc" | "desc";
}

export interface OutputTableConfiguration {
  columns: TableColumnConfiguration[];
  defaultSort?: OutputTableSort[];
  density?: TableDensity;
  showRowNumber?: boolean;
}

export interface TableColumnConfiguration {
  id: string;
  /** Dot-separated path into a structured row, e.g. `value` or `breakdown[0]`. */
  sourcePath: string;
  label: string;
  type: TableColumnType;
  alignment?: TableCellAlignment;
  /** Fixed pixel width. */
  width?: number;
  /** Column is hidden by default. */
  hidden?: boolean;
  /** Table supports sorting on this column. */
  sortable?: boolean;
  /** Column is hidden on mobile by default. */
  mobileHidden?: boolean;
}

export interface SummaryCardAggregation {
  /** The `id` of the TableColumnConfiguration to aggregate. */
  columnId: string;
  /** Aggregation function. */
  function: "count" | "sum" | "min" | "max" | "average";
  /** User-facing label for the rendered card. */
  label: string;
}

export interface OutputConfiguration {
  table: OutputTableConfiguration;
  summaryCards?: SummaryCardAggregation[];
}
