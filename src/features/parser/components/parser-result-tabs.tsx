import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useUiPrefsStore, type ParserTab } from "@/features/parser/stores/ui-prefs.store";
import type { ParserResult } from "@/features/parser/types";

import { ParserResultTable } from "./parser-result-table";
import { ParserRawGroupsView } from "./parser-raw-groups-view";
import { ParserJsonView } from "./parser-json-view";
import { ParserTraceView } from "./parser-trace-view";

type ParserResultTabsProps = {
  result: ParserResult;
};

const TAB_LABELS: Record<ParserTab, string> = {
  table: "Table",
  "raw-groups": "Raw Groups",
  json: "JSON",
  trace: "Trace",
};

export function ParserResultTabs({ result }: ParserResultTabsProps): React.ReactNode {
  const selectedTab = useUiPrefsStore((s) => s.selectedTab);
  const setSelectedTab = useUiPrefsStore((s) => s.setSelectedTab);

  return (
    <Tabs value={selectedTab} onValueChange={(v) => setSelectedTab(v as ParserTab)}>
      <TabsList>
        <TabsTrigger value="table">{TAB_LABELS.table}</TabsTrigger>
        <TabsTrigger value="raw-groups">{TAB_LABELS["raw-groups"]}</TabsTrigger>
        <TabsTrigger value="json">{TAB_LABELS.json}</TabsTrigger>
        <TabsTrigger value="trace">{TAB_LABELS.trace}</TabsTrigger>
      </TabsList>
      <TabsContent value="table" className="mt-4">
        <ParserResultTable result={result} />
      </TabsContent>
      <TabsContent value="raw-groups" className="mt-4">
        <ParserRawGroupsView result={result} />
      </TabsContent>
      <TabsContent value="json" className="mt-4">
        <ParserJsonView result={result} />
      </TabsContent>
      <TabsContent value="trace" className="mt-4">
        <ParserTraceView result={result} />
      </TabsContent>
    </Tabs>
  );
}
