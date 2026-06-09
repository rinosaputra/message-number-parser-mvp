import { useCallback, useState, type ReactNode } from "react";

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";

export type ConfirmClearDraft = {
  confirm: () => Promise<boolean>;
  dialog: ReactNode;
};

/**
 * Confirmation helper for the parser "Clear draft" action. Renders a single
 * shared `<AlertDialog>` and returns a `confirm` callback that resolves to
 * `true` if the user confirms, `false` if they cancel.
 */
export function useConfirmClearDraft(): ConfirmClearDraft {
  const [open, setOpen] = useState(false);
  const [resolver, setResolver] = useState<((value: boolean) => void) | null>(null);

  const confirm = useCallback(() => {
    return new Promise<boolean>((resolve) => {
      setResolver(() => resolve);
      setOpen(true);
    });
  }, []);

  const handleOpenChange = useCallback(
    (next: boolean) => {
      setOpen(next);
      if (!next && resolver) {
        resolver(false);
        setResolver(null);
      }
    },
    [resolver],
  );

  const handleConfirm = useCallback(() => {
    if (resolver) {
      resolver(true);
      setResolver(null);
    }
    setOpen(false);
  }, [resolver]);

  const dialog = (
    <AlertDialog open={open} onOpenChange={handleOpenChange}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Clear local draft?</AlertDialogTitle>
          <AlertDialogDescription>
            This removes your unsaved input and parser result from this browser. It does not affect
            saved history. This action cannot be undone.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>Cancel</AlertDialogCancel>
          <AlertDialogAction onClick={handleConfirm}>Clear draft</AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );

  return { confirm, dialog };
}
