import { AlertTriangle, CheckCircle2 } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import type { ParserResult, ParserTraceEntry } from "@/features/parser/types";

type ParserTraceViewProps = {
  result: ParserResult;
};

const TRUNCATE = 240;

function truncate(value: string): string {
  if (value.length <= TRUNCATE) return value;
  return value.slice(0, TRUNCATE) + "…";
}

function TraceItem({ entry, index }: { entry: ParserTraceEntry; index: number }): React.ReactNode {
  const hasError = Boolean(entry.error);
  return (
    <li
      className="bg-muted/40 flex flex-col gap-2 rounded-md border p-3"
      data-testid="parser-trace-row"
      data-has-error={hasError}
    >
      <div className="flex flex-wrap items-center gap-2">
        <Badge variant="outline" className="text-[10px]">
          R{index + 1}
        </Badge>
        {hasError ? (
          <Badge variant="destructive" className="text-[10px]">
            <AlertTriangle />
            warning
          </Badge>
        ) : (
          <Badge variant="secondary" className="text-[10px]">
            <CheckCircle2 />
            ok
          </Badge>
        )}
        <span className="text-muted-foreground font-mono text-xs">
          {entry.groups.length} group{entry.groups.length === 1 ? "" : "s"}
        </span>
      </div>
      <div className="text-muted-foreground font-mono text-[11px] break-all">
        {truncate(entry.rawRow)}
      </div>
      {hasError ? <div className="text-destructive text-xs">{entry.error}</div> : null}
    </li>
  );
}

export function ParserTraceView({ result }: ParserTraceViewProps): React.ReactNode {
  if (result.trace.length === 0) {
    return <p className="text-muted-foreground text-sm">No trace events were recorded.</p>;
  }

  return (
    <ol data-testid="parser-trace-view" className="space-y-2">
      {result.trace.map((entry, idx) => (
        <TraceItem key={`trace-${idx}`} entry={entry} index={idx} />
      ))}
    </ol>
  );
}
