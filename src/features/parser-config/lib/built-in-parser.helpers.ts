/**
 * Helper functions for the built-in parser registry.
 *
 * These are the only public call sites that UI code should use to
 * detect or execute a built-in parser. Keeping the registry in
 * `built-in-parsers.ts` and the helpers here means the registry stays
 * pure data and the helpers stay free of branching logic on the entry
 * shape.
 */

import { BUILT_IN_PARSERS, builtInParserIdSchema, type BuiltInParserId } from "./built-in-parsers";
import type { ParserResult } from "@/features/parser/types";

/** True when `presetId` is a registered built-in parser. */
export function isBuiltIn(presetId: string): boolean {
  return builtInParserIdSchema.safeParse(presetId).success;
}

/** Returns the registry entry for a built-in parser id.
 *  Throws when the id is not in the registry — callers must check
 *  `isBuiltIn(presetId)` first or be prepared to handle the throw. */
export function getBuiltInParser(presetId: string) {
  if (!isBuiltIn(presetId)) {
    throw new Error(`Unknown built-in parser: ${presetId}`);
  }
  return BUILT_IN_PARSERS[presetId as BuiltInParserId];
}

/** Executes a built-in parser by id. Throws if the id is not in the
 *  registry. */
export function executeBuiltInParser(presetId: string, rawInput: string): ParserResult {
  return getBuiltInParser(presetId).execute(rawInput);
}

/** The closed set of built-in parser ids currently registered. */
export function listBuiltInParserIds(): BuiltInParserId[] {
  return Object.keys(BUILT_IN_PARSERS) as BuiltInParserId[];
}
