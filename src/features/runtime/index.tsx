import * as React from "react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Braces,
  Check,
  Database,
  ExternalLink,
  Globe,
  KeyRound,
  LockKeyhole,
  MemoryStick,
  Server,
  ShieldCheck,
  Workflow,
} from "lucide-react";

const oauthSteps = [
  {
    label: "Authorize",
    detail: "SPA redirects to /o/authorize with a PKCE code challenge. No external IdP is involved.",
  },
  {
    label: "Local login",
    detail: "Django authenticates the local account. Password never reaches the SPA.",
  },
  {
    label: "Token exchange",
    detail: "/o/token exchanges the code + PKCE verifier for short-lived access and rotating refresh tokens.",
  },
  {
    label: "Resource call",
    detail: "DRF validates the token and scope, then the business service applies role and merchant scope.",
  },
];

const v1Fields = [
  "select[name=env]",
  "input[name=merchant]",
  "input[name=order_id]",
  "input[name=custom]",
  "select[name=currency_code]",
  "input[name=item_name]",
  "input[name=item_price]",
  "input[name=quantity]",
  "input[name=amount]",
  "input[name=_token]",
];

export function RuntimePage() {
  return (
    <div className="space-y-7">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <div className="mb-2 text-xs font-semibold uppercase tracking-[0.16em] text-teal-700">Architecture review</div>
          <h1 className="text-3xl font-bold tracking-tight text-slate-950">Runtime blueprint</h1>
          <p className="mt-2 max-w-3xl text-sm leading-relaxed text-muted-foreground">
            One Python/Django backend owns business logic and OAuth2. The React UI uses shadcn components. Redis is
            removed; cache is in-process and background jobs use the database.
          </p>
        </div>
        <div className="flex flex-wrap gap-1.5">
          <Badge variant="outline">React + shadcn/ui</Badge>
          <Badge variant="outline">Django 5.2</Badge>
          <Badge variant="outline">Django OAuth Toolkit</Badge>
          <Badge variant="outline">LocMemCache</Badge>
          <Badge variant="outline">Django-Q2 ORM</Badge>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <RuntimeCard
          icon={ShieldCheck}
          title="OAuth2, not SSO"
          detail="Local authorization server: Authorization Code + PKCE for the SPA; client credentials for CI."
          badge="no IdP"
        />
        <RuntimeCard
          icon={MemoryStick}
          title="In-memory cache"
          detail="LocMemCache/cachetools for capability and environment-scoped system config. Process-local, TTL-bounded, no secrets."
          badge="no Redis"
        />
        <RuntimeCard
          icon={Database}
          title="Database queue"
          detail="Django-Q2 with the ORM broker on MySQL 8. A single worker processes queued suites and long runs."
          badge="no broker"
        />
        <RuntimeCard
          icon={Workflow}
          title="Two adapter kinds"
          detail="Playwright for the hosted Ecom V1 web form; httpx for the Ecom V2 REST API."
          badge="hybrid"
        />
      </div>

      <Alert variant="warning">
        <MemoryStick className="h-4 w-4" />
        <AlertTitle>In-memory cache is a deliberate single-instance trade-off</AlertTitle>
        <AlertDescription>
          Cache is lost on restart and is not shared between processes. It must not hold sessions, run state, secrets or
          job queues. If the tool later scales horizontally, switch the cache backend (database, Memcached or
          Redis/Valkey) and keep the same cache API.
        </AlertDescription>
      </Alert>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Configuration model — environment-scoped</CardTitle>
          <CardDescription>
            Environment is selected per run when allowed by the account role. Each environment has its own base URLs and
            domains; dynamic values live in system_config and static values in the settings file.
          </CardDescription>
        </CardHeader>
        <CardContent className="grid gap-4 md:grid-cols-2">
          <div className="rounded-lg border border-teal-200 bg-teal-50/40 p-4">
            <div className="flex items-center gap-2 text-sm font-semibold text-teal-900">
              <Database className="h-4 w-4" /> Dynamic · system_config table
            </div>
            <ul className="mt-3 space-y-1.5 text-xs leading-relaxed text-slate-600">
              <li>Base URL/domain and endpoint path per environment, plus capability enable flags.</li>
              <li>Test data set IDs, allowed currencies/methods and runtime limits.</li>
              <li>Table name confirmed; detailed schema will be designed later.</li>
            </ul>
          </div>
          <div className="rounded-lg border bg-slate-50 p-4">
            <div className="flex items-center gap-2 text-sm font-semibold text-slate-800">
              <LockKeyhole className="h-4 w-4" /> Static · settings file
            </div>
            <ul className="mt-3 space-y-1.5 text-xs leading-relaxed text-slate-600">
              <li>Cache backend/TTL, database connection, OAuth2 token lifetimes and worker concurrency.</li>
              <li>Security headers, allowed hosts, logging and static feature flags.</li>
              <li>Reviewed and deployed with the release artifact.</li>
            </ul>
          </div>
        </CardContent>
      </Card>

      <Tabs defaultValue="ecom-v1">
        <div className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
          <div>
            <h2 className="text-lg font-semibold tracking-tight">Adapter behaviour</h2>
            <p className="text-sm text-muted-foreground">Same case model, different execution mechanics.</p>
          </div>
          <TabsList>
            <TabsTrigger value="ecom-v1" className="gap-2">
              <Globe className="h-4 w-4" /> Ecom V1 · Web
            </TabsTrigger>
            <TabsTrigger value="ecom-v2" className="gap-2">
              <Braces className="h-4 w-4" /> Ecom V2 · REST
            </TabsTrigger>
          </TabsList>
        </div>

        <TabsContent value="ecom-v1" className="mt-4">
          <div className="grid gap-5 xl:grid-cols-[1.08fr_0.92fr]">
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle className="flex items-center gap-2 text-base">
                    <Globe className="h-4 w-4 text-sky-600" /> Hosted checkout page
                  </CardTitle>
                  <Badge variant="info">Playwright</Badge>
                </div>
                <CardDescription>
                  Ecom V1 is a web application. The adapter uses a browser, not a raw HTTP POST.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="rounded-lg border bg-slate-50 p-3">
                  <div className="text-[10px] font-semibold uppercase tracking-wide text-muted-foreground">Target</div>
                  <a
                    href="https://developer.flocash.com/flocash-demo/checkout/create"
                    target="_blank"
                    rel="noreferrer"
                    className="mt-1 inline-flex items-center gap-1 break-all font-mono text-[11px] text-sky-700 underline underline-offset-2"
                  >
                    developer.flocash.com/flocash-demo/checkout/create
                    <ExternalLink className="h-3 w-3 shrink-0" />
                  </a>
                </div>
                <div>
                  <div className="mb-2 text-sm font-semibold">Form selectors owned by the adapter</div>
                  <div className="flex flex-wrap gap-1.5">
                    {v1Fields.map((selector) => (
                      <code key={selector} className="rounded bg-slate-100 px-2 py-1 text-[10px] text-slate-700">
                        {selector}
                      </code>
                    ))}
                  </div>
                </div>
                <div className="space-y-2">
                  {[
                    "Open the page in an isolated browser context",
                    "Read the CSRF token and session cookie",
                    "Fill checkout fields by name attribute",
                    "Wait for checkout-amounts.js to populate the hidden amount",
                    "Submit and capture the final URL, status and screenshot",
                  ].map((step, index) => (
                    <div key={step} className="flex items-start gap-3 text-sm">
                      <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-sky-100 text-[10px] font-bold text-sky-700">
                        {index + 1}
                      </span>
                      <span className="text-slate-600">{step}</span>
                    </div>
                  ))}
                </div>
                <Alert variant="info" className="border-sky-200">
                  <LockKeyhole className="h-4 w-4" />
                  <AlertTitle>Why not raw POST?</AlertTitle>
                  <AlertDescription>
                    The page sets a CSRF token and calculates the amount in JavaScript. Browser automation exercises
                    the real UI, the JS calculation and the redirect path instead of only the server form handler.
                  </AlertDescription>
                </Alert>
              </CardContent>
            </Card>
            <div className="space-y-4">
              <Card className="overflow-hidden">
                <CardHeader className="pb-3">
                  <CardTitle className="text-base">Expected evidence</CardTitle>
                  <CardDescription>Stored with each V1 run, subject to retention.</CardDescription>
                </CardHeader>
                <CardContent className="space-y-2 text-sm text-slate-600">
                  <CheckLine>Final browser URL and page title</CheckLine>
                  <CheckLine>Per-field form values (masked where needed)</CheckLine>
                  <CheckLine>Amount after client-side calculation</CheckLine>
                  <CheckLine>Screenshot of the submitted page</CheckLine>
                  <CheckLine>Console errors and failed network requests</CheckLine>
                  <CheckLine>Correlation ID and masked diagnostics</CheckLine>
                </CardContent>
              </Card>
              <Card className="border-amber-200 bg-amber-50/50">
                <CardHeader className="pb-2">
                  <CardTitle className="text-base text-amber-950">Brittleness guardrail</CardTitle>
                </CardHeader>
                <CardContent className="text-sm leading-relaxed text-amber-900">
                  Selectors are versioned in a page object, not stored as free-form steps in each test case. A page
                  change requires a deliberate adapter version bump and contract test.
                </CardContent>
              </Card>
            </div>
          </div>
        </TabsContent>

        <TabsContent value="ecom-v2" className="mt-4">
          <div className="grid gap-5 xl:grid-cols-[1.05fr_0.95fr]">
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle className="flex items-center gap-2 text-base">
                    <Server className="h-4 w-4 text-teal-600" /> REST checkout
                  </CardTitle>
                  <Badge variant="success">httpx</Badge>
                </div>
                <CardDescription>
                  Ecom V2 is an API adapter. The request preview is generated from the approved contract.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <Alert variant="warning" className="border-amber-200">
                  <KeyRound className="h-4 w-4" />
                  <AlertTitle>Credentials never live in a test case</AlertTitle>
                  <AlertDescription>
                    Merchant account, API user and API password are resolved from a secret-backed credential profile.
                    The form only sees the profile name and masked request preview.
                  </AlertDescription>
                </Alert>
                <div className="rounded-lg border bg-slate-50 p-3 text-xs leading-relaxed text-slate-600">
                  Actual endpoint path, headers, field names and status mapping must come from the Ecom V2 API contract.
                  The flow below is an illustrative mapping until Engineering confirms it.
                </div>
              </CardContent>
            </Card>
            <div className="space-y-4">
              <CodePanel
                title="Request"
                badge="read-only · masked"
                code={`POST {PRODUCT_BASE_URL}/checkout
Authorization: Bearer ****
Idempotency-Key: 8b5e…c214
Content-Type: application/json

{
  "merchantAccount": "DEMO-MER-001",
  "option": "NONE",
  "orderId": "ORD-20261223-001",
  "product": "Test Product",
  "price": "25.00",
  "currency": "USD",
  "quantity": 1,
  "amount": "25.00"
}`}
              />
              <CodePanel
                title="Response"
                badge="normalized"
                code={`{
  "status": "SUCCESS",
  "reference": "FLC-8293017",
  "rawCode": "00"
}`}
              />
            </div>
          </div>
        </TabsContent>
      </Tabs>

      <div className="grid gap-5 xl:grid-cols-[0.95fr_1.05fr]">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <ShieldCheck className="h-4 w-4 text-teal-600" /> OAuth2 in the same backend
            </CardTitle>
            <CardDescription>Authorization Code + PKCE for the SPA; scoped resource server for the API.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {oauthSteps.map((step, index) => (
              <div key={step.label} className="flex gap-3">
                <div className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-teal-50 text-[10px] font-bold text-teal-700">
                  {index + 1}
                </div>
                <div>
                  <div className="text-sm font-semibold text-slate-800">{step.label}</div>
                  <div className="mt-0.5 text-xs leading-relaxed text-muted-foreground">{step.detail}</div>
                </div>
              </div>
            ))}
            <Separator />
            <div className="grid gap-2 text-xs">
              <Endpoint label="Authorization" value="/o/authorize" />
              <Endpoint label="Token exchange" value="/o/token" />
              <Endpoint label="Revoke" value="/o/revoke_token" />
              <Endpoint label="Resource API" value="/api/v1/*" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Adapter matrix</CardTitle>
            <CardDescription>What is actually executable for this demo.</CardDescription>
          </CardHeader>
          <CardContent className="px-0 pb-0">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="pl-6">Product</TableHead>
                  <TableHead>Kind</TableHead>
                  <TableHead>Execution</TableHead>
                  <TableHead>Credential model</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                <TableRow>
                  <TableCell className="pl-6 font-medium">Ecom V1</TableCell>
                  <TableCell>
                    <Badge variant="info">Web app</Badge>
                  </TableCell>
                  <TableCell className="text-xs text-slate-600">Playwright + Chromium</TableCell>
                  <TableCell className="text-xs text-slate-600">Displayed merchant ID · CSRF session</TableCell>
                </TableRow>
                <TableRow>
                  <TableCell className="pl-6 font-medium">Ecom V2</TableCell>
                  <TableCell>
                    <Badge variant="success">REST</Badge>
                  </TableCell>
                  <TableCell className="text-xs text-slate-600">httpx + FlowRunner</TableCell>
                  <TableCell className="text-xs text-slate-600">Secret-backed merchant API profile</TableCell>
                </TableRow>
                <TableRow>
                  <TableCell className="pl-6 font-medium text-muted-foreground">FloStore etc.</TableCell>
                  <TableCell>
                    <Badge variant="outline">Planned</Badge>
                  </TableCell>
                  <TableCell className="text-xs text-muted-foreground">Not enabled</TableCell>
                  <TableCell className="text-xs text-muted-foreground">Capability pending</TableCell>
                </TableRow>
              </TableBody>
            </Table>
            <div className="px-6 py-4 text-xs leading-relaxed text-muted-foreground">
              The demo UI is a clickable mock. It uses shadcn/ui components but does not call the backend, the OAuth2
              token endpoint or external payment APIs.
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Cache and queue — what changed</CardTitle>
          <CardDescription>No Redis broker, no Celery dependency in this scope.</CardDescription>
        </CardHeader>
        <CardContent className="grid gap-4 md:grid-cols-2">
          <div className="rounded-lg border p-4">
            <div className="flex items-center gap-2 text-sm font-semibold">
              <MemoryStick className="h-4 w-4 text-teal-600" /> Cache
            </div>
            <ul className="mt-3 space-y-2 text-xs leading-relaxed text-muted-foreground">
              <li className="flex gap-2">
                <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-600" />
                LocMemCache for capability matrix, deployment config and currency list.
              </li>
              <li className="flex gap-2">
                <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-600" />
                TTL-bound, size-bounded, cleared on restart; invalidation on admin save.
              </li>
              <li className="flex gap-2">
                <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-600" />
                Not used for sessions, secrets, run state or cross-process coordination.
              </li>
            </ul>
          </div>
          <div className="rounded-lg border p-4">
            <div className="flex items-center gap-2 text-sm font-semibold">
              <Database className="h-4 w-4 text-teal-600" /> Queue
            </div>
            <ul className="mt-3 space-y-2 text-xs leading-relaxed text-muted-foreground">
              <li className="flex gap-2">
                <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-600" />
                Django-Q2 with ORM broker on MySQL 8; one worker for the demo.
              </li>
              <li className="flex gap-2">
                <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-600" />
                Jobs carry run IDs, never request objects or secrets.
              </li>
              <li className="flex gap-2">
                <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-600" />
                Unique idempotency key protects duplicate submissions.
              </li>
            </ul>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

function RuntimeCard({
  icon: Icon,
  title,
  detail,
  badge,
}: {
  icon: React.ComponentType<{ className?: string }>;
  title: string;
  detail: string;
  badge: string;
}) {
  return (
    <Card>
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-teal-50 text-teal-700">
            <Icon className="h-4 w-4" />
          </div>
          <Badge variant="outline" className="text-[10px]">
            {badge}
          </Badge>
        </div>
        <CardTitle className="pt-1 text-base">{title}</CardTitle>
        <CardDescription>{detail}</CardDescription>
      </CardHeader>
    </Card>
  );
}

function CheckLine({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex items-start gap-2">
      <Check className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
      <span>{children}</span>
    </div>
  );
}

function Endpoint({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between gap-3 rounded-md border bg-slate-50 px-3 py-2">
      <span className="text-muted-foreground">{label}</span>
      <code className="text-slate-700">{value}</code>
    </div>
  );
}

function CodePanel({ title, badge, code }: { title: string; badge: string; code: string }) {
  return (
    <Card className="overflow-hidden">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <CardTitle className="text-base">{title}</CardTitle>
          <Badge variant="muted">{badge}</Badge>
        </div>
      </CardHeader>
      <CardContent>
        <pre className="code-surface scrollbar-thin max-h-[350px] overflow-auto rounded-lg p-4 text-[11px] leading-relaxed">
          {code}
        </pre>
      </CardContent>
    </Card>
  );
}
