import * as React from "react";
import { Bot, LockKeyhole, ShieldCheck, Sparkles } from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

export function AssistantPage() {
  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div>
          <div className="mb-2 text-xs font-semibold uppercase tracking-[0.16em] text-teal-700">Phase 5 · deferred</div>
          <h1 className="text-3xl font-bold tracking-tight text-slate-950">AI assistant</h1>
          <p className="mt-2 max-w-3xl text-sm leading-relaxed text-muted-foreground">
            AI can help find existing cases, draft assertions and summarize run evidence after the demo tool and its
            codebase are available for review. It is not enabled in the initial release.
          </p>
        </div>
        <Badge variant="purple" className="w-fit gap-1 self-start">
          <Sparkles className="h-3 w-3" /> Phase 5 · off
        </Badge>
      </div>

      <Alert variant="warning">
        <LockKeyhole className="h-4 w-4" />
        <AlertTitle>Feature flag is off</AlertTitle>
        <AlertDescription>
          Provider, budget, data policy and security approval must be recorded before this feature is enabled. The core
          simulation, case library and regression suites work without AI.
        </AlertDescription>
      </Alert>

      <div className="grid gap-5 lg:grid-cols-[1fr_0.85fr]">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <Bot className="h-4 w-4 text-violet-600" /> Assistant workspace
            </CardTitle>
            <CardDescription>Disabled in this demo. The input is illustrative only.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="rounded-lg border bg-slate-50 p-4">
              <div className="text-sm font-medium text-slate-700">Ask about test cases</div>
              <div className="mt-2 flex h-10 items-center rounded-md border bg-white px-3 text-sm text-muted-foreground">
                Try “Find an Ecom V2 checkout case that expects a decline”...
                <Button variant="secondary" size="sm" className="ml-auto" disabled>
                  Send
                </Button>
              </div>
              <p className="mt-2 text-xs text-muted-foreground">
                AI suggestions are permission-aware and must reference actual accessible cases.
              </p>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <FutureCard
                badge="Permission-filtered"
                title="Find similar cases"
                body="Searches only cases the user can already open; references the real case ID and product."
              />
              <FutureCard
                badge="Draft needs review"
                title="Draft assertions"
                body="A suggestion becomes a draft; the user reviews and saves it before it can run."
              />
              <FutureCard
                badge="Evidence-based"
                title="Summarize a run"
                body="Summaries cite stored run evidence and are labelled AI-assisted."
              />
              <FutureCard
                badge="Never auto-run"
                title="Propose an action"
                body="No action executes without normal validation, permission and explicit confirmation."
              />
            </div>
          </CardContent>
        </Card>

        <Card className="border-slate-200 bg-slate-50">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <ShieldCheck className="h-4 w-4 text-teal-600" /> Guardrails
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-2 text-sm text-slate-600">
            <Guardrail>No credential, token, full card data or unnecessary PII in prompts.</Guardrail>
            <Guardrail>No bypass of authentication, role, environment or merchant scope.</Guardrail>
            <Guardrail>No autonomous execution, especially for LIVE or restricted actions.</Guardrail>
            <Guardrail>Core tool remains usable when the AI service is unavailable.</Guardrail>
            <Guardrail>Provider, budget, retention and security approval are recorded first.</Guardrail>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

function FutureCard({ badge, title, body }: { badge: string; title: string; body: string }) {
  return (
    <div className="rounded-lg border bg-white p-3">
      <div className="flex items-start justify-between gap-2">
        <div className="text-sm font-semibold text-slate-800">{title}</div>
        <Badge variant="outline" className="text-[10px]">
          {badge}
        </Badge>
      </div>
      <p className="mt-2 text-xs leading-relaxed text-muted-foreground">{body}</p>
    </div>
  );
}

function Guardrail({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex items-start gap-2">
      <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-teal-600" />
      <span>{children}</span>
    </div>
  );
}
