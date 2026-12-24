import * as React from "react";
import { getRouteApi, Link } from "@tanstack/react-router";
import { Braces, FileText, GitBranch, Globe, History, LockKeyhole, Plus, Search, Users } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Sheet, SheetContent, SheetDescription, SheetFooter, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Textarea } from "@/components/ui/textarea";
import { environmentRecords, getProduct, testCases, type TestCase } from "@/services/demo/mock-db";
import { workflows } from "@/services/demo/workflows";
import { cn } from "@/lib/utils";
import { TablePagination } from "@/components/data-table/table-pagination";
import { useTablePagination } from "@/hooks/use-table-pagination";

type VisibilityFilter = "all" | "Shared QA" | "Merchant";

const route = getRouteApi("/_authenticated/cases");

export function TestCasesPage() {
  const { product: productFromUrl, case: caseFromUrl } = route.useSearch();
  const [search, setSearch] = React.useState("");
  const [productFilter, setProductFilter] = React.useState(
    productFromUrl === "ecom-v1" || productFromUrl === "ecom-v2" ? productFromUrl : "all",
  );
  const [visibilityFilter, setVisibilityFilter] = React.useState<VisibilityFilter>("all");
  const [environmentFilter, setEnvironmentFilter] = React.useState("all");
  const initialCase = React.useMemo(
    () => (caseFromUrl ? testCases.find((item) => item.id === caseFromUrl) ?? null : null),
    [caseFromUrl],
  );
  const [sheetOpen, setSheetOpen] = React.useState(() => Boolean(initialCase));
  const [activeCase, setActiveCase] = React.useState<TestCase | null>(() => initialCase);
  const [creating, setCreating] = React.useState(false);
  const workflowNames = React.useMemo(
    () => Object.fromEntries(workflows.map((workflow) => [workflow.id, workflow.name])),
    [],
  );

  const filtered = React.useMemo(() => {
    const query = search.trim().toLowerCase();
    return testCases.filter((item) => {
      const matchesQuery =
        !query ||
        [item.id, item.name, item.description, ...item.tags].some((value) => value.toLowerCase().includes(query));
      const matchesProduct = productFilter === "all" || item.productId === productFilter;
      const matchesVisibility = visibilityFilter === "all" || item.visibility === visibilityFilter;
      const matchesEnvironment = environmentFilter === "all" || item.environment === environmentFilter;
      return matchesQuery && matchesProduct && matchesVisibility && matchesEnvironment;
    });
  }, [environmentFilter, productFilter, search, visibilityFilter]);
  const casePagination = useTablePagination(filtered, {
    initialPageSize: 10,
    resetKey: `${search}|${productFilter}|${visibilityFilter}|${environmentFilter}`,
  });

  const openCase = (item: TestCase) => {
    setActiveCase(item);
    setCreating(false);
    setSheetOpen(true);
  };

  const openNew = () => {
    setActiveCase(null);
    setCreating(true);
    setSheetOpen(true);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div>
          <div className="mb-2 text-xs font-semibold uppercase tracking-[0.16em] text-teal-700">Test case management</div>
          <h1 className="text-3xl font-bold tracking-tight text-slate-950">Test case library</h1>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted-foreground">
            A case stores the flow, business inputs and machine-checkable assertions. The adapter stores the browser
            selectors or API contract.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" asChild>
            <Link to="/runs">
              <History className="h-4 w-4" />
              View results
            </Link>
          </Button>
          <Button onClick={openNew}>
            <Plus className="h-4 w-4" />
            New case
          </Button>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard
          icon={FileText}
          label="Cases"
          value={String(testCases.length)}
          detail="Visible in this demo workspace"
          tone="bg-sky-50 text-sky-700"
        />
        <StatCard
          icon={Users}
          label="Shared QA"
          value="4"
          detail="Reusable across the QA team"
          tone="bg-teal-50 text-teal-700"
        />
        <StatCard
          icon={LockKeyhole}
          label="Merchant-specific"
          value="1"
          detail="Only the owning merchant can access"
          tone="bg-violet-50 text-violet-700"
        />
      </div>

      <Card>
        <CardHeader className="pb-4">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <CardTitle className="text-base">Case library</CardTitle>
              <CardDescription>Search by name, tag or owner; filter by product, environment and visibility.</CardDescription>
            </div>
            <Badge variant="secondary">{filtered.length} of {testCases.length} cases</Badge>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex flex-col gap-2 md:flex-row md:flex-wrap">
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                aria-label="Search test cases"
                placeholder="Search name, ID, tag or owner..."
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                className="pl-9"
              />
            </div>
            <Select value={productFilter} onValueChange={setProductFilter}>
              <SelectTrigger className="w-full md:w-[180px]" aria-label="Filter by product">
                <SelectValue placeholder="Product" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All products</SelectItem>
                <SelectItem value="ecom-v1">Ecom V1 · Web</SelectItem>
                <SelectItem value="ecom-v2">Ecom V2 · REST</SelectItem>
              </SelectContent>
            </Select>
            <Select value={visibilityFilter} onValueChange={(value) => setVisibilityFilter(value as VisibilityFilter)}>
              <SelectTrigger className="w-full md:w-[170px]" aria-label="Filter by visibility">
                <SelectValue placeholder="Visibility" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All visibility</SelectItem>
                <SelectItem value="Shared QA">Shared QA</SelectItem>
                <SelectItem value="Merchant">Merchant</SelectItem>
              </SelectContent>
            </Select>
            <Select value={environmentFilter} onValueChange={setEnvironmentFilter}>
              <SelectTrigger className="w-full md:w-[150px]" aria-label="Filter by environment">
                <SelectValue placeholder="Environment" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All environments</SelectItem>
                {environmentRecords
                  .filter((environment) => environment.status === "Active")
                  .map((environment) => (
                    <SelectItem key={environment.code} value={environment.code}>
                      {environment.code}
                    </SelectItem>
                  ))}
              </SelectContent>
            </Select>
          </div>

          <div className="rounded-lg border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Case</TableHead>
                  <TableHead>Product / adapter</TableHead>
                  <TableHead>Flow</TableHead>
                  <TableHead>Workflow</TableHead>
                  <TableHead>Environment</TableHead>
                  <TableHead>Visibility</TableHead>
                  <TableHead>Expected</TableHead>
                  <TableHead>Updated</TableHead>
                  <TableHead className="text-right">Action</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filtered.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={9} className="py-12 text-center text-sm text-muted-foreground">
                      No cases match the current filters.
                    </TableCell>
                  </TableRow>
                ) : (
                  casePagination.pageItems.map((item) => {
                    const product = getProduct(item.productId);
                    const isWeb = item.productId === "ecom-v1";
                    return (
                      <TableRow key={item.id} className="cursor-pointer" onClick={() => openCase(item)}>
                        <TableCell>
                          <div className="font-medium text-slate-900">{item.name}</div>
                          <div className="mt-0.5 flex items-center gap-2 text-[11px] text-muted-foreground">
                            <span className="font-mono">{item.id}</span>
                            <span>·</span>
                            <span>{item.owner}</span>
                          </div>
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center gap-2">
                            <Badge variant={isWeb ? "info" : "secondary"}>
                              {isWeb ? <Globe className="mr-1 h-3 w-3" /> : <Braces className="mr-1 h-3 w-3" />}
                              {product?.name}
                            </Badge>
                          </div>
                          <div className="mt-1 text-[11px] text-muted-foreground">
                            {isWeb ? "Playwright · browser" : "httpx · REST"}
                          </div>
                        </TableCell>
                        <TableCell className="font-mono text-xs text-slate-600">{item.flow}</TableCell>
                        <TableCell>
                          {item.workflowId ? (
                            <Badge variant="outline" className="gap-1">
                              <GitBranch className="h-3 w-3 text-teal-600" />
                              {workflowNames[item.workflowId] ?? item.workflowId}
                            </Badge>
                          ) : (
                            <span className="text-xs text-muted-foreground">—</span>
                          )}
                        </TableCell>
                        <TableCell className="text-xs text-slate-600">{item.environment}</TableCell>
                        <TableCell>
                          <Badge variant={item.visibility === "Shared QA" ? "outline" : "purple"}>
                            {item.visibility === "Shared QA" ? (
                              <Users className="mr-1 h-3 w-3" />
                            ) : (
                              <LockKeyhole className="mr-1 h-3 w-3" />
                            )}
                            {item.visibility}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          <ExpectedBadge value={item.expected} />
                        </TableCell>
                        <TableCell className="text-xs text-muted-foreground">{item.updated}</TableCell>
                        <TableCell className="text-right">
                          <div className="flex justify-end gap-1">
                            <Button variant="ghost" size="sm" asChild>
                              <Link
                                to="/runs"
                                search={{ case: item.id }}
                                onClick={(event) => event.stopPropagation()}
                              >
                                Results
                              </Link>
                            </Button>
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={(event) => {
                                event.stopPropagation();
                                openCase(item);
                              }}
                            >
                              Open
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    );
                  })
                )}
              </TableBody>
            </Table>
          </div>
          <TablePagination
            page={casePagination.page}
            pageSize={casePagination.pageSize}
            totalItems={casePagination.totalItems}
            totalPages={casePagination.totalPages}
            onPageChange={casePagination.setPage}
            onPageSizeChange={casePagination.setPageSize}
            itemLabel="cases"
          />
          <p className="text-xs text-muted-foreground">
            Rows are filtered by visibility and merchant scope in the real tool. Case IDs are checked server-side,
            not only hidden in the table.
          </p>
        </CardContent>
      </Card>

      <CaseEditorSheet
        key={`${sheetOpen ? "open" : "closed"}-${creating ? "new" : activeCase?.id ?? "none"}`}
        open={sheetOpen}
        onOpenChange={setSheetOpen}
        caseData={activeCase}
        creating={creating}
      />
    </div>
  );
}

