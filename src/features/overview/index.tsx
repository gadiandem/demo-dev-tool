import * as React from "react";
import { Link } from "@tanstack/react-router";
import {
  ArrowUpRight,
  Braces,
  CheckCircle2,
  Clock3,
  Database,
  FileText,
  Globe,
  History,
  Layers3,
  MemoryStick,
  Play,
  ShieldCheck,
  Sparkles,
  Workflow,
} from "lucide-react";
import { RunDetailSheet } from "@/features/results/components/run-detail-sheet";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { products, runs, testCases, type Run } from "@/services/demo/mock-db";
import { StatusBadge } from "@/components/status-badge";

const metrics = [
  { label: "Test cases", value: "24", detail: "18 shared · 6 merchant", icon: FileText, tone: "text-teal-700 bg-teal-50" },
  { label: "Runs this week", value: "128", detail: "+14% vs last week", icon: History, tone: "text-sky-700 bg-sky-50" },
  { label: "Pass rate", value: "93%", detail: "119 passed · 9 failed", icon: CheckCircle2, tone: "text-emerald-700 bg-emerald-50" },
  { label: "Needs attention", value: "3", detail: "pending or incomplete", icon: Clock3, tone: "text-amber-700 bg-amber-50" },
];

const runtimeItems = [
  { icon: ShieldCheck, label: "Auth", value: "OAuth2 local · PKCE" },
  { icon: MemoryStick, label: "Cache", value: "LocMemCache · in-process" },
  { icon: Database, label: "Queue", value: "Django-Q2 ORM · no Redis" },
  { icon: Workflow, label: "Adapters", value: "Playwright + httpx" },
];

