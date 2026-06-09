import { useState } from "react";
import { EraserIcon } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import {
  useParserDraftStore,
  selectDraftHasContent,
  selectDraftIsReady,
} from "@/features/parser/stores/parser-draft.store";

export function ClearDraftButton(): React.ReactNode {
  const isReady = useParserDraftStore(selectDraftIsReady);
  const hasContent = useParserDraftStore(selectDraftHasContent);
  const clearDraft = useParserDraftStore((s) => s.clearDraft);
  const [open, setOpen] = useState(false);
  const [isClearing, setIsClearing] = useState(false);

  const disabled = !isReady || !hasContent || isClearing;

  const handleConfirm = async (): Promise<void> => {
    setIsClearing(true);
    try {
      await clearDraft();
    } finally {
      setIsClearing(false);
      setOpen(false);
    }
  };

  return (
    <AlertDialog open={open} onOpenChange={setOpen}>
      <AlertDialogTrigger asChild>
        <Button
          variant="outline"
          size="sm"
          disabled={disabled}
          aria-label="Clear local draft"
          data-testid="clear-draft-trigger"
        >
          <EraserIcon />
          Clear draft
        </Button>
      </AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Clear this local draft?</AlertDialogTitle>
          <AlertDialogDescription>
            This removes the message text and last result from this browser. Your saved parsing
            history is not affected.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel disabled={isClearing}>Cancel</AlertDialogCancel>
          <AlertDialogAction
            onClick={(event) => {
              event.preventDefault();
              void handleConfirm();
            }}
            disabled={isClearing}
            data-testid="clear-draft-confirm"
          >
            Clear draft
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
