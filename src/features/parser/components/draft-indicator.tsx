import { useParserDraftStore } from "@/features/parser/stores/parser-draft.store";
import {
  selectDraftIsReady,
  selectDraftHasContent,
} from "@/features/parser/stores/parser-draft.store";

export function DraftIndicator(): React.ReactNode {
  const isReady = useParserDraftStore(selectDraftIsReady);
  const hasContent = useParserDraftStore(selectDraftHasContent);

  if (!isReady || !hasContent) {
    return null;
  }

  return (
    <div
      role="status"
      aria-live="polite"
      data-testid="draft-indicator"
      className="text-muted-foreground text-sm"
    >
      Draft saved locally on this browser
    </div>
  );
}
