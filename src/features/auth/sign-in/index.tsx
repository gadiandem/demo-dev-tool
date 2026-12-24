import * as React from "react";
import { useNavigate, useSearch } from "@tanstack/react-router";
import {
  ArrowRight,
  Braces,
  Check,
  Globe,
  KeyRound,
  Loader2,
  LockKeyhole,
  Server,
  ShieldCheck,
} from "lucide-react";
import { BrandLockup } from "@/components/brand";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useAuth } from "@/features/auth/hooks/use-auth";
import { safeAuthRedirect } from "@/lib/auth-redirect";

const flowSteps = [
  {
    icon: KeyRound,
    title: "Local OAuth2 server",
    description: "Django OAuth Toolkit issues short-lived access tokens. No external SSO provider.",
  },
  {
    icon: ShieldCheck,
    title: "Authorization Code + PKCE",
    description: "The SPA is a public client. The code verifier never leaves the browser.",
  },
  {
    icon: Server,
    title: "Business API in the same backend",
    description: "Scopes protect runs, cases, reports and admin actions without a separate identity service.",
  },
];

export function SignInPage() {
  const { user, signIn } = useAuth();
  const navigate = useNavigate();
  const { redirect } = useSearch({ from: "/(auth)/sign-in" });
  const returnTo = safeAuthRedirect(redirect);
  const [email, setEmail] = React.useState("qa.user@flocash.local");
  const [password, setPassword] = React.useState("demo");
  const [loading, setLoading] = React.useState(false);
  const [error, setError] = React.useState("");

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError("");
    setLoading(true);
    try {
      await signIn(email, password);
      navigate({ to: returnTo, replace: true });
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Unable to sign in.");
    } finally {
      setLoading(false);
    }
  };

  if (user) {
    return null;
  }

  return (
    <div className="grid min-h-screen bg-slate-50 lg:grid-cols-[1.08fr_0.92fr]">
      <section className="sidebar-texture relative hidden overflow-hidden p-10 text-white lg:flex lg:flex-col">
        <div className="pointer-events-none absolute inset-0 demo-grid opacity-20" />
        <div className="relative flex items-center justify-between">
          <BrandLockup surface="dark" size="md" />
          <Badge className="border-white/15 bg-white/5 text-slate-200" variant="outline">
            Demo UI · shadcn/ui
          </Badge>
        </div>

        <div className="relative my-auto max-w-xl py-16">
          <div className="mb-4 text-xs font-bold uppercase tracking-[0.2em] text-teal-300">
            QA test workspace
          </div>
          <h1 className="text-4xl font-bold leading-[1.08] tracking-tight md:text-5xl">
            One tool for web flows and REST payment tests.
          </h1>
          <p className="mt-5 max-w-lg text-base leading-relaxed text-slate-300">
            Ecom V1 is a browser flow. Ecom V2 is a REST API. The same workspace lets QA choose the adapter, build a
            reusable case and keep the evidence together.
          </p>

          <div className="mt-8 grid gap-4">
            {flowSteps.map((item) => {
              const Icon = item.icon;
              return (
                <div key={item.title} className="flex gap-3 rounded-lg border border-white/10 bg-white/[0.035] p-4">
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-teal-300/10 text-teal-300">
                    <Icon className="h-4 w-4" />
                  </div>
                  <div>
                    <div className="text-sm font-semibold text-slate-100">{item.title}</div>
                    <div className="mt-1 text-xs leading-relaxed text-slate-400">{item.description}</div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="relative flex items-center gap-5 text-xs text-slate-500">
          <span className="flex items-center gap-1.5">
            <Check className="h-3.5 w-3.5 text-teal-400" /> Local accounts
          </span>
          <span className="flex items-center gap-1.5">
            <Check className="h-3.5 w-3.5 text-teal-400" /> OAuth2 scopes
          </span>
          <span className="flex items-center gap-1.5">
            <Check className="h-3.5 w-3.5 text-teal-400" /> No Redis
          </span>
        </div>
      </section>

      <section className="flex items-center justify-center p-5 sm:p-8">
        <div className="w-full max-w-md">
          <div className="mb-6 flex items-center gap-3 lg:hidden">
            <BrandLockup size="sm" />
          </div>

          <Card className="border-slate-200 shadow-xl shadow-slate-200/60">
            <CardHeader className="space-y-2">
              <div className="flex items-center justify-between">
                <Badge variant="secondary">OAuth2 login</Badge>
                <div className="flex items-center gap-1.5 text-[11px] text-muted-foreground">
                  <LockKeyhole className="h-3 w-3" /> local server
                </div>
              </div>
              <CardTitle className="text-2xl">Sign in to the workspace</CardTitle>
              <CardDescription>
                The backend combines business APIs with its own OAuth2 authorization server. No SSO redirect is
                involved.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <form className="space-y-4" onSubmit={handleSubmit}>
                <div className="space-y-2">
                  <Label htmlFor="email">Email</Label>
                  <Input
                    id="email"
                    type="email"
                    autoComplete="email"
                    value={email}
                    onChange={(event) => setEmail(event.target.value)}
                    placeholder="qa.user@flocash.local"
                  />
                </div>
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <Label htmlFor="password">Password</Label>
                    <span className="text-[11px] text-muted-foreground">Demo password: demo</span>
                  </div>
                  <Input
                    id="password"
                    type="password"
                    autoComplete="current-password"
                    value={password}
                    onChange={(event) => setPassword(event.target.value)}
                  />
                </div>

                {error && (
                  <Alert variant="destructive">
                    <AlertDescription>{error}</AlertDescription>
                  </Alert>
                )}

                <Button className="w-full" type="submit" disabled={loading}>
                  {loading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <KeyRound className="mr-2 h-4 w-4" />}
                  Continue with OAuth2
                  {!loading && <ArrowRight className="ml-2 h-4 w-4" />}
                </Button>
              </form>

              <div className="mt-5 flex items-start gap-2 rounded-lg border bg-slate-50 p-3 text-xs leading-relaxed text-muted-foreground">
                <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-teal-600" />
                <div>
                  Demo UI: the OAuth2 token exchange is simulated. Production uses the authorization server&apos;s
                  redirect and PKCE flow.
                </div>
              </div>

              <div className="mt-5 flex flex-wrap gap-1.5">
                <Badge variant="outline" className="gap-1">
                  <Braces className="h-3 w-3" /> scopes
                </Badge>
                <Badge variant="outline" className="gap-1">
                  <Globe className="h-3 w-3" /> web + REST
                </Badge>
                <Badge variant="outline" className="gap-1">
                  <LockKeyhole className="h-3 w-3" /> local
                </Badge>
                <Badge variant="outline">access 30m · refresh 8h · idle 15m</Badge>
              </div>
            </CardContent>
          </Card>
        </div>
      </section>
    </div>
  );
}
