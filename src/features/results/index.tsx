import * as React from "react";
import { Link } from "@tanstack/react-router";
import {
  CheckCircle2,
  Clock3,
  Download,
  FileText,
  History,
  Plus,
  RotateCcw,
  Search,
  ShieldCheck,
  XCircle,
} from "lucide-react";
import { RunDetailSheet } from "@/features/results/components/run-detail-sheet";
import { ResultBadge } from "@/features/results/components/result-badge";
import { useResultHistory } from "@/features/results/hooks/use-result-history";
import { TablePagination } from "@/components/data-table/table-pagination";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { getProduct, type RunResultClass } from "@/services/demo/mock-db";
import { useTablePagination } from "@/hooks/use-table-pagination";

const resultOptions: Array<"all" | RunResultClass> = [
  "all",
  "Passed",
  "Failed",
  "Pending",
  "Incomplete",
  "Skipped",
  "Unknown",
  "Tool error",
];

const classificationGuide: Array<{ result: RunResultClass; description: string }> = [
  { result: "Passed", description: "Expected outcome matched and every assertion passed." },
  { result: "Failed", description: "At least one assertion failed; this is a business verdict." },
  { result: "Pending", description: "An asynchronous challenge or payment is not yet final." },
  { result: "Incomplete", description: "The run ended before all steps or assertions were evaluated." },
  { result: "Skipped", description: "Not executed because capability or scope did not allow it." },
  { result: "Unknown", description: "The provider outcome is ambiguous and needs manual review." },
  { result: "Tool error", description: "Adapter or runner failure — not a business fail verdict." },
];

