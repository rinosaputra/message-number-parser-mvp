import { useState } from "react";
import { EraserIcon, PlayIcon } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Spinner } from "@/components/ui/spinner";
import { Textarea } from "@/components/ui/textarea";
import { useParserDraftStore } from "@/features/parser/stores/parser-draft.store";
import { useClearLocalDraft } from "@/features/parser/hooks/use-clear-local-draft";
import { useConfirmClearDraft } from "@/features/parser/hooks/use-confirm-clear-draft";

const RAW_INPUT_MAX = 5000;

export type ParserInputCardProps = {
  onRun: (rawInput: string) => void;
  isRunning: boolean;
};

export function ParserInputCard({ onRun, isRunning }: ParserInputCardProps) {
  const rawInput = useParserDraftStore((s) => s.draft.rawInput);
  const setRawInput = useParserDraftStore((s) => s.setRawInput);
  const status = useParserDraftStore((s) => s.status);
  const clearDraft = useClearLocalDraft();
  const { confirm: confirmClear, dialog: clearDialog } = useConfirmClearDraft();
  const isReady = status === "ready";
  const [pendingClear, setPendingClear] = useState(false);

  const trimmedLength = rawInput.trim().length;
  const isOverLimit = rawInput.length > RAW_INPUT_MAX;
  const isEmpty = trimmedLength === 0;
  const canRun = isReady && !isEmpty && !isOverLimit && !isRunning;

  const handleRun = () => {
    if (!canRun) {
      return;
    }
    onRun(rawInput);
  };

  const handleClear = async () => {
    setPendingClear(true);
    const confirmed = await confirmClear();
    if (confirmed) {
      await clearDraft();
    }
    setPendingClear(false);
  };

  return (
    <Card data-testid="parser-input-card">
      <CardHeader>
        <CardTitle>Raw message</CardTitle>
        <CardDescription>
          Paste any message that may contain phone numbers, masked numbers, or other digit-based
          identifiers. Parsing happens locally.
        </CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col gap-3">
        <div className="flex flex-col gap-2">
          <Label htmlFor="parser-raw-input">Message body</Label>
          <Textarea
            id="parser-raw-input"
            value={rawInput}
            onChange={(event) => setRawInput(event.target.value)}
            disabled={!isReady}
            placeholder="e.g. Call 0812-3456-7890 or +62 812 1234 5678 (Ms. Anna / Mr. Budi)"
            rows={8}
            aria-invalid={isOverLimit}
            data-testid="parser-raw-input"
            className="font-mono text-sm"
          />
          <div
            className={
              isOverLimit
                ? "text-destructive flex items-center justify-between text-xs"
                : "text-muted-foreground flex items-center justify-between text-xs"
            }
          >
            <span>
              {rawInput.length} / {RAW_INPUT_MAX} characters
            </span>
            {isOverLimit ? <span>Input too long</span> : null}
          </div>
        </div>
      </CardContent>
      <CardFooter className="flex flex-wrap items-center gap-2">
        <Button
          type="button"
          onClick={handleRun}
          disabled={!canRun}
          data-testid="parser-run-button"
        >
          {isRunning ? <Spinner className="mr-1.5" /> : <PlayIcon />}
          {isRunning ? "Parsing…" : "Parse Message"}
        </Button>
        <Button
          type="button"
          variant="outline"
          onClick={handleClear}
          disabled={!isReady || isEmpty || isRunning || pendingClear}
          data-testid="parser-clear-button"
        >
          <EraserIcon />
          {pendingClear ? "Clearing…" : "Clear draft"}
        </Button>
      </CardFooter>
      {clearDialog}
    </Card>
  );
}
