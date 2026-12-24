import * as React from "react";
import { Clock3, KeyRound, Plus, ShieldCheck, Store } from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import {
  getAccountScope,
  getProduct,
  merchantProfiles,
  type MerchantProfile,
} from "@/services/demo/mock-db";
import { useAuth } from "@/features/auth/hooks/use-auth";
import { TablePagination } from "@/components/data-table/table-pagination";
import { useTablePagination } from "@/hooks/use-table-pagination";

export function MerchantsPage() {
  const { user } = useAuth();
  const scope = getAccountScope(user?.email);
  const [rows, setRows] = React.useState<MerchantProfile[]>(() =>
    merchantProfiles.filter((profile) => profile.ownerEmail === user?.email),
  );
  const [dialogOpen, setDialogOpen] = React.useState(false);
  const [name, setName] = React.useState("");
  const [service, setService] = React.useState(scope.services[0] ?? "ecom-v2");
  const [environment, setEnvironment] = React.useState("SANDBOX");
  const [merchantAccount, setMerchantAccount] = React.useState("");
  const [credentialProfile, setCredentialProfile] = React.useState("");
  const [status, setStatus] = React.useState<"Active" | "Inactive">("Active");
  const merchantPagination = useTablePagination(rows, { initialPageSize: 5 });

  const serviceEnvironments = (getProduct(service)?.environments ?? []).filter((item) => scope.environments.includes(item));

  const changeService = (nextService: string) => {
    setService(nextService);
    const nextEnvironments = (getProduct(nextService)?.environments ?? []).filter((item) =>
      scope.environments.includes(item),
    );
    if (!nextEnvironments.includes(environment)) {
      setEnvironment(nextEnvironments[0] ?? "");
    }
  };

  const activeRows = rows.filter((row) => row.status === "Active");
  const services = new Set(rows.map((row) => row.service));
  const environments = new Set(rows.map((row) => row.environment));

  const openAdd = () => {
    setName("");
    setService(scope.services[0] ?? "ecom-v2");
    setEnvironment("SANDBOX");
    setMerchantAccount("");
    setCredentialProfile("");
    setStatus("Active");
    setDialogOpen(true);
  };

  const submit = () => {
    if (!name.trim() || !merchantAccount.trim() || !credentialProfile.trim() || !environment) return;
    const profile: MerchantProfile = {
      id: `mp-${Date.now()}`,
      name: name.trim(),
      service,
      environment,
      merchantAccount: merchantAccount.trim(),
      credentialProfile: credentialProfile.trim(),
      ownerEmail: user?.email ?? "",
      ownerName: user?.name ?? "QA User",
      status,
      createdAt: "Today",
      lastUsed: "—",
    };
    merchantProfiles.push(profile);
    setRows([...merchantProfiles.filter((row) => row.ownerEmail === user?.email)]);
    merchantPagination.setPage(1);
    setDialogOpen(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div>
          <div className="mb-2 text-xs font-semibold uppercase tracking-[0.16em] text-teal-700">Account-owned</div>
          <h1 className="text-3xl font-bold tracking-tight text-slate-950">Merchant profiles</h1>
          <p className="mt-2 max-w-3xl text-sm leading-relaxed text-muted-foreground">
            A profile binds a merchant account, service and environment to the signed-in account. Only the owner
            account can see its profiles; only Active profiles appear in New run.
          </p>
        </div>
        <Button onClick={openAdd} disabled={!scope.features.includes("manage_own_merchants")}>
          <Plus className="h-4 w-4" />
          Add merchant
        </Button>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <Metric icon={Store} label="Active profiles" value={String(activeRows.length)} detail={`${rows.length} total incl. inactive`} tone="bg-teal-50 text-teal-700" />
        <Metric icon={ShieldCheck} label="Services" value={String(services.size)} detail="Allowed by account role" tone="bg-sky-50 text-sky-700" />
        <Metric icon={KeyRound} label="Environments" value={String(environments.size)} detail="Profiles per environment" tone="bg-violet-50 text-violet-700" />
      </div>

      <Alert variant="info">
        <ShieldCheck className="h-4 w-4" />
        <AlertTitle>Ownership + environment filtering</AlertTitle>
        <AlertDescription>
          New run selects from profiles owned by this account, matching the chosen service and environment. Inactive
          profiles stay visible here but are excluded from the run selector.
        </AlertDescription>
      </Alert>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">My merchant profiles</CardTitle>
          <CardDescription>
            Signed in as <span className="font-medium text-slate-700">{user?.name}</span> · only profiles created by this
            account are listed.
          </CardDescription>
        </CardHeader>
        <CardContent className="px-0 pb-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="pl-6">Merchant</TableHead>
                <TableHead>Service</TableHead>
                <TableHead>Environment</TableHead>
                <TableHead>Merchant account</TableHead>
                <TableHead>Credential profile</TableHead>
                <TableHead>Owner</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="pr-6 text-right">Last used</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {rows.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={8} className="py-12 text-center text-sm text-muted-foreground">
                    This account has no merchant profiles yet.
                  </TableCell>
                </TableRow>
              ) : (
                merchantPagination.pageItems.map((profile) => (
                  <TableRow key={profile.id}>
                    <TableCell className="pl-6">
                      <div className="font-medium text-slate-900">{profile.name}</div>
                      <div className="font-mono text-[10px] text-muted-foreground">{profile.id}</div>
                    </TableCell>
                    <TableCell>
                      <Badge variant="outline">{getProduct(profile.service)?.name ?? profile.service}</Badge>
                    </TableCell>
                    <TableCell className="text-xs text-slate-600">{profile.environment}</TableCell>
                    <TableCell className="font-mono text-xs text-slate-700">{profile.merchantAccount}</TableCell>
                    <TableCell className="font-mono text-xs text-slate-600">{profile.credentialProfile}</TableCell>
                    <TableCell className="text-xs text-slate-600">{profile.ownerName}</TableCell>
                    <TableCell>
                      <Badge variant={profile.status === "Active" ? "success" : "muted"}>{profile.status}</Badge>
                    </TableCell>
                    <TableCell className="pr-6 text-right text-xs text-muted-foreground">{profile.lastUsed}</TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
          <TablePagination
            className="mx-6 mb-5"
            page={merchantPagination.page}
            pageSize={merchantPagination.pageSize}
            totalItems={merchantPagination.totalItems}
            totalPages={merchantPagination.totalPages}
            onPageChange={merchantPagination.setPage}
            onPageSizeChange={merchantPagination.setPageSize}
            itemLabel="merchant profiles"
          />
        </CardContent>
      </Card>

      <div className="flex items-start gap-2 rounded-lg border border-dashed bg-white px-4 py-3 text-xs leading-relaxed text-muted-foreground">
        <Clock3 className="mt-0.5 h-4 w-4 shrink-0 text-teal-600" />
        Secrets are never shown here. The credential profile name is a reference; the actual secret is resolved by the
        backend at execution time.
      </div>

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>Add merchant profile</DialogTitle>
            <DialogDescription>
              Choose a service and environment allowed for your account. The profile is owned by this account.
            </DialogDescription>
          </DialogHeader>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5 sm:col-span-2">
              <Label htmlFor="merchant-name">Profile name</Label>
              <Input id="merchant-name" value={name} onChange={(event) => setName(event.target.value)} placeholder="e.g. Demo Merchant 002" />
            </div>
            <div className="space-y-1.5">
              <Label>Service</Label>
              <Select value={service} onValueChange={changeService}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {scope.services.map((item) => (
                    <SelectItem key={item} value={item}>
                      {getProduct(item)?.name ?? item}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label>Environment</Label>
              <Select value={environment} onValueChange={setEnvironment}>
                <SelectTrigger>
                  <SelectValue placeholder="Select environment" />
                </SelectTrigger>
                <SelectContent>
                  {serviceEnvironments.map((item) => (
                    <SelectItem key={item} value={item}>
                      {item}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="merchant-account">Merchant account</Label>
              <Input
                id="merchant-account"
                value={merchantAccount}
                onChange={(event) => setMerchantAccount(event.target.value)}
                placeholder="DEMO-MER-002"
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="credential-profile">Credential profile reference</Label>
              <Input
                id="credential-profile"
                value={credentialProfile}
                onChange={(event) => setCredentialProfile(event.target.value)}
                placeholder="ecom-v2-sandbox-api"
              />
            </div>
            <div className="space-y-1.5">
              <Label>Status</Label>
              <Select value={status} onValueChange={(value) => setStatus(value as "Active" | "Inactive")}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Active">Active</SelectItem>
                  <SelectItem value="Inactive">Inactive</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setDialogOpen(false)}>
              Cancel
            </Button>
            <Button onClick={submit}>
              <Plus className="h-4 w-4" />
              Save merchant
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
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
