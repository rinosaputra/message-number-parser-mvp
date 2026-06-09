import type {
  ParserExtractedGroup,
  ParserResult,
  ParserSummary,
  ParserTraceEntry,
  ParserValidationError,
} from "../types";

/** Split the raw input on the first `=` only. */
function splitCodeAndPayload(rawInput: string): { code: string; payload: string } | null {
  const idx = rawInput.indexOf("=");
  if (idx === -1) return null;
  return { code: rawInput.slice(0, idx).trim(), payload: rawInput.slice(idx + 1) };
}

/** Split payload on newline, drop empty rows. */
function splitRows(payload: string): string[] {
  return payload
    .split(/\r?\n/)
    .map((row) => row.trim())
    .filter((row) => row.length > 0);
}

/** Collapse repeated runs of the same separator (`.` or `,`) to a single instance. */
function normalizeItem(token: string): string {
  return token.replace(/\.{2,}/g, ".").replace(/,{2,}/g, ",");
}

/** True if the value is a numeric item (digits, optional dots/commas, must contain a digit). */
function isNumericItem(value: string): boolean {
  return /^[0-9.,]+$/.test(value) && /\d/.test(value);
}

/** Strip trailing punctuation and parse the quantity as a number. Returns null if invalid. */
function parseQuantity(token: string): number | null {
  const cleaned = token.replace(/[.,;:!?\s]+$/, "");
  if (!/^\d+$/.test(cleaned)) return null;
  const n = Number(cleaned);
  return Number.isFinite(n) ? n : null;
}

/** Extract groups from a single row. Tokens like `30x3` or `40*2` or `30x3.` are valid.
 *  Multi-token patterns like `abc x 3` (value, separator, quantity separated by whitespace)
 *  are also accepted; in that case the value is checked for numeric content. */
function extractGroupsFromRow(row: string): {
  groups: ParserExtractedGroup[];
  hadAlphabetic: boolean;
} {
  const tokens = row.split(/\s+/).filter((t) => t.length > 0);
  const groups: ParserExtractedGroup[] = [];
  let hadAlphabetic = false;

  for (let i = 0; i < tokens.length; i++) {
    const token = tokens[i];
    const inline = token.match(/^(.+?)([x*])(.+)$/);
    if (inline) {
      const value = normalizeItem(inline[1]);
      const qty = parseQuantity(inline[3]);
      if (qty === null) continue;
      if (!isNumericItem(value)) {
        hadAlphabetic = true;
        continue;
      }
      groups.push({ value, breakdown: [qty], quantity: qty });
      continue;
    }
    // Multi-token form: `value sep quantity` across three whitespace tokens.
    if (i + 2 < tokens.length && (tokens[i + 1] === "x" || tokens[i + 1] === "*")) {
      const value = normalizeItem(tokens[i]);
      const qty = parseQuantity(tokens[i + 2]);
      if (qty === null) continue;
      if (!isNumericItem(value)) {
        hadAlphabetic = true;
        i += 2;
        continue;
      }
      groups.push({ value, breakdown: [qty], quantity: qty });
      i += 2;
    }
  }
  return { groups, hadAlphabetic };
}

/** Aggregate groups by exact-string value, summing quantities and concatenating breakdowns. */
function aggregateGroups(groups: ParserExtractedGroup[]): ParserExtractedGroup[] {
  const map = new Map<string, number[]>();
  for (const g of groups) {
    const list = map.get(g.value) ?? [];
    list.push(...g.breakdown);
    map.set(g.value, list);
  }
  return [...map.entries()].map(([value, breakdown]) => ({
    value,
    breakdown,
    quantity: breakdown.reduce((acc, n) => acc + n, 0),
  }));
}

/** Natural sort: compare digit runs numerically, non-digit runs lexicographically. */
function naturalCompare(a: string, b: string): number {
  const re = /(\d+)|(\D+)/g;
  const aParts = a.match(re) ?? [];
  const bParts = b.match(re) ?? [];
  const len = Math.max(aParts.length, bParts.length);
  for (let i = 0; i < len; i++) {
    const ap = aParts[i] ?? "";
    const bp = bParts[i] ?? "";
    const an = Number(ap);
    const bn = Number(bp);
    if (Number.isFinite(an) && Number.isFinite(bn)) {
      if (an !== bn) return an - bn;
    } else if (ap !== bp) {
      return ap < bp ? -1 : 1;
    }
  }
  return 0;
}

/** Build the summary card counts. */
function buildSummary(
  code: string,
  sourceRows: number,
  rawGroups: ParserExtractedGroup[],
  aggregated: ParserExtractedGroup[],
  extractedGroups: number,
): ParserSummary {
  const atomicItems = rawGroups.reduce((acc, g) => acc + g.breakdown.length, 0);
  const totalQuantity = aggregated.reduce((acc, g) => acc + g.quantity, 0);
  return {
    code,
    sourceRows,
    extractedGroups,
    atomicItems,
    totalQuantity,
    warnings: 0,
  };
}

/** Parse a raw input string into a full ParserResult. Pure, side-effect free. */
export function parseNumberMessage(rawInput: string): ParserResult {
  const errors: ParserValidationError[] = [];
  const split = splitCodeAndPayload(rawInput);
  if (split === null) {
    errors.push({
      code: "missing-equals",
      message: "Input must contain '=' separating the code from the payload.",
    });
    return {
      code: "",
      rawGroups: [],
      aggregatedRows: [],
      trace: [],
      summary: {
        code: "",
        sourceRows: 0,
        extractedGroups: 0,
        atomicItems: 0,
        totalQuantity: 0,
        warnings: 0,
      },
      errors,
    };
  }

  const { code, payload } = split;
  const rows = splitRows(payload);
  const rawGroups: ParserExtractedGroup[] = [];
  const trace: ParserTraceEntry[] = [];
  let extractedGroups = 0;

  for (let i = 0; i < rows.length; i++) {
    const row = rows[i];
    const { groups, hadAlphabetic } = extractGroupsFromRow(row);
    const traceEntry: ParserTraceEntry = {
      rowIndex: i,
      rawRow: row,
      groups: groups.map((g) => g.value),
    };
    if (hadAlphabetic) {
      traceEntry.error = "alphabetic-item";
      errors.push({
        code: "alphabetic-item",
        message: `Row ${i + 1} contains a non-numeric item and was excluded.`,
      });
    }
    trace.push(traceEntry);
    rawGroups.push(...groups);
    extractedGroups += new Set(groups.map((g) => g.value)).size;
  }

  const aggregatedRows = aggregateGroups(rawGroups).sort((a, b) =>
    naturalCompare(a.value, b.value),
  );
  const summary = buildSummary(code, rows.length, rawGroups, aggregatedRows, extractedGroups);

  return { code, rawGroups, aggregatedRows, trace, summary, errors };
}
