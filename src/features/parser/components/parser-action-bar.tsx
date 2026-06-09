type ParserActionBarProps = {
  onRun: () => void;
  onClearInput: () => void;
  onClearDraft: () => void;
  onResetSample: () => void;
};

export function ParserActionBar({
  onRun,
  onClearInput,
  onClearDraft,
  onResetSample,
}: ParserActionBarProps) {
  return (
    <div className="flex flex-wrap items-center gap-2">
      <button
        onClick={onRun}
        className="bg-primary text-primary-foreground hover:bg-primary/90 inline-flex items-center gap-2 rounded-md px-4 py-2 text-sm font-medium"
      >
        Run Parser
      </button>
      <button
        onClick={onClearInput}
        className="border-border hover:bg-accent inline-flex items-center gap-2 rounded-md border px-3 py-2 text-sm font-medium"
      >
        Clear Input
      </button>
      <button
        onClick={onResetSample}
        className="border-border hover:bg-accent inline-flex items-center gap-2 rounded-md border px-3 py-2 text-sm font-medium"
      >
        Reset Sample
      </button>
      <div className="flex-1" />
      <button
        onClick={onClearDraft}
        className="text-muted-foreground hover:text-destructive inline-flex items-center gap-1.5 text-sm"
      >
        Clear Local Draft
      </button>
    </div>
  );
}
