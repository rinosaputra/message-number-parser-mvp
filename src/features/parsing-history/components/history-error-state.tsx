/**
 * HistoryErrorState
 *
 * Shown when the parsing-history list query fails (network, rules,
 * missing auth). Renders an inline `Alert` with the error message
 * so the user can retry or contact support.
 */

import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";

type HistoryErrorStateProps = {
  message: string;
};

export function HistoryErrorState({ message }: HistoryErrorStateProps) {
  return (
    <Alert variant="destructive" data-testid="history-error-state">
      <AlertTitle>Failed to load history</AlertTitle>
      <AlertDescription>{message}</AlertDescription>
    </Alert>
  );
}
