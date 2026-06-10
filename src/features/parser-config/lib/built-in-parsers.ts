/**
 * Built-in parser registry.
 *
 * A built-in parser is a parser that ships with the application and is
 * always available to every user without being stored in Firestore. The
 * `builtIn: true` flag on a `ParserPresetDocument` is reserved for
 * server-seeded records; the in-memory registry here is the *runtime*
 * source of truth for built-in executors that the user-facing pages
 * (currently `/parsing/new`) call.
 *
 * The existing H1 parser (`parseNumberMessage`) becomes the only
 * built-in entry point. Phase 11 will add a UI to pick between a
 * built-in parser and a user-published parser version, and at that
 * point more entries can be added to this registry.
 *
 * Rules note: built-in presets cannot be created or mutated by clients
 * — see `firestore.rules` for the `builtIn: true` write path. This
 * in-memory registry is independent of the Firestore record shape; the
 * same `id` is used as the lookup key here and as the `parserPresetId`
 * in a server-seeded Firestore row.
 */

import { z } from "zod";

import type { OutputConfiguration } from "../types";
import { DEFAULT_H1_SAMPLE } from "@/features/parser/constants";
import { parseNumberMessage } from "@/features/parser/lib/parse-number-message";
import type { ParserResult } from "@/features/parser/types";

/** A Zod literal for the closed set of built-in parser ids.
 *
 * Open for future additions, but **do not** pre-declare ids that are
 * not yet implemented. The type is derived from the registry, not
 * hard-coded separately. */
export const builtInParserIdSchema = z.literal("h1");

/** The current set of built-in parser ids. */
export type BuiltInParserId = z.infer<typeof builtInParserIdSchema>;

/** Default `OutputConfiguration` for the H1 built-in parser. The shape
 *  mirrors the existing parser summary cards and Table / Raw Groups /
 *  JSON / Trace tabs. */
export const H1_DEFAULT_OUTPUT_CONFIGURATION: OutputConfiguration = {
  table: {
    columns: [
      {
        id: "value",
        sourcePath: "value",
        label: "Value",
        type: "text",
      },
      {
        id: "breakdown",
        sourcePath: "breakdown",
        label: "Breakdown",
        type: "text",
      },
      {
        id: "quantity",
        sourcePath: "quantity",
        label: "Quantity",
        type: "number",
        alignment: "right",
      },
    ],
    defaultSort: [{ columnId: "value", direction: "asc" }],
    density: "comfortable",
    showRowNumber: false,
  },
  summaryCards: [
    { columnId: "value", function: "count", label: "Extracted groups" },
    { columnId: "value", function: "count", label: "Atomic items" },
    { columnId: "quantity", function: "sum", label: "Total quantity" },
  ],
};

interface BuiltInParserEntry {
  id: BuiltInParserId;
  displayName: string;
  description: string;
  /** Default input that pre-fills the parser input card. */
  defaultSample: string;
  /** Pure executor. Receives the raw input, returns a `ParserResult`. */
  execute: (rawInput: string) => ParserResult;
  /** The default `OutputConfiguration` baked into a published version. */
  defaultOutputConfiguration: OutputConfiguration;
}

/** Registry of built-in parsers keyed by id. The shape mirrors what a
 *  server-seeded `ParserPresetDocument` with `builtIn: true` would
 *  carry, so Phase 11 can swap a built-in entry for a Firestore-backed
 *  user-published version without changing the call site. */
export const BUILT_IN_PARSERS: Record<BuiltInParserId, BuiltInParserEntry> = {
  h1: {
    id: "h1",
    displayName: "H1 — Number groups",
    description:
      "Default H1 parser. Splits on the first '=', groups numeric items separated by 'x' or '*', and aggregates duplicates.",
    defaultSample: DEFAULT_H1_SAMPLE,
    execute: parseNumberMessage,
    defaultOutputConfiguration: H1_DEFAULT_OUTPUT_CONFIGURATION,
  },
};
