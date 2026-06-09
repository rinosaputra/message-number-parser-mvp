import { type ParserResult } from "@/features/parser/types";

import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { AlertTriangle } from "lucide-react";

type ParserResultPanelProps = {
  result: ParserResult;
};

/** Display validation errors as an alert, then an overview of the summary cards. */
export function ParserResultPanel({ result }: ParserResultPanelProps) {
  const hasErrors = result.errors.length > 0;

  return (
    <section className="flex flex-col gap-6">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-medium">Parsing result</h2>
      </div>

      {hasErrors && (
        <Alert variant="destructive" className="border-destructive/50">
          <AlertTriangle className="size-4" />
          <AlertTitle>Validation errors</AlertTitle>
          <AlertDescription className="mt-1">
            <ul className="list-inside list-disc space-y-1 text-sm">
              {result.errors.map((e) => (
                <li key={e.code}>{e.message}</li>
              ))}
            </ul>
          </AlertDescription>
        </Alert>
      )}

      <dl className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <SummaryCard title="Code" value={result.summary.code} />
        <SummaryCard title="Source Rows" value={String(result.summary.sourceRows)} />
        <SummaryCard title="Extracted Groups" value={String(result.summary.extractedGroups)} />
        <SummaryCard title="Atomic Items" value={String(result.summary.atomicItems)} />
        <SummaryCard title="Total Quantity" value={String(result.summary.totalQuantity)} />
        <SummaryCard title="Warnings" value={String(result.summary.warnings)} />
      </dl>
    </section>
  );
}

function SummaryCard({ title, value }: { title: string; value: string }) {
  return (
    <div className="bg-card rounded-lg border p-4">
      <dt className="text-muted-foreground text-sm">{title}</dt>
      <dd className="text-2xl font-semibold tracking-tight">{value}</dd>
    </div>
  );
}
