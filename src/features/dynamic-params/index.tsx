import * as React from "react";
import { CheckCircle2, Copy, Database, Eye, Pencil, Plus, Search, Settings2, SlidersHorizontal, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { ConfirmDialog } from "@/components/confirm-dialog";
import { TablePagination } from "@/components/data-table/table-pagination";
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
import { useDynamicParameters } from "@/features/dynamic-params/hooks/use-dynamic-parameters";
import { useTablePagination } from "@/hooks/use-table-pagination";
import type { FlocashCategory } from "@/services/demo/mock-db";

type DialogMode = "create" | "edit" | "clone" | "view";

export function DynamicParametersPage() {
  const { rows, save, isSaving, remove, isDeleting } = useDynamicParameters();
  const [search, setSearch] = React.useState("");
  const [tableFilter, setTableFilter] = React.useState("all");
  const [statusFilter, setStatusFilter] = React.useState<"all" | "Active" | "Inactive">("all");
  const [dialogOpen, setDialogOpen] = React.useState(false);
  const [dialogMode, setDialogMode] = React.useState<DialogMode>("create");
  const [editingId, setEditingId] = React.useState<number | null>(null);
  const [deleteTarget, setDeleteTarget] = React.useState<FlocashCategory | null>(null);
  const [tableName, setTableName] = React.useState("currency");
  const [fieldName, setFieldName] = React.useState("currency_code");
  const [key, setKey] = React.useState("");
  const [value, setValue] = React.useState("");
  const [order, setOrder] = React.useState("1");
  const [active, setActive] = React.useState<"Active" | "Inactive">("Active");

  const tableNames = Array.from(new Set(rows.map((item) => item.tableName))).sort();
  const activeCount = rows.filter((item) => item.active).length;

  const filtered = rows
    .filter((item) => {
      const query = search.trim().toLowerCase();
      const matchesQuery =
        !query ||
        [item.key, item.value, item.tableName, item.fieldName, item.createdBy, item.modifyBy].some((text) =>
          text.toLowerCase().includes(query),
        );
      const matchesTable = tableFilter === "all" || item.tableName === tableFilter;
      const matchesStatus =
        statusFilter === "all" || (statusFilter === "Active" ? item.active : !item.active);
      return matchesQuery && matchesTable && matchesStatus;
    })
    .sort((a, b) => a.tableName.localeCompare(b.tableName) || a.fieldName.localeCompare(b.fieldName) || a.order - b.order);
  const pagination = useTablePagination(filtered, { initialPageSize: 10 });
  const isViewMode = dialogMode === "view";

  const changeSearch = (value: string) => {
    setSearch(value);
    pagination.resetPage();
  };
  const changeTableFilter = (value: string) => {
    setTableFilter(value);
    pagination.resetPage();
  };
  const changeStatusFilter = (value: typeof statusFilter) => {
    setStatusFilter(value);
    pagination.resetPage();
  };

  const fillForm = (item: FlocashCategory) => {
    setTableName(item.tableName);
    setFieldName(item.fieldName);
    setKey(item.key);
    setValue(item.value);
    setOrder(String(item.order));
    setActive(item.active ? "Active" : "Inactive");
  };

  const opens = (item: FlocashCategory) => {
    setEditingId(item.id);
    fillForm(item);
    setDialogMode("edit");
    setDialogOpen(true);
  };

  const openView = (item: FlocashCategory) => {
    setEditingId(item.id);
    fillForm(item);
    setDialogMode("view");
    setDialogOpen(true);
  };

  const openClone = (item: FlocashCategory) => {
    const siblingKeys = new Set(
      rows
        .filter((row) => row.tableName === item.tableName && row.fieldName === item.fieldName)
        .map((row) => row.key),
    );
    const baseKey = `${item.key}_COPY`;
    let cloneKey = baseKey;
    let suffix = 2;
    while (siblingKeys.has(cloneKey)) {
      cloneKey = `${baseKey}_${suffix}`;
      suffix += 1;
    }
    setEditingId(null);
    fillForm(item);
    setKey(cloneKey);
    setOrder(String(Math.max(0, ...rows.map((row) => row.order)) + 1));
    setDialogMode("clone");
    setDialogOpen(true);
  };

  const openNew = () => {
    const selectedTable = tableFilter === "all" ? "currency" : tableFilter;
    const template = rows.find((item) => item.tableName === selectedTable);
    setEditingId(null);
    setDialogMode("create");
    setTableName(selectedTable);
    setFieldName(template?.fieldName ?? "currency_code");
    setKey("");
    setValue("");
    setOrder(String(Math.max(0, ...rows.map((item) => item.order)) + 1));
    setActive("Active");
    setDialogOpen(true);
  };

  const submit = async () => {
    if (dialogMode === "view") return;
    if (!tableName.trim() || !fieldName.trim() || !key.trim() || !value.trim()) return;
    await save({
      id: editingId ?? undefined,
      tableName: tableName.trim(),
      fieldName: fieldName.trim(),
      key: key.trim(),
      value: value.trim(),
      order: Number(order) || 0,
      active: active === "Active",
    });
    setDialogOpen(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <div className="mb-2 text-xs font-semibold uppercase tracking-[0.16em] text-teal-700">Administration</div>
          <h1 className="text-3xl font-bold tracking-tight text-slate-950">Dynamic parameters</h1>
          <p className="mt-2 max-w-4xl text-sm leading-relaxed text-muted-foreground">
            Manage dropdown and dictionary values in <span className="font-mono">flocash_category</span>. Use{" "}
            <span className="font-mono">table_name</span> and <span className="font-mono">field_name</span> to identify
            the consuming select; <span className="font-mono">order</span> controls its display order.
          </p>
        </div>
        <Button onClick={openNew}>
          <Plus className="h-4 w-4" />
          New parameter
        </Button>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Stat icon={Database} label="Total rows" value={String(rows.length)} detail="across all dynamic fields" tone="bg-sky-50 text-sky-700" />
        <Stat icon={SlidersHorizontal} label="Tables" value={String(tableNames.length)} detail={tableNames.join(", ")} tone="bg-violet-50 text-violet-700" />
        <Stat icon={CheckCircle2} label="Active values" value={String(activeCount)} detail="available to selects" tone="bg-emerald-50 text-emerald-700" />
        <Stat icon={Settings2} label="Inactive values" value={String(rows.length - activeCount)} detail="hidden from selects" tone="bg-slate-100 text-slate-600" />
      </div>

      <Alert variant="info">
        <SlidersHorizontal className="h-4 w-4" />
        <AlertTitle>One dictionary table drives multiple screens</AlertTitle>
        <AlertDescription>
          <span className="font-mono">currency / currency_code</span> drives the currency select in New run;{" "}
          <span className="font-mono">payment_option / payment_option</span> drives the V2 option select;{" "}
          <span className="font-mono">service / service_code</span> drives the service filter in Test results.{" "}
          <span className="font-mono">country / country_code</span> is available for other selects.
        </AlertDescription>
      </Alert>

      <Card>
        <CardHeader>
          <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <CardTitle className="flex items-center gap-2 text-base">
                <Database className="h-4 w-4 text-teal-700" />
                flocash_category
              </CardTitle>
              <CardDescription>
                Logical columns: <span className="font-mono">table_name, field_name, key, value, order, createdate, createby, lastmodify, modifyby, active</span>.
              </CardDescription>
            </div>
            <div className="flex flex-col gap-2 sm:flex-row sm:flex-wrap">
              <div className="relative min-w-[190px] flex-1">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  aria-label="Search dynamic parameters"
                  placeholder="Search key or value..."
                  value={search}
                  onChange={(event) => changeSearch(event.target.value)}
                  className="pl-9"
                />
              </div>
              <Select value={tableFilter} onValueChange={changeTableFilter}>
                <SelectTrigger className="w-full sm:w-[160px]" aria-label="Filter by table name">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All tables</SelectItem>
                  {tableNames.map((item) => (
                    <SelectItem key={item} value={item}>
                      {item}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <Select value={statusFilter} onValueChange={(next) => changeStatusFilter(next as typeof statusFilter)}>
                <SelectTrigger className="w-full sm:w-[140px]" aria-label="Filter by status">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All status</SelectItem>
                  <SelectItem value="Active">Active</SelectItem>
                  <SelectItem value="Inactive">Inactive</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="flex items-center justify-between text-xs text-muted-foreground">
            <span>{filtered.length} of {rows.length} rows</span>
            <Badge variant="outline">demo · in-memory store</Badge>
          </div>
          <div className="overflow-x-auto rounded-lg border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Table name</TableHead>
                  <TableHead>Field name</TableHead>
                  <TableHead>Key</TableHead>
                  <TableHead>Value</TableHead>
                  <TableHead className="text-right">Order</TableHead>
                  <TableHead>Created</TableHead>
                  <TableHead>Last modified</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Action</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filtered.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={9} className="py-12 text-center text-sm text-muted-foreground">
                      No dynamic parameters match these filters.
                    </TableCell>
                  </TableRow>
                ) : (
                  pagination.pageItems.map((item) => (
                    <TableRow key={item.id}>
                      <TableCell className="font-mono text-xs text-slate-700">{item.tableName}</TableCell>
                      <TableCell className="font-mono text-xs text-slate-600">{item.fieldName}</TableCell>
                      <TableCell className="font-mono text-xs font-medium text-slate-900">{item.key}</TableCell>
                      <TableCell className="text-xs text-slate-700">{item.value}</TableCell>
                      <TableCell className="text-right font-mono text-xs text-slate-600">{item.order}</TableCell>
                      <TableCell>
                        <div className="text-xs text-slate-600">{item.createdDate}</div>
                        <div className="text-[10px] text-muted-foreground">{item.createdBy}</div>
                      </TableCell>
                      <TableCell>
                        <div className="text-xs text-slate-600">{item.lastModify}</div>
                        <div className="text-[10px] text-muted-foreground">{item.modifyBy}</div>
                      </TableCell>
                      <TableCell>
                        <Badge variant={item.active ? "success" : "muted"}>{item.active ? "Active" : "Inactive"}</Badge>
                      </TableCell>
                      <TableCell className="whitespace-nowrap text-right">
                        <div className="flex items-center justify-end gap-0.5">
                          <Button
                            variant="ghost"
                            size="icon"
                            className="size-8"
                            aria-label={`View ${item.tableName}.${item.fieldName} ${item.key}`}
                            title="View"
                            onClick={() => openView(item)}
                          >
                            <Eye className="h-4 w-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="size-8"
                            aria-label={`Edit ${item.tableName}.${item.fieldName} ${item.key}`}
                            title="Edit"
                            onClick={() => opens(item)}
                          >
                            <Pencil className="h-4 w-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="size-8"
                            aria-label={`Clone ${item.tableName}.${item.fieldName} ${item.key}`}
                            title="Clone"
                            onClick={() => openClone(item)}
                          >
                            <Copy className="h-4 w-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="size-8 text-destructive hover:text-destructive"
                            aria-label={`Delete ${item.tableName}.${item.fieldName} ${item.key}`}
                            title="Delete"
                            onClick={() => setDeleteTarget(item)}
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>
          <TablePagination
            page={pagination.page}
            pageSize={pagination.pageSize}
            totalItems={pagination.totalItems}
            totalPages={pagination.totalPages}
            onPageChange={pagination.setPage}
            onPageSizeChange={pagination.setPageSize}
            itemLabel="parameters"
          />
          <p className="text-xs leading-relaxed text-muted-foreground">
            In the demo, changes are kept in memory and immediately affect selects that read the same table/field.
            Refreshing the page resets the demo data.
          </p>
        </CardContent>
      </Card>

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="sm:max-w-xl">
          <DialogHeader>
            <DialogTitle>
              {dialogMode === "view"
                ? "View dynamic parameter"
                : dialogMode === "clone"
                  ? "Clone dynamic parameter"
                  : dialogMode === "edit"
                    ? "Edit dynamic parameter"
                    : "New dynamic parameter"}
            </DialogTitle>
            <DialogDescription>
              {dialogMode === "view"
                ? "Read-only view. Use Edit to change values, Clone to duplicate this row or Delete to remove it."
                : dialogMode === "clone"
                  ? "A new key is suggested so it stays unique. Review the values, then add the cloned parameter."
                  : "Values use table_name + field_name as the selector contract. Inactive values are hidden from UI selects."}
            </DialogDescription>
          </DialogHeader>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="category-table">Table name</Label>
              <Input id="category-table" value={tableName} readOnly={isViewMode} onChange={(event) => setTableName(event.target.value)} placeholder="currency" />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="category-field">Field name</Label>
              <Input id="category-field" value={fieldName} readOnly={isViewMode} onChange={(event) => setFieldName(event.target.value)} placeholder="currency_code" />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="category-key">Key</Label>
              <Input id="category-key" value={key} readOnly={isViewMode} onChange={(event) => setKey(event.target.value)} placeholder="USD" />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="category-value">Value</Label>
              <Input id="category-value" value={value} readOnly={isViewMode} onChange={(event) => setValue(event.target.value)} placeholder="US Dollar" />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="category-order">Order</Label>
              <Input id="category-order" type="number" value={order} readOnly={isViewMode} onChange={(event) => setOrder(event.target.value)} />
            </div>
            <div className="space-y-1.5">
              <Label>Status</Label>
              <Select value={active} disabled={isViewMode} onValueChange={(next) => setActive(next as "Active" | "Inactive")}>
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

          <div className="rounded-lg border border-dashed bg-slate-50 p-3 text-xs leading-relaxed text-muted-foreground">
            <span className="font-medium text-slate-700">Example:</span> table_name ={" "}
            <span className="font-mono">currency</span>, field_name = <span className="font-mono">currency_code</span>, key ={" "}
            <span className="font-mono">USD</span>, value = <span className="font-mono">US Dollar</span>. New run will
            show the key the next time its select reads the category.
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setDialogOpen(false)}>
              {isViewMode ? "Close" : "Cancel"}
            </Button>
            {!isViewMode && (
              <Button onClick={submit} disabled={isSaving}>
                {dialogMode === "clone"
                  ? "Add cloned parameter"
                  : dialogMode === "edit"
                    ? "Save changes"
                    : "Add parameter"}
              </Button>
            )}
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <ConfirmDialog
        open={deleteTarget !== null}
        onOpenChange={(open) => {
          if (!open && !isDeleting) setDeleteTarget(null)
        }}
        title="Delete dynamic parameter?"
        desc={
          deleteTarget ? (
            <span>
              Delete <span className="font-mono">{deleteTarget.tableName}.{deleteTarget.fieldName} = {deleteTarget.key}</span>?
              It will immediately disappear from any select that reads this dictionary row. This demo change cannot be undone.
            </span>
          ) : (
            ""
          )
        }
        confirmText="Delete parameter"
        destructive
        isLoading={isDeleting}
        handleConfirm={() => {
          if (!deleteTarget) return
          void remove(deleteTarget.id)
            .then(() => {
              toast.success(`Deleted ${deleteTarget.key}.`)
              setDeleteTarget(null)
            })
            .catch((error: unknown) => {
              toast.error(error instanceof Error ? error.message : "Unable to delete the parameter.")
            })
        }}
      />
    </div>
  );
}

function Stat({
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
        <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-lg ${tone}`}>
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
