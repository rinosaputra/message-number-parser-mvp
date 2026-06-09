import { useCallback, useState } from "react";

import { HydrationGate } from "@/features/parser/components/hydration-gate";
import { DraftIndicator } from "@/features/parser/components/draft-indicator";
import { ClearDraftButton } from "@/features/parser/components/clear-draft-button";
import { ParserInputCard } from "@/features/parser/components/parser-input-card";
import { useParserDraftStore } from "@/features/parser/stores/parser-draft.store";
import { parseNumberMessage } from "@/features/parser/lib/parse-number-message";

export function NewParsingPage() {
  const setResult = useParserDraftStore((s) => s.setResult);
  const [isRunning, setIsRunning] = useState(false);

  const handleRun = useCallback(
    (rawInput: string) => {
      setIsRunning(true);
      // The parser is synchronous and pure; the "running" flag exists to
      // give the UI breathing room and to drive the button spinner.
      // We split the work into a microtask so React can paint the
      // spinner before the heavy string work blocks the thread.
      queueMicrotask(() => {
        const result = parseNumberMessage(rawInput);
        setResult(result);
        setIsRunning(false);
      });
    },
    [setResult],
  );

  return (
    <div className="flex flex-col gap-6">
      <header className="flex flex-col gap-1">
        <h1 className="text-2xl font-semibold tracking-tight">New parsing</h1>
        <p className="text-muted-foreground text-sm">
          Paste a raw message to extract phone numbers, masked numbers, and other numeric
          identifiers locally.
        </p>
      </header>

      <HydrationGate>
        <div className="flex items-center gap-3">
          <DraftIndicator />
          <ClearDraftButton />
        </div>
        <ParserInputCard onRun={handleRun} isRunning={isRunning} />
      </HydrationGate>
    </div>
  );
}
