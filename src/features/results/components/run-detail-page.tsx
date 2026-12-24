import { getRouteApi, Link } from "@tanstack/react-router";
import {
  ArrowLeft,
  Check,
  CheckCircle2,
  CircleAlert,
  CircleDashed,
  Clock3,
  Globe,
  GitBranch,
  MinusCircle,
  Server,
  ShieldCheck,
  Wrench,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { ResultBadge } from "@/features/results/components/result-badge";
import { useResultDetail } from "@/features/results/hooks/use-result-detail";
import { toEdges, WorkflowCanvas, type StepNodeType } from "@/features/workflows/components/workflow-canvas";
import { getProduct, testCases, type Run, type RunResultClass } from "@/services/demo/mock-db";
import { buildWorkflowSnapshot, getWorkflow } from "@/services/demo/workflows";
import { cn } from "@/lib/utils";

const resultTone: Record<RunResultClass, string> = {
  Passed: "border-emerald-200 bg-emerald-50 text-emerald-900",
  Failed: "border-red-200 bg-red-50 text-red-900",
  Pending: "border-amber-200 bg-amber-50 text-amber-900",
  Incomplete: "border-slate-200 bg-slate-50 text-slate-800",
  Skipped: "border-slate-200 bg-slate-50 text-slate-800",
  Unknown: "border-amber-200 bg-amber-50 text-amber-900",
  "Tool error": "border-red-200 bg-red-50 text-red-900",
};

const detailRoute = getRouteApi("/_authenticated/runs/$runId");

export function RunDetailPage() {
  const { runId } = detailRoute.useParams();
  const detail = useResultDetail(runId);

  if (detail.isLoading) {
    return (
      <div className="space-y-3">
        <h1 className="text-2xl font-bold tracking-tight">Loading test result…</h1>
        <p className="text-sm text-muted-foreground">Resolving the run and its workflow snapshot.</p>
      </div>
    );
  }

  if (!detail.data) {
    return (
      <div className="space-y-4">
        <h1 className="text-2xl font-bold tracking-tight">Test result not found</h1>
        <p className="max-w-xl text-sm text-muted-foreground">
          {runId} is not available in this demo store. New simulated runs stay until the page is reloaded.
        </p>
        <Button asChild variant="outline">
          <Link to="/runs">
            <ArrowLeft className="h-4 w-4" />
            Back to test results
          </Link>
        </Button>
      </div>
    );
  }

  return <RunDetailView run={detail.data} />;
}

function RunDetailView({ run }: { run: Run }) {
  const product = getProduct(run.productId);
  const isWeb = run.adapter === "web";
  const passedAssertions = run.assertions.filter((assertion) => assertion.status === "Passed").length;
  const failedAssertions = run.assertions.filter((assertion) => assertion.status === "Failed").length;
  const notRunAssertions = run.assertions.filter((assertion) => assertion.status === "Not run").length;
  const hasEvidence = run.resultClass !== "Skipped" && run.resultClass !== "Tool error";
  const amountLabel = run.amountLabel ?? "USD 25.00";
  const currency = amountLabel.split(" ")[0] || "USD";
  const amount = amountLabel.split(" ").slice(1).join(" ") || "25.00";
  const requestPreview = {
    merchantAccount: run.merchantAccount || "DEMO-MER-001",
    option: run.option ?? "NONE",
    orderId: run.orderId ?? "ORD-20261223-001",
    currency,
    amount,
    quantity: run.quantity ?? 1,
  };
  const linkedCase = testCases.find((testCase) => testCase.id === run.testCaseId);
  const workflowId = run.workflowId ?? linkedCase?.workflowId;
  const workflow = workflowId ? getWorkflow(workflowId) : undefined;
  const workflowSteps =
    run.workflowSteps ??
    (workflow
      ? buildWorkflowSnapshot(workflow, {
          resultClass: run.resultClass,
          expected: run.expected,
          actual: run.actual,
          reference: run.reference,
          failureStepId: linkedCase?.failureStepId,
        }).steps
      : []);
  const workflowStatusById = new Map(workflowSteps.map((step) => [step.id, step.status]));
  const snapshotNodes: StepNodeType[] = workflow
    ? workflow.steps.map((step) => ({
        id: step.id,
        type: "step",
        position: { x: step.x, y: step.y },
        data: { ...step, status: workflowStatusById.get(step.id) ?? "skipped" },
      }))
    : [];
  const workflowEdges = workflow ? toEdges(workflow) : [];
  const workflowHeight = workflow
    ? `max(${Math.max(380, Math.max(...workflow.steps.map((step) => step.y)) + 180)}px, clamp(380px, 44vh, 560px))`
    : 320;

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 xl:flex-row xl:items-end xl:justify-between">
        <div className="min-w-0">
          <Button asChild variant="ghost" size="sm" className="-ml-2 mb-2 text-muted-foreground">
            <Link to="/runs">
              <ArrowLeft className="h-4 w-4" />
              Back to test results
            </Link>
          </Button>
          <div className="mb-2 text-xs font-semibold uppercase tracking-[0.16em] text-teal-700">Result detail</div>
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-2xl font-bold tracking-tight text-slate-950 sm:text-3xl">{run.caseName}</h1>
            <ResultBadge result={run.resultClass} />
          </div>
          <p className="mt-2 text-sm text-muted-foreground">
            {run.id} · {product?.name ?? run.productId} · {run.started}
          </p>
          <div className="mt-3 flex flex-wrap items-center gap-2">
            <Badge variant={isWeb ? "info" : "secondary"}>
              {isWeb ? <Globe className="mr-1 h-3 w-3" /> : <Server className="mr-1 h-3 w-3" />}
              {product?.adapterLabel}
            </Badge>
            <Badge variant="outline">{run.environment}</Badge>
            {run.option && <Badge variant="outline">Option {run.option}</Badge>}
          </div>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button variant="outline" size="sm" asChild>
            <Link to="/cases" search={{ case: run.testCaseId }}>View test case</Link>
          </Button>
          <Button size="sm" asChild>
            <Link
              to="/runs/new"
              search={{ product: run.productId as "ecom-v1" | "ecom-v2", case: run.testCaseId }}
            >
              Run again
            </Link>
          </Button>
        </div>
      </div>

      <div className="grid gap-4 xl:grid-cols-[minmax(0,1.55fr)_minmax(0,0.85fr)]">
        <div className={`rounded-lg border p-4 ${resultTone[run.resultClass]}`}>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="text-xs font-semibold uppercase tracking-[0.12em] opacity-70">Result classification</div>
            <Badge variant={run.resultClass === "Passed" ? "success" : "muted"}>
              {run.resultClass === "Passed" ? "Counts as passed" : "Not counted as passed"}
            </Badge>
          </div>
          <div className="mt-3 flex flex-wrap items-center gap-2">
            <ResultBadge result={run.resultClass} />
            <span className="text-sm font-medium">{run.classificationReason}</span>
          </div>
          <div className="mt-3 grid gap-2 sm:grid-cols-2">
            <div className="rounded-md border border-white/70 bg-white/70 p-3">
              <div className="text-[10px] font-semibold uppercase tracking-wide opacity-60">Expected</div>
              <div className="mt-1 font-mono text-sm font-semibold">{run.expected}</div>
            </div>
            <div className="rounded-md border border-white/70 bg-white/70 p-3">
              <div className="text-[10px] font-semibold uppercase tracking-wide opacity-60">Actual</div>
              <div className="mt-1 font-mono text-sm font-semibold">{run.actual}</div>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <Meta label="Reference" value={run.reference} mono />
          <Meta label="Started · duration" value={`${run.started} · ${run.duration}`} />
          <Meta label="Trigger" value={run.trigger} />
          <Meta label="Run by" value={run.user} />
          <Meta label="Test case · version" value={`${run.testCaseId} · v${run.caseVersion}`} mono />
          <Meta label="Raw run status" value={run.status} />
        </div>
      </div>

      <Card>
        <CardHeader>
          <div className="flex flex-wrap items-start justify-between gap-2">
            <div>
              <CardTitle className="flex items-center gap-2 text-base">
                <GitBranch className="h-4 w-4 text-teal-600" />
                Workflow snapshot
              </CardTitle>
              <CardDescription>
                {workflowSteps.length > 0
                  ? `${workflow?.name ?? run.workflowName ?? "Workflow"} · read-only workflow with captured step outcomes.`
                  : "No workflow snapshot was captured for this test case yet."}
              </CardDescription>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant="muted">View only</Badge>
              {workflowSteps.length > 0 && (
                <Badge variant="outline">
                  {workflowSteps.filter((step) => step.status === "passed").length} passed ·{" "}
                  {workflowSteps.filter((step) => step.status === "failed").length} failed ·{" "}
                  {workflowSteps.filter((step) => step.status === "pending").length} pending ·{" "}
                  {workflowSteps.filter((step) => step.status === "skipped").length} skipped
                </Badge>
              )}
              {workflow && (
                <Button variant="outline" size="sm" asChild>
                  <Link to="/workflows/$workflowId" params={{ workflowId: workflow.id }}>
                    <GitBranch className="mr-1 h-3.5 w-3.5" />
                    View workflow
                  </Link>
                </Button>
              )}
            </div>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          {workflow && snapshotNodes.length > 0 && (
            <div className="overflow-hidden rounded-lg border bg-slate-50">
              <WorkflowCanvas
                nodes={snapshotNodes}
                edges={workflowEdges}
                readOnly
                height={workflowHeight}
              />
            </div>
          )}

          {workflowSteps.length > 0 ? (
            <div className="space-y-2.5">
              {workflowSteps.map((step) => {
                const status = step.status;
                const Icon =
                  status === "passed"
                    ? Check
                    : status === "failed"
                      ? CircleAlert
                      : status === "pending"
                        ? Clock3
                        : MinusCircle;
                const tone =
                  status === "passed"
                    ? "bg-emerald-100 text-emerald-700"
                    : status === "failed"
                      ? "bg-red-100 text-red-700"
                      : status === "pending"
                        ? "bg-amber-100 text-amber-700"
                        : "bg-slate-100 text-slate-500";
                const badgeVariant = (
                  status === "passed"
                    ? "success"
                    : status === "failed"
                      ? "destructive"
                      : status === "pending"
                        ? "warning"
                        : "muted"
                ) as "success" | "destructive" | "warning" | "muted";
                return (
                  <div
                    key={step.id}
                    className={cn(
                      "rounded-lg border bg-white p-3",
                      status === "failed" && "border-rose-200 bg-rose-50/50",
                      status === "pending" && "border-amber-200 bg-amber-50/50",
                      status === "skipped" && "border-slate-200 bg-slate-50/60",
                    )}
                  >
                    <div className="flex items-start gap-3">
                      <span className={`mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full ${tone}`}>
                        <Icon className="h-3.5 w-3.5" />
                      </span>
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-start justify-between gap-2">
                          <div className="min-w-0">
                            <div className={cn("text-sm font-medium", status === "skipped" ? "text-slate-500" : "text-slate-800")}>
                              {step.label}
                            </div>
                            {step.sublabel && (
                              <div className="mt-0.5 font-mono text-[10px] text-muted-foreground">{step.sublabel}</div>
                            )}
                          </div>
                          <Badge variant={badgeVariant}>
                            {status === "passed" ? "Passed" : status === "failed" ? "Failed" : status === "pending" ? "Pending" : "Skipped"}
                          </Badge>
                        </div>
                        <p
                          className={cn(
                            "mt-1 text-xs leading-relaxed",
                            status === "failed"
                              ? "text-rose-700"
                              : status === "pending"
                                ? "text-amber-800"
                                : "text-muted-foreground",
                          )}
                        >
                          {step.message}
                        </p>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="rounded-lg border bg-white p-4">
              <div className="space-y-2">
                {run.steps.map((step) => (
                  <div key={step} className="flex items-center gap-3 text-sm">
                    <Check className="h-3.5 w-3.5 shrink-0 text-emerald-600" />
                    <span className="text-slate-700">{step}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      <div className="grid gap-6 xl:grid-cols-[minmax(0,1.15fr)_minmax(0,0.85fr)]">
        <Card>
          <CardHeader>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <CardTitle className="text-base">Assertions</CardTitle>
              <Badge variant={failedAssertions > 0 ? "destructive" : "secondary"}>
                {passedAssertions} passed · {failedAssertions} failed · {notRunAssertions} not run
              </Badge>
            </div>
          </CardHeader>
          <CardContent className="space-y-2">
            {run.assertions.map((assertion) => (
              <div key={assertion.label} className="rounded-lg border bg-white p-3">
                <div className="flex items-start gap-2">
                  {assertion.status === "Passed" ? (
                    <Check className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                  ) : assertion.status === "Failed" ? (
                    <CircleAlert className="mt-0.5 h-4 w-4 shrink-0 text-red-600" />
                  ) : (
                    <MinusCircle className="mt-0.5 h-4 w-4 shrink-0 text-slate-400" />
                  )}
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="text-sm font-medium text-slate-800">{assertion.label}</span>
                      <Badge
                        variant={
                          assertion.status === "Passed"
                            ? "success"
                            : assertion.status === "Failed"
                              ? "destructive"
                              : "muted"
                        }
                      >
                        {assertion.status}
                      </Badge>
                    </div>
                    <div className="mt-1 grid gap-1 text-[11px] text-muted-foreground sm:grid-cols-2">
                      <div>
                        Expected: <span className="font-mono text-slate-600">{assertion.expected}</span>
                      </div>
                      <div>
                        Actual: <span className="font-mono text-slate-600">{assertion.actual}</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>

        <div className="space-y-4">
          {isWeb ? (
            hasEvidence ? (
              <div>
                <div className="mb-2 flex items-center justify-between">
                  <div className="text-sm font-semibold">Captured page</div>
                  <Badge variant="muted">screenshot artifact</Badge>
                </div>
                <div className="overflow-hidden rounded-lg border bg-slate-50">
                  <div className="flex items-center gap-2 border-b bg-slate-100 px-3 py-2">
                    <span className="h-2 w-2 rounded-full bg-red-300" />
                    <span className="h-2 w-2 rounded-full bg-amber-300" />
                    <span className="h-2 w-2 rounded-full bg-emerald-300" />
                    <span className="ml-2 truncate font-mono text-[10px] text-slate-500">
                      developer.flocash.com/flocash-demo/checkout/create
                    </span>
                  </div>
                  <img
                    src="/ecomv1-checkout.png"
                    alt="Ecom V1 checkout page captured during the demo run"
                    className="h-auto w-full"
                    loading="lazy"
                  />
                </div>
                <div className="mt-2 flex items-start gap-2 text-xs text-muted-foreground">
                  <ShieldCheck className="mt-0.5 h-3.5 w-3.5 text-emerald-600" />
                  Test data only. The browser context is isolated per run; secrets and card fields are never stored.
                </div>
              </div>
            ) : (
              <EmptyEvidence />
            )
          ) : hasEvidence ? (
            <div className="space-y-3">
              <div>
                <div className="mb-2 flex items-center justify-between">
                  <div className="text-sm font-semibold">Request preview</div>
                  <Badge variant="muted">masked</Badge>
                </div>
                <pre className="code-surface scrollbar-thin overflow-x-auto rounded-lg p-4 text-[11px] leading-relaxed">
{`POST {TARGET_BASE_URL}/checkout
Authorization: Bearer ****
Idempotency-Key: 8b5e…c214
Flow: ecom2_checkout_v1

${JSON.stringify(requestPreview, null, 2)}`}
                </pre>
              </div>
              <div className="rounded-lg border bg-slate-50 p-4">
                <div className="mb-1 flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-slate-700">
                  {run.resultClass === "Passed" ? (
                    <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
                  ) : (
                    <CircleDashed className="h-3.5 w-3.5 text-amber-600" />
                  )}
                  Provider response · normalized
                </div>
                <pre className="overflow-x-auto text-xs leading-relaxed text-slate-700">
{`{
  "status": "${run.actual}",
  "reference": ${run.reference === "—" ? "null" : `"${run.reference}"`},
  "classification": "${run.resultClass}"
}`}
                </pre>
              </div>
            </div>
          ) : (
            <EmptyEvidence />
          )}

          <div className="rounded-lg border bg-slate-50 p-4 text-xs text-muted-foreground">
            This is a simulated review run. The demo UI does not call FloCash APIs, the OAuth2 token endpoint or the
            hosted checkout page. Evidence is mock data for review.
          </div>
        </div>
      </div>
    </div>
  );
}

function EmptyEvidence() {
  return (
    <div className="mt-6 rounded-lg border border-dashed bg-slate-50 p-5 text-center text-sm text-muted-foreground">
      <Wrench className="mx-auto mb-2 h-5 w-5 text-slate-400" />
      No execution evidence was captured for this result.
    </div>
  );
}

function Meta({ label, value, mono }: { label: string; value: string; mono?: boolean }) {
  return (
    <div className="rounded-lg border bg-white p-3">
      <div className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">{label}</div>
      <div className={mono ? "mt-1 font-mono text-xs text-slate-800" : "mt-1 text-sm text-slate-800"}>{value}</div>
    </div>
  );
}
