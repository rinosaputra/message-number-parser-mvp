import { Link } from "react-router-dom";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

type ErrorStateProps = {
  message: string;
  description?: string;
  actionLabel?: string;
  actionTo?: string;
  className?: string;
};

function DefaultIcon() {
  return (
    <svg
      aria-hidden="true"
      xmlns="http://www.w3.org/2000/svg"
      width="40"
      height="40"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <circle cx="12" cy="12" r="10" />
      <line x1="12" y1="8" x2="12" y2="12" />
      <line x1="12" y1="16" x2="12.01" y2="16" />
    </svg>
  );
}

export function ErrorState({
  message,
  description,
  actionLabel,
  actionTo,
  className,
}: ErrorStateProps) {
  const showAction = actionLabel && actionTo;
  return (
    <div
      role="alert"
      className={cn(
        "border-destructive/40 bg-destructive/5 text-destructive flex min-h-[40vh] flex-col items-center justify-center gap-3 rounded-lg border px-6 py-12 text-center",
        className,
      )}
    >
      <div aria-hidden="true">
        <DefaultIcon />
      </div>
      <h2 className="text-destructive text-lg font-semibold">{message}</h2>
      {description ? <p className="text-destructive/80 max-w-sm text-sm">{description}</p> : null}
      {showAction ? (
        <Button asChild variant="outline" className="mt-2">
          <Link to={actionTo as string}>{actionLabel}</Link>
        </Button>
      ) : null}
    </div>
  );
}
