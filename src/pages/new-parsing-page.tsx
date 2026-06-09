import { useCallback, useState } from "react";

import { HydrationGate } from "@/features/parser/components/hydration-gate";
import { DraftIndicator } from "@/features/parser/components/draft-indicator";
import { ClearDraftDialog } from "@/features/parser/components/clear-draft-dialog";
import { ParserInputCard } from "@/features/parser/components/parser-input-card";
import { ParserSummaryGrid } from "@/features/parser/components/parser-summary-grid";
import { ValidationAlert } from "@/features/parser/components/validation-alert";
import { ParserResultView } from "@/features/parser/components/parser-result-view";
import { useParserDraftStore } from "@/features/parser/stores/parser-draft.store";
import { useParserDraftHydration } from "@/features/parser/hooks/use-parser-draft-hydration";
import { parseNumberMessage } from "@/features/parser/lib/parse-number-message";
import { SaveParsingCard } from "@/features/parsing-history/components/save-parsing-card";
import { useAuth } from "@/features/auth/hooks/use-auth";

export function NewParsingPage() {
  const setResult = useParserDraftStore((s) => s.setResult);
  const clearDraft = useParserDraftStore((s) => s.clearDraft);
  const result = useParserDraftStore((s) => s.draft.result);
  const [isRunning, setIsRunning] = useState(false);
  const user = useAuth()?.user ?? null;
  useParserDraftHydration(user?.uid ?? null);

  const handleRun = useCallback(
    (rawInput: string) => {
      setIsRunning(true);
      queueMicrotask(() => {
        const next = parseNumberMessage(rawInput);
        setResult(next);
        setIsRunning(false);
      });
    },
    [setResult],
  );

  const handleConfirmClear = useCallback(() => {
    void clearDraft();
  }, [clearDraft]);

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
          <ClearDraftDialog onConfirm={handleConfirmClear} />
        </div>
        <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)]">
          <div className="flex flex-col gap-6">
            <ParserInputCard onRun={handleRun} isRunning={isRunning} />
            {result && <ValidationAlert errors={result.errors} />}
            {result && <ParserSummaryGrid result={result} />}
            <SaveParsingCard />
          </div>
          <div className="flex flex-col">
            {result ? (
              <ParserResultView result={result} />
            ) : (
              <div
                data-testid="parser-result-empty"
                className="text-muted-foreground bg-card flex h-full min-h-40 flex-col items-center justify-center gap-2 rounded-lg border border-dashed p-8 text-center text-sm"
              >
                <span className="font-medium">No result yet</span>
                <span>Paste a message above and press Run to extract numeric codes.</span>
              </div>
            )}
          </div>
        </div>
      </HydrationGate>
    </div>
  );
}
