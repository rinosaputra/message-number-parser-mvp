/**
 * Build a sensible default title for a saved parsing record.
 *
 * Format: `"{code} — {yyyy-MM-dd HH:mm}"`. When `code` is empty or
 * whitespace-only, an empty string is returned so the input is left empty
 * and the browser placeholder is visible.
 */

import { format } from "date-fns";

export function useDefaultParsingTitle(code: string, now: Date = new Date()): string {
  const trimmed = code.trim();
  if (trimmed.length === 0) {
    return "";
  }
  return `${trimmed} — ${format(now, "yyyy-MM-dd HH:mm")}`;
}
