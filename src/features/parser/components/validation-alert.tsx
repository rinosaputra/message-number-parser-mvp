import { AlertCircle } from "lucide-react";

import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import type { ParserValidationError } from "@/features/parser/types";

type ValidationAlertProps = {
  errors: ParserValidationError[];
};

export function ValidationAlert({ errors }: ValidationAlertProps): React.ReactNode {
  if (errors.length === 0) {
    return null;
  }

  return (
    <Alert data-testid="parser-validation-alert" variant="destructive">
      <AlertCircle />
      <AlertTitle>Validation errors ({errors.length})</AlertTitle>
      <AlertDescription>
        <ul className="list-disc space-y-1 pl-4">
          {errors.map((err, idx) => (
            <li key={`${err.code}-${idx}`} className="text-xs">
              <span className="font-mono font-medium">{err.code}</span> — {err.message}
            </li>
          ))}
        </ul>
      </AlertDescription>
    </Alert>
  );
}
