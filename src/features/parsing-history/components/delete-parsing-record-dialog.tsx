/**
 * DeleteParsingRecordDialog
 *
 * Controlled confirmation dialog used by the parsing detail page. The
 * page owns the `open` state; the trigger button lives on
 * `ParsingDetailView` and calls back into the page, which flips the
 * state to `true` to open this dialog. `onConfirm` fires the mutation
 * (delegated from the page) and the dialog closes on cancel.
 */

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

type DeleteParsingRecordDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onConfirm: () => void;
};

export function DeleteParsingRecordDialog({
  open,
  onOpenChange,
  onConfirm,
}: DeleteParsingRecordDialogProps) {
  return (
    <AlertDialog open={open} onOpenChange={onOpenChange}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Delete this record?</AlertDialogTitle>
          <AlertDialogDescription>
            This action cannot be undone. The record will be permanently removed from your history.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>Cancel</AlertDialogCancel>
          <AlertDialogAction
            onClick={onConfirm}
            className="bg-destructive hover:bg-destructive/90 text-white"
            data-testid="confirm-delete-parsing"
          >
            Delete
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
