import { KeyRound, ScrollText, ShieldCheck, UserCheck } from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { accessRequests, accessUsers, auditEvents, oauthClients } from "@/services/demo/mock-db";
import { TablePagination } from "@/components/data-table/table-pagination";
import { useTablePagination } from "@/hooks/use-table-pagination";

export function AccessPage() {
  const auditPagination = useTablePagination(auditEvents, {
    initialPageSize: 5,
  });

  return (
    <div className="space-y-6">
      <div>
        <div className="mb-2 text-xs font-semibold uppercase tracking-[0.16em] text-teal-700">Identity & governance</div>
        <h1 className="text-3xl font-bold tracking-tight text-slate-950">Access &amp; OAuth2</h1>
        <p className="mt-2 max-w-3xl text-sm leading-relaxed text-muted-foreground">
          The backend is both the OAuth2 authorization server and the business API. There is no SSO provider; local
          accounts, PKCE clients and scoped tokens are managed here.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <Card className="gap-0 py-0">
          <CardContent className="flex items-center gap-3 p-5">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-teal-50 text-teal-700">
              <KeyRound className="h-4 w-4" />
            </div>
            <div>
              <div className="text-xs text-muted-foreground">OAuth2 clients</div>
              <div className="text-2xl font-bold text-slate-950">{oauthClients.length}</div>
              <div className="text-[11px] text-muted-foreground">SPA, CI, admin</div>
            </div>
          </CardContent>
        </Card>
        <Card className="gap-0 py-0">
          <CardContent className="flex items-center gap-3 p-5">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-sky-50 text-sky-700">
              <UserCheck className="h-4 w-4" />
            </div>
            <div>
              <div className="text-xs text-muted-foreground">Users / grants</div>
              <div className="text-2xl font-bold text-slate-950">{accessUsers.length}</div>
              <div className="text-[11px] text-muted-foreground">least-privilege scope</div>
            </div>
          </CardContent>
        </Card>
        <Card className="gap-0 py-0">
          <CardContent className="flex items-center gap-3 p-5">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-violet-50 text-violet-700">
              <ScrollText className="h-4 w-4" />
            </div>
            <div>
              <div className="text-xs text-muted-foreground">Audit events</div>
              <div className="text-2xl font-bold text-slate-950">{auditEvents.length}</div>
              <div className="text-[11px] text-muted-foreground">in this demo view</div>
            </div>
          </CardContent>
        </Card>
      </div>

      <Alert variant="info">
        <ShieldCheck className="h-4 w-4" />
        <AlertTitle>No SSO dependency</AlertTitle>
        <AlertDescription>
          Users sign in on the local Django authorization page. MFA can be added locally without introducing an
          external identity provider. Client credentials are reserved for trusted CI runners.
        </AlertDescription>
      </Alert>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Session policy</CardTitle>
          <CardDescription>
            Direct SPA OAuth2 with Authorization Code + PKCE. No BFF. Access token is kept in memory; refresh token is
            kept in sessionStorage, rotated on use.
          </CardDescription>
        </CardHeader>
        <CardContent className="grid gap-3 sm:grid-cols-3">
          <PolicyValue label="Access token" value="30 minutes" detail="Auto-refresh 2 min before expiry" />
          <PolicyValue label="Refresh token" value="8 hours" detail="Single-use rotation" />
          <PolicyValue label="Idle timeout" value="15 minutes" detail="Redirect to login with returnTo" />
        </CardContent>
      </Card>

      <Tabs defaultValue="users">
        <TabsList>
          <TabsTrigger value="users">Users &amp; scope</TabsTrigger>
          <TabsTrigger value="clients">OAuth2 clients</TabsTrigger>
          <TabsTrigger value="requests">Access requests</TabsTrigger>
          <TabsTrigger value="audit">Audit log</TabsTrigger>
        </TabsList>

        <TabsContent value="users" className="mt-4">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Access grants</CardTitle>
              <CardDescription>Each grant carries merchant, product, environment and expiry.</CardDescription>
            </CardHeader>
            <CardContent className="px-0 pb-0">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="pl-6">User</TableHead>
                    <TableHead>Role</TableHead>
                    <TableHead>Merchants</TableHead>
                    <TableHead>Products</TableHead>
                    <TableHead>Environments</TableHead>
                    <TableHead>Expires</TableHead>
                    <TableHead className="pr-6">Status</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {accessUsers.map((user) => (
                    <TableRow key={user.email}>
                      <TableCell className="pl-6">
                        <div className="font-medium text-slate-900">{user.name}</div>
                        <div className="text-[11px] text-muted-foreground">{user.email}</div>
                      </TableCell>
                      <TableCell>
                        <Badge variant="secondary">{user.role}</Badge>
                      </TableCell>
                      <TableCell className="text-xs text-slate-600">{user.merchants}</TableCell>
                      <TableCell className="text-xs text-slate-600">{user.products}</TableCell>
                      <TableCell className="text-xs text-slate-600">{user.environments}</TableCell>
                      <TableCell className="text-xs text-muted-foreground">{user.expires}</TableCell>
                      <TableCell className="pr-6">
                        <Badge
                          variant={user.status === "Active" ? "success" : user.status === "Pending" ? "warning" : "muted"}
                        >
                          {user.status}
                        </Badge>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="requests" className="mt-4">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Access requests</CardTitle>
              <CardDescription>Optional in-tool approval workflow. Admins approve, set expiry, and revoke.</CardDescription>
            </CardHeader>
            <CardContent className="px-0 pb-0">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="pl-6">Request</TableHead>
                    <TableHead>Requester</TableHead>
                    <TableHead>Role</TableHead>
                    <TableHead>Services</TableHead>
                    <TableHead>Environments</TableHead>
                    <TableHead>Merchants</TableHead>
                    <TableHead>Requested</TableHead>
                    <TableHead className="pr-6">Status</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {accessRequests.map((request) => (
                    <TableRow key={request.id}>
                      <TableCell className="pl-6 font-mono text-xs text-slate-700">{request.id}</TableCell>
                      <TableCell className="text-sm text-slate-700">{request.requester}</TableCell>
                      <TableCell>
                        <Badge variant="secondary">{request.role}</Badge>
                      </TableCell>
                      <TableCell className="text-xs text-slate-600">{request.services.join(", ")}</TableCell>
                      <TableCell className="text-xs text-slate-600">{request.environments.join(", ")}</TableCell>
                      <TableCell className="text-xs text-slate-600">{request.merchants}</TableCell>
                      <TableCell className="text-xs text-muted-foreground">{request.requestedAt}</TableCell>
                      <TableCell className="pr-6">
                        <Badge variant={request.status === "Approved" ? "success" : request.status === "Pending" ? "warning" : "destructive"}>
                          {request.status}
                        </Badge>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="clients" className="mt-4">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">OAuth2 clients</CardTitle>
              <CardDescription>Grants and scopes exposed by the local authorization server.</CardDescription>
            </CardHeader>
            <CardContent className="px-0 pb-0">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="pl-6">Client</TableHead>
                    <TableHead>Type</TableHead>
                    <TableHead>Grant</TableHead>
                    <TableHead>Scopes</TableHead>
                    <TableHead className="pr-6">Status</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {oauthClients.map((client) => (
                    <TableRow key={client.id}>
                      <TableCell className="pl-6">
                        <div className="font-medium text-slate-900">{client.name}</div>
                        <div className="font-mono text-[11px] text-muted-foreground">{client.id}</div>
                      </TableCell>
                      <TableCell className="text-xs text-slate-600">{client.clientType}</TableCell>
                      <TableCell className="text-xs text-slate-600">{client.grant}</TableCell>
                      <TableCell>
                        <div className="flex max-w-[330px] flex-wrap gap-1">
                          {client.scopes.map((scope) => (
                            <Badge key={scope} variant="outline" className="font-mono text-[10px]">
                              {scope}
                            </Badge>
                          ))}
                        </div>
                      </TableCell>
                      <TableCell className="pr-6">
                        <Badge variant={client.status === "Active" ? "success" : "destructive"}>{client.status}</Badge>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="audit" className="mt-4">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Audit events</CardTitle>
              <CardDescription>Append-only records: actor, action, target, outcome and time.</CardDescription>
            </CardHeader>
            <CardContent className="px-0 pb-0">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="pl-6">Time</TableHead>
                    <TableHead>Actor</TableHead>
                    <TableHead>Action</TableHead>
                    <TableHead>Target</TableHead>
                    <TableHead className="pr-6">Outcome</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {auditPagination.pageItems.map((event, index) => (
                    <TableRow key={`${event.time}-${index}`}>
                      <TableCell className="pl-6 font-mono text-xs text-muted-foreground">{event.time}</TableCell>
                      <TableCell className="text-sm text-slate-700">{event.actor}</TableCell>
                      <TableCell>
                        <code className="rounded bg-slate-100 px-1.5 py-0.5 text-[11px] text-slate-700">
                          {event.action}
                        </code>
                      </TableCell>
                      <TableCell className="text-xs text-slate-600">{event.target}</TableCell>
                      <TableCell className="pr-6">
                        <Badge
                          variant={
                            event.outcome === "Success" ? "success" : event.outcome === "Pending" ? "warning" : "destructive"
                          }
                        >
                          {event.outcome}
                        </Badge>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
              <TablePagination
                className="mx-6 mb-5"
                page={auditPagination.page}
                pageSize={auditPagination.pageSize}
                totalItems={auditPagination.totalItems}
                totalPages={auditPagination.totalPages}
                onPageChange={auditPagination.setPage}
                onPageSizeChange={auditPagination.setPageSize}
                itemLabel="audit events"
              />
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      <div className="rounded-lg border border-dashed bg-white px-4 py-3 text-xs leading-relaxed text-muted-foreground">
        Demo view: all actions are read-only mock data. Production access changes require an authenticated OAuth2
        client with the <span className="font-mono">admin</span> scope and are written to the audit log.
      </div>
    </div>
  );
}

function PolicyValue({ label, value, detail }: { label: string; value: string; detail: string }) {
  return (
    <div className="rounded-lg border bg-slate-50 p-4">
      <div className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">{label}</div>
      <div className="mt-1 text-xl font-bold tracking-tight text-slate-900">{value}</div>
      <div className="mt-1 text-[11px] leading-relaxed text-muted-foreground">{detail}</div>
    </div>
  );
}
