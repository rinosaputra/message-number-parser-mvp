import type { ParserResult } from "@/features/parser/types";

type ParserRawGroupsViewProps = {
  result: ParserResult;
};

export function ParserRawGroupsView({ result }: ParserRawGroupsViewProps): React.ReactNode {
  return (
    <div className="space-y-4">
      <section>
        <h3 className="mb-2 text-sm font-medium">Raw groups (per source row)</h3>
        <pre
          data-testid="parser-raw-groups-view"
          className="bg-muted/40 overflow-x-auto rounded-md border p-4 font-mono text-xs leading-relaxed"
        >
          {JSON.stringify(result.rawGroups, null, 2)}
        </pre>
      </section>
      <section>
        <h3 className="mb-2 text-sm font-medium">Aggregated rows</h3>
        <pre className="bg-muted/40 overflow-x-auto rounded-md border p-4 font-mono text-xs leading-relaxed">
          {JSON.stringify(result.aggregatedRows, null, 2)}
        </pre>
      </section>
    </div>
  );
}
