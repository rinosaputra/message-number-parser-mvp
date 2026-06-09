import type { ReactNode } from "react";
import { Link } from "react-router-dom";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

type EmptyStateProps = {
  title: string;
  description?: string;
  icon?: ReactNode;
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
      <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
      <polyline points="14 2 14 8 20 8" />
      <line x1="9" y1="13" x2="15" y2="13" />
    </svg>
  );
}

export function EmptyState({
  title,
  description,
  icon,
  actionLabel,
  actionTo,
  className,
}: EmptyStateProps) {
  const showAction = actionLabel && actionTo;
  return (
    <div
      role="status"
      className={cn(
        "border-border bg-muted/30 text-muted-foreground flex min-h-[40vh] flex-col items-center justify-center gap-3 rounded-lg border border-dashed px-6 py-12 text-center",
        className,
      )}
    >
      <div className="text-muted-foreground/70" aria-hidden="true">
        {icon ?? <DefaultIcon />}
      </div>
      <h2 className="text-foreground text-lg font-semibold">{title}</h2>
      {description ? <p className="text-muted-foreground max-w-sm text-sm">{description}</p> : null}
      {showAction ? (
        <Button asChild className="mt-2">
          <Link to={actionTo as string}>{actionLabel}</Link>
        </Button>
      ) : null}
    </div>
  );
}
