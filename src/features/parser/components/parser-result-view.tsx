import { useEffect } from "react";

import { type ParserResult } from "@/features/parser/types";
import { useUiPrefsStore } from "@/features/parser/stores/ui-prefs.store";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { ScrollArea } from "@/components/ui/scroll-area";

type ParserResultViewProps = {
  result: ParserResult;
};

export function ParserResultView({ result }: ParserResultViewProps) {
  const selectedTab = useUiPrefsStore((s) => s.selectedTab);
  const setSelectedTab = useUiPrefsStore((s) => s.setSelectedTab);

  // Rehydrate persisted tab on first mount (skipHydration: true in store).
  useEffect(() => {
    void useUiPrefsStore.persist.rehydrate();
  }, []);

  return (
    <section className="flex flex-col gap-4">
      <h2 className="text-lg font-medium">Result</h2>
      <Tabs value={selectedTab} onValueChange={(v) => setSelectedTab(v as typeof selectedTab)}>
        <TabsList>
          <TabsTrigger value="table">Table</TabsTrigger>
          <TabsTrigger value="raw-groups">Raw Groups</TabsTrigger>
          <TabsTrigger value="json">JSON</TabsTrigger>
          <TabsTrigger value="trace">Trace</TabsTrigger>
        </TabsList>

        <TabsContent value="table" className="mt-4">
          <AggregatedTable rows={result.aggregatedRows} />
        </TabsContent>

        <TabsContent value="raw-groups" className="mt-4">
          <RawGroupsPanel groups={result.rawGroups} />
        </TabsContent>

        <TabsContent value="json" className="mt-4">
          <JsonPanel result={result} />
        </TabsContent>

        <TabsContent value="trace" className="mt-4">
          <TracePanel trace={result.trace} />
        </TabsContent>
      </Tabs>
    </section>
  );
}

/* ── Table tab ────────────────────────────────────── */

function AggregatedTable({
  rows,
}: {
  rows: { value: string; quantity: number; breakdown: number[] }[];
}) {
  if (rows.length === 0) {
    return (
      <div className="bg-card text-muted-foreground rounded-lg border p-8 text-center">
        No aggregated data available.
      </div>
    );
  }

  return (
    <div className="overflow-auto rounded-lg border">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead className="w-24 text-right">Quantity</TableHead>
            <TableHead>Code</TableHead>
            <TableHead className="w-40">Breakdown</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {rows.map((row) => (
            <TableRow key={row.value}>
              <TableCell className="text-right font-medium">{row.quantity}</TableCell>
              <TableCell>{row.value}</TableCell>
              <TableCell className="text-muted-foreground">
                {row.breakdown.length === 1
                  ? `x${row.breakdown[0]}`
                  : `[${row.breakdown.join(", ")}]`}
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}

/* ── Raw Groups tab ───────────────────────────────── */

function RawGroupsPanel({
  groups,
}: {
  groups: { value: string; quantity: number; breakdown: number[] }[];
}) {
  if (groups.length === 0) {
    return (
      <div className="bg-card text-muted-foreground rounded-lg border p-8 text-center">
        No raw groups extracted.
      </div>
    );
  }

  return (
    <div className="bg-card flex flex-wrap gap-2 rounded-lg border p-4">
      {groups.map((g, i) => (
        <span key={i} className="rounded-md border px-3 py-1 font-mono text-sm">
          {g.value}
        </span>
      ))}
    </div>
  );
}

/* ── JSON tab ─────────────────────────────────────── */

function JsonPanel({ result }: { result: ParserResult }) {
  const json = JSON.stringify(
    {
      code: result.code,
      summary: result.summary,
      aggregatedRows: result.aggregatedRows,
      errors: result.errors,
    },
    null,
    2,
  );

  return (
    <ScrollArea className="bg-muted/50 h-72 rounded-lg border p-4">
      <pre className="text-muted-foreground font-mono text-sm">{json}</pre>
    </ScrollArea>
  );
}

/* ── Trace tab ────────────────────────────────────── */

function TracePanel({
  trace,
}: {
  trace: { rowIndex: number; rawRow: string; groups: string[]; error?: string }[];
}) {
  if (trace.length === 0) {
    return (
      <div className="bg-card text-muted-foreground rounded-lg border p-8 text-center">
        No trace information available.
      </div>
    );
  }

  return (
    <div className="bg-card flex flex-col gap-2 rounded-lg border p-4">
      {trace.map((entry) => (
        <div
          key={entry.rowIndex}
          className="flex items-start gap-3 border-b pb-2 last:border-b-0 last:pb-0"
        >
          <span className="text-muted-foreground shrink-0 font-mono text-xs">
            R{entry.rowIndex + 1}
          </span>
          <div className="flex-1 space-y-0.5">
            <code className="text-sm">{entry.rawRow}</code>
            {entry.groups.length > 0 && (
              <div className="flex flex-wrap gap-1">
                {entry.groups.map((g, j) => (
                  <span key={j} className="bg-muted rounded px-1.5 py-0.5 font-mono text-xs">
                    {g}
                  </span>
                ))}
              </div>
            )}
            {entry.error && <span className="text-destructive text-xs">⚠ {entry.error}</span>}
          </div>
        </div>
      ))}
    </div>
  );
}