function StatCard({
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
        <div className={cn("flex h-10 w-10 shrink-0 items-center justify-center rounded-lg", tone)}>
          <Icon className="h-4 w-4" />
        </div>
        <div>
          <div className="text-xs font-medium uppercase tracking-wide text-muted-foreground">{label}</div>
          <div className="mt-1 text-2xl font-bold tracking-tight text-slate-950">{value}</div>
          <div className="mt-0.5 text-[11px] leading-relaxed text-muted-foreground">{detail}</div>
        </div>
      </CardContent>
    </Card>
  );
}

function ExpectedBadge({ value }: { value: string }) {
  const variant = value === "SUCCESS" ? "success" : value === "PENDING" ? "warning" : "destructive";
  return <Badge variant={variant}>{value}</Badge>;
}

function CaseEditorSheet({
  open,
  onOpenChange,
  caseData,
  creating,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  caseData: TestCase | null;
  creating: boolean;
}) {
  const [name, setName] = React.useState(caseData?.name ?? "");
  const [description, setDescription] = React.useState(caseData?.description ?? "");
  const [productId, setProductId] = React.useState(caseData?.productId ?? "ecom-v1");
  const [flow, setFlow] = React.useState(caseData?.flow ?? "checkout.create");
  const [environment, setEnvironment] = React.useState(caseData?.environment ?? "SANDBOX");
  const [visibility, setVisibility] = React.useState<TestCase["visibility"]>(
    caseData?.visibility ?? "Shared QA",
  );
  const [tags, setTags] = React.useState(caseData?.tags.join(", ") ?? "checkout, smoke");
  const [steps, setSteps] = React.useState(
    caseData?.steps.join("\n") ?? "Open checkout\nFill business inputs\nSubmit\nCapture result",
  );
  const [assertions, setAssertions] = React.useState(
    caseData?.assertions.join("\n") ?? "status == SUCCESS\nreference exists",
  );
  const [workflowId, setWorkflowId] = React.useState(
    caseData?.workflowId ?? workflows.find((workflow) => workflow.productId === productId)?.id ?? "none",
  );

  const product = getProduct(productId);
  const isWeb = product?.adapter === "web";

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="right" className="scrollbar-thin overflow-y-auto px-6 pb-6 pt-4 sm:max-w-2xl">
        <SheetHeader className="p-0 pr-8">
          <div className="mb-2 flex items-center gap-2">
            <Badge variant={creating ? "success" : "secondary"}>{creating ? "New case" : "Case detail"}</Badge>
            <Badge variant={isWeb ? "info" : "secondary"}>{isWeb ? "Playwright" : "httpx"}</Badge>
          </div>
          <SheetTitle>{creating ? "Create test case" : caseData?.id}</SheetTitle>
          <SheetDescription>
            {creating
              ? "Flow/action and assertions are required for automation. Raw secrets are never stored."
              : "Review and edit the executable definition. Changes are local to this demo."}
          </SheetDescription>
        </SheetHeader>

        <div className="mt-6 space-y-5">
          <div className="space-y-1.5">
            <Label htmlFor="case-name">Name</Label>
            <Input
              id="case-name"
              value={name}
              onChange={(event) => setName(event.target.value)}
              placeholder="e.g. Ecom V1 checkout — web success"
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label>Product</Label>
              <Select
                value={productId}
                onValueChange={(value) => {
                  setProductId(value);
                  setFlow("checkout.create");
                  setWorkflowId(workflows.find((workflow) => workflow.productId === value)?.id ?? "none");
                }}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="ecom-v1">Ecom V1 · Web</SelectItem>
                  <SelectItem value="ecom-v2">Ecom V2 · REST</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label>Flow / action</Label>
              <Select value={flow} onValueChange={setFlow}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="checkout.create">checkout.create</SelectItem>
                  <SelectItem value="checkout.verify">checkout.verify</SelectItem>
                  <SelectItem value="refund.create">refund.create</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label>Environment</Label>
              <Select value={environment} onValueChange={setEnvironment}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {environmentRecords
                    .filter((item) => item.status === "Active")
                    .map((item) => (
                      <SelectItem key={item.code} value={item.code}>
                        {item.code}
                      </SelectItem>
                    ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label>Visibility</Label>
              <Select
                value={visibility}
                onValueChange={(value) => setVisibility(value as TestCase["visibility"])}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Shared QA">Shared QA</SelectItem>
                  <SelectItem value="Merchant">Merchant-specific</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="space-y-1.5">
            <Label>Workflow</Label>
            <Select value={workflowId} onValueChange={setWorkflowId}>
              <SelectTrigger>
                <SelectValue placeholder="Attach a workflow" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="none">No workflow</SelectItem>
                {workflows
                  .filter((workflow) => workflow.productId === productId)
                  .map((workflow) => (
                  <SelectItem key={workflow.id} value={workflow.id}>
                    {workflow.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <p className="text-[11px] text-muted-foreground">
              A workflow captures the step-by-step state of this case and can be replayed in the workflow designer.
            </p>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="case-description">Description</Label>
            <Textarea
              id="case-description"
              value={description}
              onChange={(event) => setDescription(event.target.value)}
              placeholder="What does this case verify?"
              className="min-h-[70px]"
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="case-tags">Tags</Label>
            <Input id="case-tags" value={tags} onChange={(event) => setTags(event.target.value)} />
            <p className="text-[11px] text-muted-foreground">Comma-separated. Used for search and regression grouping.</p>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="case-steps">Steps</Label>
              <Textarea
                id="case-steps"
                value={steps}
                onChange={(event) => setSteps(event.target.value)}
                className="min-h-[120px] font-mono text-xs"
              />
              <p className="text-[11px] text-muted-foreground">
                {isWeb ? "Mapped to Playwright page-object actions." : "Mapped to API adapter actions."}
              </p>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="case-assertions">Assertions</Label>
              <Textarea
                id="case-assertions"
                value={assertions}
                onChange={(event) => setAssertions(event.target.value)}
                className="min-h-[120px] font-mono text-xs"
              />
              <p className="text-[11px] text-muted-foreground">
                One per line. A sentence alone is documentation, not an executable assertion.
              </p>
            </div>
          </div>

          {!creating && caseData?.history && (
            <div className="rounded-lg border bg-white p-3">
              <div className="flex items-center justify-between">
                <div className="text-sm font-semibold text-slate-800">Version history</div>
                <Badge variant="muted">v{caseData.version}</Badge>
              </div>
              <div className="mt-3 space-y-2">
                {caseData.history.map((item) => (
                  <div key={item.version} className="flex items-start justify-between gap-3 text-xs">
                    <div>
                      <span className="font-mono font-medium text-slate-700">v{item.version}</span>
                      <span className="ml-2 text-muted-foreground">{item.note}</span>
                    </div>
                    <div className="shrink-0 text-right text-[11px] text-muted-foreground">
                      {item.editor} · {item.date}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="rounded-lg border border-dashed bg-slate-50 p-3 text-xs leading-relaxed text-muted-foreground">
            <span className="font-medium text-slate-700">Adapter owns the mechanics.</span>{" "}
            {isWeb
              ? "The V1 web adapter owns the hosted URL, selectors, CSRF token and result-page capture."
              : "The V2 REST adapter owns the endpoint path, auth header, JSON mapping and status normalization."}{" "}
            The case never contains a URL, API password or full card data.
          </div>
        </div>

        <SheetFooter className="mt-6 p-0">
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button onClick={() => onOpenChange(false)}>
            <Plus className="h-4 w-4" />
            {creating ? "Save case" : "Save changes"}
          </Button>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  );
}