export function DashboardPage() {
  const [selectedRun, setSelectedRun] = React.useState<Run | null>(null);
  const [runOpen, setRunOpen] = React.useState(false);

  const openRun = (run: Run) => {
    setSelectedRun(run);
    setRunOpen(true);
  };

  return (
    <div className="space-y-7">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <div className="mb-2 text-xs font-semibold uppercase tracking-[0.16em] text-teal-700">Payment test workspace</div>
          <h1 className="text-3xl font-bold tracking-tight text-slate-950">Choose a product</h1>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted-foreground">
            The same workflow for a hosted browser checkout and a REST payment API. Capability, credentials and
            assertions stay under the adapter.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button asChild>
            <Link to="/runs/new" search={{ product: "ecom-v1" }}>
              <Play className="h-4 w-4" />
              New Ecom V1 run
            </Link>
          </Button>
          <Button asChild variant="outline">
            <Link to="/runs/new" search={{ product: "ecom-v2" }}>
              <Braces className="h-4 w-4" />
              New Ecom V2 run
            </Link>
          </Button>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {metrics.map((metric) => {
          const Icon = metric.icon;
          return (
            <Card key={metric.label}>
              <CardContent className="flex items-start justify-between p-5">
                <div>
                  <div className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                    {metric.label}
                  </div>
                  <div className="mt-2 text-3xl font-bold tracking-tight text-slate-950">{metric.value}</div>
                  <div className="mt-1 text-xs text-muted-foreground">{metric.detail}</div>
                </div>
                <div className={`flex h-10 w-10 items-center justify-center rounded-lg ${metric.tone}`}>
                  <Icon className="h-5 w-5" />
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      <div className="grid gap-6 xl:grid-cols-[1.55fr_0.85fr]">
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-lg font-semibold tracking-tight">Available now</h2>
              <p className="text-sm text-muted-foreground">Two adapters are implemented for review.</p>
            </div>
            <Badge variant="success" className="hidden sm:inline-flex">
              2 enabled
            </Badge>
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            {products
              .filter((product) => product.available)
              .map((product) => {
                const isWeb = product.adapter === "web";
                const Icon = isWeb ? Globe : Braces;
                return (
                  <Card key={product.id} className="relative overflow-hidden">
                    <div
                      className={`absolute inset-x-0 top-0 h-1 ${
                        isWeb ? "bg-gradient-to-r from-sky-400 to-teal-400" : "bg-gradient-to-r from-teal-500 to-emerald-400"
                      }`}
                    />
                    <CardHeader className="pb-3">
                      <div className="flex items-start justify-between gap-3">
                        <div className={`flex h-11 w-11 items-center justify-center rounded-xl ${isWeb ? "bg-sky-50 text-sky-700" : "bg-teal-50 text-teal-700"}`}>
                          <Icon className="h-5 w-5" />
                        </div>
                        <Badge variant={isWeb ? "info" : "success"}>{product.adapterLabel}</Badge>
                      </div>
                      <CardTitle className="pt-2 text-xl">{product.name}</CardTitle>
                      <CardDescription>{product.description}</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      <div className="grid grid-cols-2 gap-2 text-xs">
                        <div className="rounded-md border bg-slate-50 p-2.5">
                          <div className="text-[10px] uppercase tracking-wide text-muted-foreground">Flow</div>
                          <div className="mt-1 font-mono text-slate-700">{product.flows[0]}</div>
                        </div>
                        <div className="rounded-md border bg-slate-50 p-2.5">
                          <div className="text-[10px] uppercase tracking-wide text-muted-foreground">Environments</div>
                          <div className="mt-1 font-medium text-slate-700">{product.environments.join(", ")}</div>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <Button asChild className="flex-1">
                          <Link to="/runs/new" search={{ product: product.id as "ecom-v1" | "ecom-v2" }}>
                            Open flow
                            <ArrowUpRight className="h-4 w-4" />
                          </Link>
                        </Button>
                        <Button asChild variant="outline">
                          <Link to="/cases" search={{ product: product.id as "ecom-v1" | "ecom-v2" }}>Cases</Link>
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                );
              })}
          </div>

          <div className="flex items-center justify-between pt-2">
            <div>
              <h2 className="text-lg font-semibold tracking-tight">Planned products</h2>
              <p className="text-sm text-muted-foreground">Unavailable until capability and test data are approved.</p>
            </div>
          </div>
          <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
            {products
              .filter((product) => !product.available)
              .map((product) => (
                <Card key={product.id} className="border-dashed bg-slate-50/60 shadow-none">
                  <CardContent className="p-4">
                    <div className="flex items-center justify-between">
                      <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-slate-200 text-[11px] font-bold text-slate-600">
                        {product.shortName}
                      </div>
                      <Badge variant="outline" className="text-[10px]">
                        Planned
                      </Badge>
                    </div>
                    <div className="mt-3 font-semibold text-slate-700">{product.name}</div>
                    <div className="mt-1 text-xs leading-relaxed text-muted-foreground">{product.adapterLabel}</div>
                  </CardContent>
                </Card>
              ))}
          </div>
        </div>

        <div className="space-y-4">
          <Card className="overflow-hidden border-slate-800 bg-[#0a2137] text-slate-100 shadow-lg">
            <CardHeader>
              <div className="flex items-center justify-between">
                <Badge className="border-teal-300/20 bg-teal-400/10 text-teal-200" variant="outline">
                  Runtime snapshot
                </Badge>
                <span className="flex items-center gap-1.5 text-[11px] text-slate-400">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" /> no Redis
                </span>
              </div>
              <CardTitle className="text-lg text-white">Small stack, fewer moving parts</CardTitle>
              <CardDescription className="text-slate-400">
                Authentication, cache and queue are part of the Django service for this single-instance tool.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              {runtimeItems.map((item) => {
                const Icon = item.icon;
                return (
                  <div key={item.label} className="flex items-center gap-3 rounded-lg border border-white/10 bg-white/[0.035] px-3 py-2.5">
                    <Icon className="h-4 w-4 shrink-0 text-teal-300" />
                    <div className="min-w-0">
                      <div className="text-[10px] font-semibold uppercase tracking-wider text-slate-500">
                        {item.label}
                      </div>
                      <div className="truncate text-xs text-slate-200">{item.value}</div>
                    </div>
                  </div>
                );
              })}
              <Button asChild variant="secondary" className="w-full bg-white/10 text-white hover:bg-white/15">
                <Link to="/runtime">
                  Open runtime blueprint
                  <ArrowUpRight className="h-4 w-4" />
                </Link>
              </Button>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="flex items-center gap-2 text-base">
                <Sparkles className="h-4 w-4 text-teal-600" />
                Review note
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-2 text-sm leading-relaxed text-muted-foreground">
              <p>
                Ecom V1 is tested through the hosted web form with Playwright. Ecom V2 uses the REST API through httpx.
              </p>
              <p>
                The request preview is read-only. URLs and credentials come from the system_config table and secret
                manager — not from testers.
              </p>
            </CardContent>
          </Card>
        </div>
      </div>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0">
          <div>
            <CardTitle className="text-base">Recent runs</CardTitle>
            <CardDescription>Latest executions across both adapters.</CardDescription>
          </div>
          <Button asChild variant="ghost" size="sm">
            <Link to="/runs">
              View all
              <ArrowUpRight className="ml-1 h-4 w-4" />
            </Link>
          </Button>
        </CardHeader>
        <CardContent className="px-0 pb-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="pl-6">Run</TableHead>
                <TableHead>Case</TableHead>
                <TableHead>Adapter</TableHead>
                <TableHead>Environment</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Reference</TableHead>
                <TableHead className="text-right pr-6">Started</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {runs.slice(0, 5).map((run) => (
                <TableRow key={run.id} className="cursor-pointer" onClick={() => openRun(run)}>
                  <TableCell className="pl-6 font-mono text-xs font-medium text-slate-900">{run.id}</TableCell>
                  <TableCell>
                    <div className="max-w-[250px] truncate text-sm text-slate-700">{run.caseName}</div>
                    <div className="font-mono text-[10px] text-muted-foreground">{run.testCaseId}</div>
                  </TableCell>
                  <TableCell>
                    <Badge variant={run.adapter === "web" ? "info" : "secondary"}>
                      {run.adapter === "web" ? "Playwright" : "httpx"}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-xs text-slate-600">{run.environment}</TableCell>
                  <TableCell>
                    <StatusBadge status={run.status} />
                  </TableCell>
                  <TableCell className="font-mono text-xs text-slate-600">{run.reference}</TableCell>
                  <TableCell className="pr-6 text-right text-xs text-muted-foreground">{run.started}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      <div className="flex items-center justify-between rounded-lg border border-dashed bg-white px-4 py-3 text-xs text-muted-foreground">
        <span className="flex items-center gap-2">
          <Layers3 className="h-4 w-4 text-teal-600" />
          Static demo data · {testCases.length} cases · {products.length} products
        </span>
        <span>UI built with shadcn/ui · React + Vite</span>
      </div>

      <RunDetailSheet run={selectedRun} open={runOpen} onOpenChange={setRunOpen} />
    </div>
  );
}