export function RunsPage() {
  const {
    runs,
    filtered,
    serviceOptions,
    environmentOptions,
    caseOptions,
    search,
    setSearch,
    serviceFilter,
    setServiceFilter,
    environmentFilter,
    setEnvironmentFilter,
    resultFilter,
    setResultFilter,
    caseFilter,
    setCaseFilter,
    passedCount,
    failedCount,
    notPassedCount,
    filtersActive,
    selectedRun,
    sheetOpen,
    openRun,
    closeRun,
    resetFilters,
  } = useResultHistory();
  const resultPagination = useTablePagination(filtered, {
    initialPageSize: 5,
    resetKey: `${search}|${serviceFilter}|${caseFilter}|${environmentFilter}|${resultFilter}`,
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <div className="mb-2 text-xs font-semibold uppercase tracking-[0.16em] text-teal-700">Evidence &amp; history</div>
          <h1 className="text-3xl font-bold tracking-tight text-slate-950">Test results</h1>
          <p className="mt-2 max-w-3xl text-sm leading-relaxed text-muted-foreground">
            Every completed test case run stays here with its result classification, assertions, reference and evidence.
            Filter the history, then open a row to review exactly what happened.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Button variant="outline">
            <Download className="h-4 w-4" />
            Export
          </Button>
          <Button variant="outline" asChild>
            <Link to="/cases">
              <FileText className="h-4 w-4" />
              Test case library
            </Link>
          </Button>
          <Button asChild>
            <Link to="/runs/new">
              <Plus className="h-4 w-4" />
              New run
            </Link>
          </Button>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <ResultStat label="Total results" value={String(runs.length)} detail="in this demo workspace" icon={History} tone="bg-slate-100 text-slate-700" />
        <ResultStat label="Passed" value={String(passedCount)} detail="expected + assertions met" icon={CheckCircle2} tone="bg-emerald-50 text-emerald-700" />
        <ResultStat label="Failed" value={String(failedCount)} detail="business assertion failed" icon={XCircle} tone="bg-red-50 text-red-700" />
        <ResultStat label="Not passed" value={String(notPassedCount)} detail="pending, incomplete, skipped or review" icon={Clock3} tone="bg-amber-50 text-amber-700" />
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Result classification</CardTitle>
          <CardDescription>
            The classification is derived from expected vs actual plus assertion evaluation. Only <b>Passed</b> counts
            as a pass.
          </CardDescription>
        </CardHeader>
        <CardContent className="grid gap-2 sm:grid-cols-2 xl:grid-cols-4">
          {classificationGuide.map((item) => (
            <div key={item.result} className="rounded-lg border bg-white p-3">
              <ResultBadge result={item.result} />
              <p className="mt-2 text-xs leading-relaxed text-muted-foreground">{item.description}</p>
            </div>
          ))}
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="pb-4">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <CardTitle className="text-base">Test case result history</CardTitle>
              <CardDescription>Search by run, case or reference; filter by service, environment, case and result.</CardDescription>
            </div>
            <Badge variant="secondary" className="w-fit">
              {filtered.length} of {runs.length} results
            </Badge>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex flex-col gap-2 xl:flex-row xl:flex-wrap">
            <div className="relative min-w-[230px] flex-1">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                aria-label="Search test results"
                placeholder="Search run ID, case, reference, user..."
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                className="pl-9"
              />
            </div>
            <Select value={serviceFilter} onValueChange={setServiceFilter}>
              <SelectTrigger className="w-full xl:w-[160px]" aria-label="Filter results by service">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All services</SelectItem>
                {serviceOptions.map((item) => (
                  <SelectItem key={item.key} value={item.key}>
                    {item.value}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Select value={caseFilter} onValueChange={setCaseFilter}>
              <SelectTrigger className="w-full xl:w-[205px]" aria-label="Filter results by test case">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All test cases</SelectItem>
                {caseOptions.map(([id, name]) => (
                  <SelectItem key={id} value={id}>
                    {id} · {name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Select value={environmentFilter} onValueChange={setEnvironmentFilter}>
              <SelectTrigger className="w-full xl:w-[150px]" aria-label="Filter results by environment">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All environments</SelectItem>
                {environmentOptions.map((environment) => (
                  <SelectItem key={environment} value={environment}>
                    {environment}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Select value={resultFilter} onValueChange={(value) => setResultFilter(value as "all" | RunResultClass)}>
              <SelectTrigger className="w-full xl:w-[160px]" aria-label="Filter results by classification">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {resultOptions.map((result) => (
                  <SelectItem key={result} value={result}>
                    {result === "all" ? "All results" : result}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {filtersActive && (
              <Button variant="ghost" size="sm" onClick={resetFilters}>
                <RotateCcw className="h-3.5 w-3.5" />
                Reset
              </Button>
            )}
          </div>

          <div className="overflow-x-auto rounded-lg border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Result</TableHead>
                  <TableHead>Test case</TableHead>
                  <TableHead>Service / environment</TableHead>
                  <TableHead>Classification</TableHead>
                  <TableHead>Reference</TableHead>
                  <TableHead>Run by</TableHead>
                  <TableHead>Started</TableHead>
                  <TableHead className="text-right">Review</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filtered.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={8} className="py-12 text-center text-sm text-muted-foreground">
                      No results match these filters.
                    </TableCell>
                  </TableRow>
                ) : (
                  resultPagination.pageItems.map((run) => (
                    <TableRow key={run.id} className="cursor-pointer" onClick={() => openRun(run)}>
                      <TableCell className="whitespace-nowrap font-mono text-xs font-medium text-slate-900">{run.id}</TableCell>
                      <TableCell>
                        <div className="max-w-[310px] truncate text-sm font-medium text-slate-800">{run.caseName}</div>
                        <div className="mt-0.5 flex items-center gap-2 text-[10px] text-muted-foreground">
                          <span className="font-mono">{run.testCaseId}</span>
                          <span>·</span>
                          <span>v{run.caseVersion}</span>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="text-xs font-medium text-slate-700">{getProduct(run.productId)?.name ?? run.productId}</div>
                        <div className="mt-0.5 text-[10px] text-muted-foreground">{run.environment} · {run.adapter === "web" ? "Playwright" : "httpx"}</div>
                      </TableCell>
                      <TableCell>
                        <ResultBadge result={run.resultClass} />
                        <div className="mt-1 text-[10px] text-muted-foreground">
                          Expected <span className="font-mono">{run.expected}</span> → Actual <span className="font-mono">{run.actual}</span>
                        </div>
                      </TableCell>
                      <TableCell className="whitespace-nowrap font-mono text-xs text-slate-600">{run.reference}</TableCell>
                      <TableCell>
                        <div className="text-xs text-slate-700">{run.user}</div>
                        <div className="mt-0.5 max-w-[140px] truncate text-[10px] text-muted-foreground">{run.trigger}</div>
                      </TableCell>
                      <TableCell>
                        <div className="text-xs text-slate-700">{run.started}</div>
                        <div className="mt-0.5 text-[10px] text-muted-foreground">{run.duration}</div>
                      </TableCell>
                      <TableCell className="text-right">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={(event) => {
                            event.stopPropagation();
                            openRun(run);
                          }}
                        >
                          View result
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>
          <TablePagination
            page={resultPagination.page}
            pageSize={resultPagination.pageSize}
            totalItems={resultPagination.totalItems}
            totalPages={resultPagination.totalPages}
            onPageChange={resultPagination.setPage}
            onPageSizeChange={resultPagination.setPageSize}
            itemLabel="results"
          />

          <Alert variant="info">
            <ShieldCheck className="h-4 w-4" />
            <AlertTitle>How to read a result</AlertTitle>
            <AlertDescription>
              A green Passed badge means the expected outcome matched and every assertion passed. Failed is a business
              assertion verdict; Pending, Incomplete, Skipped, Unknown and Tool error are never counted as passed.
            </AlertDescription>
          </Alert>
        </CardContent>
      </Card>

      <div className="flex items-start gap-2 rounded-lg border border-dashed bg-white px-4 py-3 text-xs leading-relaxed text-muted-foreground">
        <Clock3 className="mt-0.5 h-4 w-4 shrink-0 text-teal-600" />
        Evidence is stored per run and masked. Open a result to see the expected vs actual outcome, assertion list,
        step trace, reference and adapter evidence. New simulated runs stay in the in-memory demo store until reload.
      </div>

      <RunDetailSheet run={selectedRun} open={sheetOpen} onOpenChange={closeRun} />
    </div>
  );
}

function ResultStat({
  label,
  value,
  detail,
  icon: Icon,
  tone,
}: {
  label: string;
  value: string;
  detail: string;
  icon: React.ComponentType<{ className?: string }>;
  tone: string;
}) {
  return (
    <Card>
      <CardContent className="flex items-start justify-between p-5">
        <div>
          <div className="text-xs font-medium uppercase tracking-wide text-muted-foreground">{label}</div>
          <div className="mt-2 text-3xl font-bold tracking-tight text-slate-950">{value}</div>
          <div className="mt-1 text-xs text-muted-foreground">{detail}</div>
        </div>
        <div className={`flex h-10 w-10 items-center justify-center rounded-lg ${tone}`}>
          <Icon className="h-5 w-5" />
        </div>
      </CardContent>
    </Card>
  );
}
