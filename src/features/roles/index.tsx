import { Check, Minus, Plus, UserCog } from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { accessUsers, accountScopes, getProduct } from "@/services/demo/mock-db";
import { TablePagination } from "@/components/data-table/table-pagination";
import { useTablePagination } from "@/hooks/use-table-pagination";

const featureMatrix = [
  { feature: "Run simulation", roles: { QA: true, Merchant: true, Administrator: false, "Product Approver": false } },
  { feature: "Create / edit cases", roles: { QA: true, Merchant: true, Administrator: false, "Product Approver": false } },
  { feature: "Suites", roles: { QA: true, Merchant: false, Administrator: false, "Product Approver": false } },
  { feature: "Manage own merchants", roles: { QA: true, Merchant: true, Administrator: false, "Product Approver": false } },
  { feature: "Manage environments", roles: { QA: false, Merchant: false, Administrator: true, "Product Approver": false } },
  { feature: "Manage system_config", roles: { QA: false, Merchant: false, Administrator: true, "Product Approver": false } },
  { feature: "Manage roles / access", roles: { QA: false, Merchant: false, Administrator: true, "Product Approver": false } },
  { feature: "Approve access requests", roles: { QA: false, Merchant: false, Administrator: true, "Product Approver": true } },
  { feature: "View audit log", roles: { QA: false, Merchant: false, Administrator: true, "Product Approver": false } },
];

const roles = ["QA", "Merchant", "Administrator", "Product Approver"];

export function RolesPage() {
  const accountPagination = useTablePagination(accountScopes, {
    initialPageSize: 5,
  });
  const matrixPagination = useTablePagination(featureMatrix, {
    initialPageSize: 5,
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div>
          <div className="mb-2 text-xs font-semibold uppercase tracking-[0.16em] text-teal-700">Administration</div>
          <h1 className="text-3xl font-bold tracking-tight text-slate-950">Roles &amp; permissions</h1>
          <p className="mt-2 max-w-3xl text-sm leading-relaxed text-muted-foreground">
            Assign roles per account and scope each role to environments, services and features. These assignments drive
            the options visible in New run and Merchant profiles.
          </p>
        </div>
        <Button>
          <Plus className="h-4 w-4" />
          Invite account
        </Button>
      </div>

      <Alert variant="info">
        <UserCog className="h-4 w-4" />
        <AlertTitle>Role × environment × service</AlertTitle>
        <AlertDescription>
          An account sees only environments and services granted to its role. Merchant profiles are further filtered by
          the owner account and selected environment.
        </AlertDescription>
      </Alert>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Account assignments</CardTitle>
          <CardDescription>Each row is one account with environment, service and feature scope.</CardDescription>
        </CardHeader>
        <CardContent className="px-0 pb-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="pl-6">Account</TableHead>
                <TableHead>Role</TableHead>
                <TableHead>Environments</TableHead>
                <TableHead>Services</TableHead>
                <TableHead>Features</TableHead>
                <TableHead className="pr-6 text-right">Action</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {accountPagination.pageItems.map((scope) => {
                const access = accessUsers.find((item) => item.email === scope.email);
                return (
                  <TableRow key={scope.email}>
                    <TableCell className="pl-6">
                      <div className="font-medium text-slate-900">{scope.name}</div>
                      <div className="text-[11px] text-muted-foreground">{scope.email}</div>
                    </TableCell>
                    <TableCell>
                      <Badge variant="secondary">{scope.role}</Badge>
                    </TableCell>
                    <TableCell className="text-xs text-slate-600">{scope.environments.join(", ")}</TableCell>
                    <TableCell className="text-xs text-slate-600">
                      {scope.services.map((service) => getProduct(service)?.name ?? service).join(", ")}
                    </TableCell>
                    <TableCell>
                      <div className="flex max-w-[360px] flex-wrap gap-1">
                        {scope.features.slice(0, 4).map((feature) => (
                          <Badge key={feature} variant="outline" className="text-[10px]">
                            {feature}
                          </Badge>
                        ))}
                        {scope.features.length > 4 && (
                          <Badge variant="muted" className="text-[10px]">
                            +{scope.features.length - 4}
                          </Badge>
                        )}
                      </div>
                    </TableCell>
                    <TableCell className="pr-6 text-right">
                      <Button variant="ghost" size="sm">
                        Edit
                      </Button>
                      {access?.status === "Pending" && (
                        <Badge variant="warning" className="ml-1">
                          Pending
                        </Badge>
                      )}
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
          <TablePagination
            className="mx-6 mb-5"
            page={accountPagination.page}
            pageSize={accountPagination.pageSize}
            totalItems={accountPagination.totalItems}
            totalPages={accountPagination.totalPages}
            onPageChange={accountPagination.setPage}
            onPageSizeChange={accountPagination.setPageSize}
            itemLabel="accounts"
          />
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Role feature matrix</CardTitle>
          <CardDescription>Default capability set for each role.</CardDescription>
        </CardHeader>
        <CardContent className="px-0 pb-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="pl-6">Feature</TableHead>
                {roles.map((role) => (
                  <TableHead key={role} className="text-center">
                    {role}
                  </TableHead>
                ))}
              </TableRow>
            </TableHeader>
            <TableBody>
              {matrixPagination.pageItems.map((row) => (
                <TableRow key={row.feature}>
                  <TableCell className="pl-6 text-sm text-slate-700">{row.feature}</TableCell>
                  {roles.map((role) => {
                    const allowed = row.roles[role as keyof typeof row.roles];
                    return (
                      <TableCell key={role} className="text-center">
                        {allowed ? (
                          <Check className="mx-auto h-4 w-4 text-emerald-600" />
                        ) : (
                          <Minus className="mx-auto h-4 w-4 text-slate-300" />
                        )}
                      </TableCell>
                    );
                  })}
                </TableRow>
              ))}
            </TableBody>
          </Table>
          <TablePagination
            className="mx-6 mb-5"
            page={matrixPagination.page}
            pageSize={matrixPagination.pageSize}
            totalItems={matrixPagination.totalItems}
            totalPages={matrixPagination.totalPages}
            onPageChange={matrixPagination.setPage}
            onPageSizeChange={matrixPagination.setPageSize}
            itemLabel="features"
          />
        </CardContent>
      </Card>

      <div className="rounded-lg border border-dashed bg-white px-4 py-3 text-xs leading-relaxed text-muted-foreground">
        Access changes are audited. Role and scope are enforced server-side on every query, export and adapter call.
      </div>
    </div>
  );
}
