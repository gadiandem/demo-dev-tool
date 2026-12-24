import * as React from "react";
import { ListChecks, Play, Plus, RotateCcw } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { getProduct, suites } from "@/services/demo/mock-db";
import { StatusBadge } from "@/components/status-badge";

export function SuitesPage() {
  const totalCases = suites.reduce((sum, suite) => sum + suite.cases, 0);

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div>
          <div className="mb-2 text-xs font-semibold uppercase tracking-[0.16em] text-teal-700">Automation</div>
          <h1 className="text-3xl font-bold tracking-tight text-slate-950">Regression suites</h1>
          <p className="mt-2 max-w-3xl text-sm leading-relaxed text-muted-foreground">
            Group saved cases by service or purpose. A suite run keeps per-case and aggregate outcomes, including
            failed, skipped and incomplete states.
          </p>
        </div>
        <Button>
          <Plus className="h-4 w-4" />
          New suite
        </Button>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <Metric icon={ListChecks} label="Suites" value={String(suites.length)} detail={`${totalCases} cases in total`} tone="bg-teal-50 text-teal-700" />
        <Metric icon={RotateCcw} label="Scheduled" value="Optional" detail="Scheduling/CI requires approval" tone="bg-slate-100 text-slate-600" />
        <Metric icon={Play} label="Environment scope" value={String(new Set(suites.map((suite) => suite.environment)).size)} detail="Suites per environment" tone="bg-sky-50 text-sky-700" />
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Suite library</CardTitle>
          <CardDescription>Each suite runs with approved test credentials for the selected environment.</CardDescription>
        </CardHeader>
        <CardContent className="px-0 pb-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="pl-6">Suite</TableHead>
                <TableHead>Service</TableHead>
                <TableHead>Environment</TableHead>
                <TableHead>Cases</TableHead>
                <TableHead>Outcome</TableHead>
                <TableHead>Last status</TableHead>
                <TableHead>Last run</TableHead>
                <TableHead className="pr-6 text-right">Action</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {suites.map((suite) => (
                <TableRow key={suite.id}>
                  <TableCell className="pl-6">
                    <div className="font-medium text-slate-900">{suite.name}</div>
                    <div className="font-mono text-[10px] text-muted-foreground">{suite.id}</div>
                  </TableCell>
                  <TableCell>
                    <Badge variant="outline">{getProduct(suite.service)?.name ?? suite.service}</Badge>
                  </TableCell>
                  <TableCell className="text-xs text-slate-600">{suite.environment}</TableCell>
                  <TableCell className="text-sm text-slate-700">{suite.cases}</TableCell>
                  <TableCell>
                    <div className="flex flex-wrap gap-1 text-[10px]">
                      <Badge variant="success">{suite.passed} passed</Badge>
                      {suite.failed > 0 && <Badge variant="destructive">{suite.failed} failed</Badge>}
                      {suite.skipped > 0 && <Badge variant="muted">{suite.skipped} skipped</Badge>}
                      {suite.incomplete > 0 && <Badge variant="warning">{suite.incomplete} incomplete</Badge>}
                    </div>
                  </TableCell>
                  <TableCell>
                    <StatusBadge status={suite.lastStatus} />
                  </TableCell>
                  <TableCell className="text-xs text-muted-foreground">{suite.lastRun}</TableCell>
                  <TableCell className="pr-6 text-right">
                    <Button variant="ghost" size="sm">
                      <Play className="mr-1 h-3.5 w-3.5" />
                      Run
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      <div className="rounded-lg border border-dashed bg-white px-4 py-3 text-xs leading-relaxed text-muted-foreground">
        Partial failures and skipped cases are never shown as a fully passed suite. Retry is limited to cases whose
        adapter declares the action safe to retry.
      </div>
    </div>
  );
}

function Metric({
  icon: Icon,
  label,
  value,
  detail,
  tone,
}: {
  icon: React.ComponentType<{ className?: string }>;
  label: string;
  value: string;
  detail: string;
  tone: string;
}) {
  return (
    <Card>
      <CardContent className="flex items-start gap-3 p-5">
        <div className={`flex h-10 w-10 items-center justify-center rounded-lg ${tone}`}>
          <Icon className="h-4 w-4" />
        </div>
        <div>
          <div className="text-xs font-medium uppercase tracking-wide text-muted-foreground">{label}</div>
          <div className="mt-1 text-2xl font-bold tracking-tight text-slate-950">{value}</div>
          <div className="mt-0.5 text-[11px] text-muted-foreground">{detail}</div>
        </div>
      </CardContent>
    </Card>
  );
}

