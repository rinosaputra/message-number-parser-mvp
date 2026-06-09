/**
 * Save Parsing Card
 *
 * Side-panel card rendered on the parser page that lets the signed-in user
 * persist the latest parser result to Firestore as a parsing record.
 *
 * - Title input is pre-filled from the result code ("{code} — yyyy-MM-dd
 *   HH:mm") and remains editable; whitespace-only titles are rejected.
 * - The Save button is disabled while there is no result, while the title
 *   is blank, while no user is signed in, or while a save is in flight.
 * - On success, a "View in history" link points to the new record's
 *   detail page.
 * - On error, an inline alert shows the message. The input keeps its
 *   value so the user can retry without retyping.
 */

import { useState } from "react";
import { Link } from "react-router-dom";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";

import { useAuth } from "@/features/auth/hooks/use-auth";
import { useParserDraftStore } from "@/features/parser/stores/parser-draft.store";
import { useSaveParsingRecord } from "@/features/parsing-history/hooks/use-save-parsing-record";
import { useDefaultParsingTitle } from "@/features/parsing-history/hooks/use-default-parsing-title";

export function SaveParsingCard() {
  const { user } = useAuth();
  const result = useParserDraftStore((s) => s.draft.result);
  const rawInput = useParserDraftStore((s) => s.draft.rawInput);

  const uid = user?.uid ?? "";
  const hasResult = result !== null;
  const code = hasResult ? result.code : "";

  const mutation = useSaveParsingRecord(uid);
  const isSaving = mutation.isPending;

  const handleSave = (title: string) => {
    if (!hasResult) return;
    mutation.mutate({
      title,
      code: result.code,
      rawInput,
      summary: result.summary,
      rawGroups: result.rawGroups,
      aggregatedRows: result.aggregatedRows,
      trace: result.trace,
      warnings: result.summary.warnings,
    });
  };

  return (
    <Card data-testid="save-parsing-card">
      <CardHeader>
        <CardTitle className="text-base">Save result</CardTitle>
      </CardHeader>
      <CardContent className="flex flex-col gap-3">
        {!hasResult && (
          <p data-testid="save-parsing-empty" className="text-muted-foreground text-sm">
            Run the parser first to enable saving.
          </p>
        )}

        {hasResult && (
          // Keying on `code` resets the title-input state when a new
          // result lands. Typing in the input must not be clobbered
          // by parent re-renders that share the same code.
          <SaveForm
            key={code}
            code={code}
            isSaving={isSaving}
            canSave={uid.length > 0}
            onSave={handleSave}
            mutationError={mutation.isError ? (mutation.error?.message ?? "Unknown error") : null}
            savedRecord={mutation.isSuccess ? mutation.data : null}
          />
        )}
      </CardContent>
    </Card>
  );
}

type SaveFormProps = {
  code: string;
  isSaving: boolean;
  canSave: boolean;
  onSave: (title: string) => void;
  mutationError: string | null;
  savedRecord: { id: string; title: string } | null | undefined;
};

function SaveForm({ code, isSaving, canSave, onSave, mutationError, savedRecord }: SaveFormProps) {
  const placeholder = useDefaultParsingTitle(code);
  const [title, setTitle] = useState<string>(placeholder);

  const trimmedTitle = title.trim();
  const submitEnabled = trimmedTitle.length > 0 && canSave;

  return (
    <>
      <div className="flex flex-col gap-1.5">
        <label htmlFor="parsing-title" className="text-sm font-medium">
          Title
        </label>
        <Input
          id="parsing-title"
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder={placeholder}
          disabled={isSaving}
          data-testid="parsing-title-input"
        />
      </div>

      <Button
        type="button"
        onClick={() => onSave(trimmedTitle)}
        disabled={!submitEnabled || isSaving}
        data-testid="save-parsing-button"
      >
        {isSaving ? "Saving…" : "Save to history"}
      </Button>

      {mutationError && (
        <Alert variant="destructive" data-testid="save-parsing-error">
          <AlertTitle>Save failed</AlertTitle>
          <AlertDescription>{mutationError}</AlertDescription>
        </Alert>
      )}

      {savedRecord && (
        <Alert data-testid="save-parsing-success">
          <AlertTitle>Saved</AlertTitle>
          <AlertDescription className="flex flex-col gap-1">
            <span>Saved as &ldquo;{savedRecord.title}&rdquo;.</span>
            <Link
              to={`/history/${savedRecord.id}`}
              className="text-primary underline underline-offset-2"
              data-testid="save-parsing-view-link"
            >
              View in history →
            </Link>
          </AlertDescription>
        </Alert>
      )}
    </>
  );
}
