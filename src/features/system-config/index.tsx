import * as React from "react";
import { Database, FileCog, Plus, SlidersHorizontal } from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { systemConfigs } from "@/services/demo/mock-db";
import { TablePagination } from "@/components/data-table/table-pagination";
import { useTablePagination } from "@/hooks/use-table-pagination";

const staticSettings = [
  { key: "DB_ENGINE", value: "MySQL 8", note: "Django database backend" },
  { key: "CACHE_BACKEND", value: "LocMemCache", note: "In-process cache, no Redis" },
  { key: "CACHE_TTL_SECONDS", value: "60", note: "Capability and config cache" },
  { key: "QUEUE_WORKER_CONCURRENCY", value: "1", note: "Django-Q2 ORM worker" },
  { key: "ACCESS_TOKEN_TTL_MIN", value: "30", note: "OAuth2 access token" },
  { key: "REFRESH_TOKEN_TTL_HOURS", value: "8", note: "Rotating refresh token" },
  { key: "IDLE_TIMEOUT_MIN", value: "15", note: "No activity → login redirect" },
  { key: "SECURE_COOKIE", value: "true", note: "Session/CSRF cookie security" },
];

export function SystemConfigPage() {
  const [environment, setEnvironment] = React.useState("all");
  const environments = Array.from(new Set(systemConfigs.map((item) => item.environment)));
  const rows = systemConfigs.filter((item) => environment === "all" || item.environment === environment);
  const configPagination = useTablePagination(rows, {
    initialPageSize: 5,
    resetKey: environment,
  });
  const staticPagination = useTablePagination(staticSettings, {
    initialPageSize: 5,
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div>
          <div className="mb-2 text-xs font-semibold uppercase tracking-[0.16em] text-teal-700">Administration</div>
          <h1 className="text-3xl font-bold tracking-tight text-slate-950">System config</h1>
          <p className="mt-2 max-w-3xl text-sm leading-relaxed text-muted-foreground">
            Current dynamic parameters live in the <span className="font-mono">system_config</span> table, scoped by
            environment where needed. Static deployment parameters stay in the settings file.
          </p>
        </div>
        <Button>
          <Plus className="h-4 w-4" />
          New config
        </Button>
      </div>

      <Alert variant="warning">
        <Database className="h-4 w-4" />
        <AlertTitle>Schema note</AlertTitle>
        <AlertDescription>
          The table name is <span className="font-mono">system_config</span>. Detailed schema and the final static
          parameter list will be designed in the next step; this screen shows current working values for review.
        </AlertDescription>
      </Alert>

      <Tabs defaultValue="dynamic">
        <TabsList>
          <TabsTrigger value="dynamic" className="gap-2">
            <SlidersHorizontal className="h-4 w-4" /> Dynamic · system_config
          </TabsTrigger>
          <TabsTrigger value="static" className="gap-2">
            <FileCog className="h-4 w-4" /> Static · settings file
          </TabsTrigger>
        </TabsList>

        <TabsContent value="dynamic" className="mt-4">
          <Card>
            <CardHeader className="pb-4">
              <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
                <div>
                  <CardTitle className="text-base">Current configuration</CardTitle>
                  <CardDescription>Environment-specific values plus global values.</CardDescription>
                </div>
                <Select value={environment} onValueChange={setEnvironment}>
                  <SelectTrigger className="w-full md:w-[180px]" aria-label="Filter config by environment">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All environments</SelectItem>
                    {environments.map((item) => (
                      <SelectItem key={item} value={item}>
                        {item}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </CardHeader>
            <CardContent className="px-0 pb-0">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="pl-6">Environment</TableHead>
                    <TableHead>Category</TableHead>
                    <TableHead>Key</TableHead>
                    <TableHead>Value</TableHead>
                    <TableHead>Type</TableHead>
                    <TableHead>Updated by</TableHead>
                    <TableHead className="pr-6 text-right">Updated</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {configPagination.pageItems.map((item) => (
                    <TableRow key={item.id}>
                      <TableCell className="pl-6">
                        <Badge variant={item.environment === "GLOBAL" ? "secondary" : "outline"}>{item.environment}</Badge>
                      </TableCell>
                      <TableCell className="text-xs text-slate-600">{item.category}</TableCell>
                      <TableCell className="font-mono text-xs text-slate-800">{item.key}</TableCell>
                      <TableCell className="max-w-[300px] truncate font-mono text-xs text-slate-700" title={item.value}>
                        {item.value}
                      </TableCell>
                      <TableCell className="text-xs text-muted-foreground">{item.type}</TableCell>
                      <TableCell className="text-xs text-slate-600">{item.updatedBy}</TableCell>
                      <TableCell className="pr-6 text-right text-xs text-muted-foreground">{item.updatedAt}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
              <TablePagination
                className="mx-6 mb-5"
                page={configPagination.page}
                pageSize={configPagination.pageSize}
                totalItems={configPagination.totalItems}
                totalPages={configPagination.totalPages}
                onPageChange={configPagination.setPage}
                onPageSizeChange={configPagination.setPageSize}
                itemLabel="config rows"
              />
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="static" className="mt-4">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Static settings</CardTitle>
              <CardDescription>Read-only in this review. Changes ship with the deployment artifact.</CardDescription>
            </CardHeader>
            <CardContent className="px-0 pb-0">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="pl-6">Key</TableHead>
                    <TableHead>Value</TableHead>
                    <TableHead className="pr-6">Note</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {staticPagination.pageItems.map((item) => (
                    <TableRow key={item.key}>
                      <TableCell className="pl-6 font-mono text-xs text-slate-700">{item.key}</TableCell>
                      <TableCell className="font-mono text-xs font-medium text-slate-900">{item.value}</TableCell>
                      <TableCell className="pr-6 text-xs text-muted-foreground">{item.note}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
              <TablePagination
                className="mx-6 mb-5"
                page={staticPagination.page}
                pageSize={staticPagination.pageSize}
                totalItems={staticPagination.totalItems}
                totalPages={staticPagination.totalPages}
                onPageChange={staticPagination.setPage}
                onPageSizeChange={staticPagination.setPageSize}
                itemLabel="settings"
              />
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      <div className="rounded-lg border border-dashed bg-white px-4 py-3 text-xs leading-relaxed text-muted-foreground">
        Dynamic values are edited in the admin UI with audit. Static values require a reviewed change to the settings
        file; secrets are never stored in either place — only secret references.
      </div>
    </div>
  );
}
