import * as React from "react";
import { CheckCircle2, Globe, Pencil, Plus, ShieldAlert } from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { accountScopes, environmentRecords, getProduct } from "@/services/demo/mock-db";

const riskVariant = (risk: string) => {
  if (risk === "Low") return "success" as const;
  if (risk === "Medium") return "warning" as const;
  if (risk === "High") return "info" as const;
  return "destructive" as const;
};

const statusVariant = (status: string) => {
  if (status === "Active") return "success" as const;
  if (status === "Inactive") return "muted" as const;
  return "destructive" as const;
};

export function EnvironmentsPage() {
  const active = environmentRecords.filter((environment) => environment.status === "Active").length;
  const blocked = environmentRecords.filter((environment) => environment.status === "Blocked").length;

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div>
          <div className="mb-2 text-xs font-semibold uppercase tracking-[0.16em] text-teal-700">Administration</div>
          <h1 className="text-3xl font-bold tracking-tight text-slate-950">Environments</h1>
          <p className="mt-2 max-w-3xl text-sm leading-relaxed text-muted-foreground">
            Define the environment labels, risk, active state and services. A run can select only environments granted
            to the account role.
          </p>
        </div>
        <Button>
          <Plus className="h-4 w-4" />
          New environment
        </Button>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <Metric icon={CheckCircle2} label="Active" value={String(active)} detail="Selectable in runs when role allows" tone="bg-emerald-50 text-emerald-700" />
        <Metric icon={Globe} label="Defined" value={String(environmentRecords.length)} detail="Sandbox, staging, secure, ET, cert, live" tone="bg-sky-50 text-sky-700" />
        <Metric icon={ShieldAlert} label="Blocked / inactive" value={String(blocked + environmentRecords.filter((e) => e.status === "Inactive").length)} detail="Not selectable" tone="bg-amber-50 text-amber-700" />
      </div>

      <Alert variant="info">
        <Globe className="h-4 w-4" />
        <AlertTitle>Environment options are role-based</AlertTitle>
        <AlertDescription>
          The intersection of the account role and the product capability determines the options in New run. LIVE is
          blocked; inactive environments are never selectable.
        </AlertDescription>
      </Alert>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Environment registry</CardTitle>
          <CardDescription>Services and account roles that can use each environment.</CardDescription>
        </CardHeader>
        <CardContent className="px-0 pb-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="pl-6">Environment</TableHead>
                <TableHead>Name</TableHead>
                <TableHead>Risk</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Services</TableHead>
                <TableHead>Allowed roles</TableHead>
                <TableHead className="pr-6 text-right">Action</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {environmentRecords.map((environment) => {
                const roles = Array.from(
                  new Set(accountScopes.filter((scope) => scope.environments.includes(environment.code)).map((scope) => scope.role)),
                );
                return (
                  <TableRow key={environment.id}>
                    <TableCell className="pl-6">
                      <span className="font-mono text-xs font-medium text-slate-900">{environment.code}</span>
                    </TableCell>
                    <TableCell className="text-sm text-slate-700">{environment.name}</TableCell>
                    <TableCell>
                      <Badge variant={riskVariant(environment.risk)}>{environment.risk}</Badge>
                    </TableCell>
                    <TableCell>
                      <Badge variant={statusVariant(environment.status)}>{environment.status}</Badge>
                    </TableCell>
                    <TableCell>
                      <div className="flex flex-wrap gap-1">
                        {environment.services.length ? (
                          environment.services.map((service) => (
                            <Badge key={service} variant="outline">
                              {getProduct(service)?.name ?? service}
                            </Badge>
                          ))
                        ) : (
                          <span className="text-xs text-muted-foreground">—</span>
                        )}
                      </div>
                    </TableCell>
                    <TableCell className="text-xs text-slate-600">{roles.length ? roles.join(", ") : "Unassigned"}</TableCell>
                    <TableCell className="pr-6 text-right">
                      <Button variant="ghost" size="sm">
                        <Pencil className="mr-1 h-3.5 w-3.5" />
                        Edit
                      </Button>
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      <Card className="border-dashed bg-slate-50/70 shadow-none">
        <CardHeader>
          <CardTitle className="text-base">How the selector works</CardTitle>
        </CardHeader>
        <CardContent className="grid gap-3 md:grid-cols-3">
          <Rule number="1" title="Environment registry" body="Admin defines available environments, risk and which services each environment supports." />
          <Rule number="2" title="Role × environment × service" body="An account can select only environments/services granted by its role." />
          <Rule number="3" title="Merchant list" body="Merchant profiles are filtered by owner account + service + environment; only Active profiles appear." />
        </CardContent>
      </Card>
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
    <Card className="gap-0 py-0">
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

function Rule({ number, title, body }: { number: string; title: string; body: string }) {
  return (
    <div className="rounded-lg border bg-white p-3">
      <div className="flex items-center gap-2">
        <span className="flex h-5 w-5 items-center justify-center rounded-full bg-teal-50 text-[10px] font-bold text-teal-700">
          {number}
        </span>
        <span className="text-sm font-semibold text-slate-800">{title}</span>
      </div>
      <p className="mt-2 text-xs leading-relaxed text-muted-foreground">{body}</p>
    </div>
  );
}
