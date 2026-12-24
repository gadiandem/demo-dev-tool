import { Link } from "@tanstack/react-router";
import {
  Check,
  CheckCircle2,
  CircleAlert,
  CircleDashed,
  CircleHelp,
  Clock3,
  Globe,
  MinusCircle,
  Server,
  ShieldCheck,
  Wrench,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { ResultBadge } from "@/features/results/components/result-badge";
import { getProduct, type Run, type RunResultClass } from "@/services/demo/mock-db";

const resultTone: Record<RunResultClass, string> = {
  Passed: "border-emerald-200 bg-emerald-50 text-emerald-900",
  Failed: "border-red-200 bg-red-50 text-red-900",
  Pending: "border-amber-200 bg-amber-50 text-amber-900",
  Incomplete: "border-slate-200 bg-slate-50 text-slate-800",
  Skipped: "border-slate-200 bg-slate-50 text-slate-800",
  Unknown: "border-amber-200 bg-amber-50 text-amber-900",
  "Tool error": "border-red-200 bg-red-50 text-red-900",
};

export function RunDetailSheet({
  run,
  open,
  onOpenChange,
}: {
  run: Run | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  if (!run) return null;

  const product = getProduct(run.productId);
  const isWeb = run.adapter === "web";
  const passedAssertions = run.assertions.filter((assertion) => assertion.status === "Passed").length;
  const failedAssertions = run.assertions.filter((assertion) => assertion.status === "Failed").length;
  const notRunAssertions = run.assertions.filter((assertion) => assertion.status === "Not run").length;
  const hasEvidence = run.resultClass !== "Skipped" && run.resultClass !== "Tool error";

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="right" className="scrollbar-thin overflow-y-auto sm:max-w-2xl">
        <SheetHeader className="pr-8">
          <div className="mb-2 flex flex-wrap items-center gap-2">
            <ResultBadge result={run.resultClass} />
            <Badge variant={isWeb ? "info" : "secondary"}>
              {isWeb ? <Globe className="mr-1 h-3 w-3" /> : <Server className="mr-1 h-3 w-3" />}
              {product?.adapterLabel}
            </Badge>
            <Badge variant="outline">{run.environment}</Badge>
          </div>
          <SheetTitle>{run.caseName}</SheetTitle>
          <SheetDescription>
            {run.id} · {product?.name ?? run.productId} · {run.started}
          </SheetDescription>
        </SheetHeader>

        <div className="mt-6 grid grid-cols-2 gap-3">
          <Meta label="Reference" value={run.reference} mono />
          <Meta label="Started · duration" value={`${run.started} · ${run.duration}`} />
          <Meta label="Trigger" value={run.trigger} />
          <Meta label="Run by" value={run.user} />
          <Meta label="Test case · version" value={`${run.testCaseId} · v${run.caseVersion}`} mono />
          <Meta label="Raw run status" value={run.status} />
        </div>

        <div className={`mt-6 rounded-lg border p-4 ${resultTone[run.resultClass]}`}>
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

        <Separator className="my-6" />

        <div className="flex items-center justify-between gap-2">
          <div className="text-sm font-semibold">Assertions</div>
          <Badge variant={failedAssertions > 0 ? "destructive" : "secondary"}>
            {passedAssertions} passed · {failedAssertions} failed · {notRunAssertions} not run
          </Badge>
        </div>
        <div className="mt-3 space-y-2">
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
        </div>

        <Separator className="my-6" />

        <div className="flex items-center gap-2 text-sm font-semibold">
          {isWeb ? <Globe className="h-4 w-4 text-teal-600" /> : <Server className="h-4 w-4 text-sky-600" />}
          {isWeb ? "Browser execution" : "REST execution"}
        </div>
        <p className="mt-1 text-sm text-muted-foreground">
          {isWeb
            ? "Playwright drives the hosted checkout page, resolves the CSRF token and waits for the client-side amount."
            : "httpx resolves the credential profile and sends the approved checkout payload to the configured API."}
        </p>

        <div className="mt-4 rounded-lg border bg-white p-4">
          <div className="space-y-3">
            {run.steps.map((step, index) => {
              const isLast = index === run.steps.length - 1;
              const status = !isLast || run.resultClass === "Passed" ? "Passed" : run.resultClass;
              const Icon =
                status === "Passed"
                  ? Check
                  : status === "Failed" || status === "Tool error"
                    ? CircleAlert
                    : status === "Pending" || status === "Incomplete"
                      ? Clock3
                      : status === "Unknown"
                        ? CircleHelp
                        : MinusCircle;
              const tone =
                status === "Passed"
                  ? "bg-emerald-100 text-emerald-700"
                  : status === "Failed" || status === "Tool error"
                    ? "bg-red-100 text-red-700"
                    : status === "Pending" || status === "Incomplete" || status === "Unknown"
                      ? "bg-amber-100 text-amber-700"
                      : "bg-slate-100 text-slate-600";
              return (
                <div key={step} className="flex items-center gap-3 text-sm">
                  <span className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full ${tone}`}>
                    <Icon className="h-3.5 w-3.5" />
                  </span>
                  <span className={status === "Passed" ? "text-slate-700" : "font-medium text-slate-800"}>{step}</span>
                </div>
              );
            })}
          </div>
        </div>

        {isWeb ? (
          hasEvidence ? (
            <div className="mt-6">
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
          <div className="mt-6 space-y-3">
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

{
  "merchantAccount": "DEMO-MER-001",
  "option": "NONE",
  "orderId": "ORD-20261223-001",
  "currency": "USD",
  "amount": "25.00",
  "quantity": 1
}`}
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

        <div className="mt-6 rounded-lg border bg-slate-50 p-3 text-xs text-muted-foreground">
          <div className="font-semibold text-slate-700">Review links</div>
          <div className="mt-2 flex flex-wrap gap-2">
            <Button variant="outline" size="sm" asChild>
              <Link to="/cases" search={{ case: run.testCaseId }}>View test case</Link>
            </Button>
            <Button variant="outline" size="sm" asChild>
              <Link
                to="/runs/new"
                search={{ product: run.productId as "ecom-v1" | "ecom-v2", case: run.testCaseId }}
              >
                Run again
              </Link>
            </Button>
          </div>
        </div>

        <div className="mt-4 rounded-lg border bg-slate-50 p-4 text-xs text-muted-foreground">
          This is a simulated review run. The demo UI does not call FloCash APIs, the OAuth2 token endpoint or the
          hosted checkout page. Evidence is mock data for review.
        </div>
      </SheetContent>
    </Sheet>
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
