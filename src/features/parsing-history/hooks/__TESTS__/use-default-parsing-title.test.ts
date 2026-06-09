import { renderHook } from "@testing-library/react";
import { format } from "date-fns";
import { describe, expect, it } from "vitest";

import { useDefaultParsingTitle } from "@/features/parsing-history/hooks/use-default-parsing-title";

describe("useDefaultParsingTitle", () => {
  it("returns '${code} — ${format(date, yyyy-MM-dd HH:mm)}' for a normal code", () => {
    const date = new Date("2026-06-09T12:34:00Z");
    const { result } = renderHook(() => useDefaultParsingTitle("H1", date));
    expect(result.current).toBe(`H1 — ${format(date, "yyyy-MM-dd HH:mm")}`);
  });

  it("returns an empty string when the code is empty", () => {
    const date = new Date("2026-06-09T12:34:00Z");
    const { result } = renderHook(() => useDefaultParsingTitle("", date));
    expect(result.current).toBe("");
  });

  it("returns an empty string when the code is only whitespace", () => {
    const date = new Date("2026-06-09T12:34:00Z");
    const { result } = renderHook(() => useDefaultParsingTitle("   ", date));
    expect(result.current).toBe("");
  });

  it("produces a fresh string for a new date on each call", () => {
    const earlier = new Date("2026-06-09T08:00:00Z");
    const later = new Date("2026-06-09T18:30:00Z");
    const { result, rerender } = renderHook(
      ({ code, when }: { code: string; when: Date }) => useDefaultParsingTitle(code, when),
      { initialProps: { code: "H1", when: earlier } },
    );
    const first = result.current;
    rerender({ code: "H1", when: later });
    expect(result.current).not.toBe(first);
  });
});
