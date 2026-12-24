import * as React from "react";
import { getRouteApi, Link } from "@tanstack/react-router";
import {
  ArrowLeft,
  ArrowRight,
  BookmarkPlus,
  Braces,
  Check,
  CheckCircle2,
  Clock3,
  ExternalLink,
  Globe,
  Loader2,
  MonitorPlay,
  Play,
  Server,
} from "lucide-react";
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
import { Progress } from "@/components/ui/progress";
import { Select, SelectContent, SelectGroup, SelectItem, SelectLabel, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ResultBadge } from "@/features/results/components/result-badge";
import {
  createSimulatedRun,
  getAccountScope,
  getCategoryOptions,
  getProduct,
  getVisibleMerchants,
  testCases,
  type Product,
  type Run,
} from "./api/run-builder.api";
import { useAuth } from "@/features/auth/hooks/use-auth";
import { SaveTemplateDialog } from "@/features/suite-templates/components/save-template-dialog";
import { useSuiteTemplates } from "@/features/suite-templates/hooks/use-suite-templates";
import type {
  EcomV2Option,
  SuiteService,
  SuiteTemplate,
  SuiteTemplateDefaults,
} from "@/features/suite-templates/types";
import { cn } from "@/lib/utils";

type FormState = Record<string, string>;

const route = getRouteApi("/_authenticated/runs/new");

function defaultsFor(productId: string, email?: string): FormState {
  const scope = getAccountScope(email);
  const product = getProduct(productId);
  const environment =
    product?.environments.find((item) => scope.environments.includes(item)) ?? product?.environments[0] ?? "SANDBOX";
  const merchant = getVisibleMerchants(email, productId, environment)[0];

  if (productId === "ecom-v2") {
    return {
      environment,
      merchantProfileId: merchant?.id ?? "",
      option: "NONE",
      orderId: "ORD-20261223-001",
      custom: "demo-order",
      currency: "USD",
      productName: "Test Product",
      price: "25.00",
      quantity: "1",
      firstName: "Test",
      lastName: "Payer",
      mobile: "+251700000000",
      email: "qa@flocash.local",
    };
  }
  return {
    environment,
    merchantProfileId: merchant?.id ?? "",
    orderId: "V1_20261223_001",
    custom: "V1_CUSTOM_001",
    currency: "USD",
    productName: "Test Product",
    price: "1.23",
    quantity: "1",
  };
}

function formForTemplate(template: SuiteTemplate, email?: string): FormState {
  const base = defaultsFor(template.service, email);
  const scope = getAccountScope(email);
  const product = getProduct(template.service);
  const allowedEnvironments = (product?.environments ?? []).filter((environment) =>
    scope.environments.includes(environment),
  );
  const environment = allowedEnvironments.includes(template.environment)
    ? template.environment
    : allowedEnvironments[0] ?? base.environment;
  const merchants = getVisibleMerchants(email, template.service, environment);
  const preferredMerchant = template.defaults.merchantProfileId
    ? merchants.find((merchant) => merchant.id === template.defaults.merchantProfileId)
    : undefined;
  const merchant = preferredMerchant ?? merchants[0];
  const allowedOptions = getCategoryOptions("payment_option", "payment_option").map((item) => item.key);
  const option =
    template.service === "ecom-v2" &&
    template.option &&
    allowedOptions.includes(template.option)
      ? template.option
      : base.option;
  const defaults = Object.fromEntries(
    Object.entries(template.defaults).filter(([, value]) => typeof value === "string" && value.trim()),
  ) as Record<string, string>;
  return {
    ...base,
    ...defaults,
    environment,
    merchantProfileId: merchant?.id ?? "",
    ...(option ? { option } : {}),
  };
}

export function NewRunPage() {
  const { user } = useAuth();
  const templates = useSuiteTemplates().data ?? [];
  const navigate = route.useNavigate();
  const { product: productFromUrl, case: caseFromUrl, template: templateFromUrl } = route.useSearch();
  const requestedProduct = productFromUrl === "ecom-v2" ? "ecom-v2" : "ecom-v1";
  const initialTemplate = templateFromUrl
    ? templates.find((template) => template.id === templateFromUrl)
    : undefined;
  const initialProduct = initialTemplate?.service ?? requestedProduct;
  const [productId, setProductId] = React.useState(initialProduct);
  const [form, setForm] = React.useState<FormState>(() =>
    initialTemplate ? formForTemplate(initialTemplate, user?.email) : defaultsFor(initialProduct, user?.email),
  );
  const [caseId, setCaseId] = React.useState(() => {
    const candidate = initialTemplate?.caseId ?? caseFromUrl;
    if (
      candidate &&
      testCases.some((item) => item.id === candidate && item.productId === initialProduct)
    ) {
      return candidate;
    }
    return initialProduct === "ecom-v1" ? "TC-V1-014" : "TC-V2-016";
  });
  const [selectedTemplateId, setSelectedTemplateId] = React.useState<string | null>(
    initialTemplate?.id ?? null,
  );
  const [saveTemplateOpen, setSaveTemplateOpen] = React.useState(false);
  const [dialogOpen, setDialogOpen] = React.useState(false);

  const product = getProduct(productId)!;
  const isWeb = product.adapter === "web";
  const currencyOptions = getCategoryOptions("currency", "currency_code");
  const paymentOptionOptions = getCategoryOptions("payment_option", "payment_option");
  const scope = getAccountScope(user?.email);
  const productCases = testCases.filter((item) => item.productId === productId);
  const envOptions = product.environments.filter((environment) => scope.environments.includes(environment));
  const effectiveEnvironment = envOptions.includes(form.environment) ? form.environment : envOptions[0] ?? "";
  const availableMerchants = getVisibleMerchants(user?.email, productId, effectiveEnvironment);
  const selectedMerchant =
    availableMerchants.find((merchant) => merchant.id === form.merchantProfileId) ?? availableMerchants[0];
  const amount = (Number(form.price) || 0) * (Number(form.quantity) || 0);
  const amountLabel = amount.toFixed(2);
  const sharedTemplates = templates.filter((template) => template.scope === "shared");
  const customTemplates = templates.filter((template) => template.scope === "custom");
  const selectedTemplate = templates.find((template) => template.id === selectedTemplateId) ?? null;

  const update = (key: string, value: string) => setForm((current) => ({ ...current, [key]: value }));

  const changeEnvironment = (environment: string) => {
    const nextMerchants = getVisibleMerchants(user?.email, productId, environment);
    setForm((current) => ({
      ...current,
      environment,
      merchantProfileId: nextMerchants[0]?.id ?? "",
    }));
  };

  const switchProduct = (nextProductId: "ecom-v1" | "ecom-v2") => {
    setProductId(nextProductId);
    setForm(defaultsFor(nextProductId, user?.email));
    setCaseId(nextProductId === "ecom-v1" ? "TC-V1-014" : "TC-V2-016");
    setSelectedTemplateId(null);
    navigate({
      to: "/runs/new",
      search: { product: nextProductId },
      replace: true,
    });
  };

  const applyTemplate = (templateId: string) => {
    const template = templates.find((item) => item.id === templateId);
    if (!template) return;
    setProductId(template.service);
    setForm(formForTemplate(template, user?.email));
    setCaseId(template.caseId);
    setSelectedTemplateId(template.id);
    navigate({
      to: "/runs/new",
      search: { product: template.service, template: template.id, case: template.caseId },
      replace: true,
    });
  };

  const clearTemplate = () => {
    setSelectedTemplateId(null);
    setForm(defaultsFor(productId, user?.email));
    setCaseId(productId === "ecom-v1" ? "TC-V1-014" : "TC-V2-016");
    navigate({
      to: "/runs/new",
      search: { product: productId as "ecom-v1" | "ecom-v2" },
      replace: true,
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <Button asChild variant="ghost" size="sm" className="-ml-2 mb-2 text-muted-foreground">
            <Link to="/">
              <ArrowLeft className="h-4 w-4" />
              Back to overview
            </Link>
          </Button>
          <div className="mb-2 text-xs font-semibold uppercase tracking-[0.16em] text-teal-700">Run builder</div>
          <h1 className="text-3xl font-bold tracking-tight text-slate-950">New test run</h1>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted-foreground">
            Use business fields only. The selected adapter maps them to a Playwright browser flow or a REST request.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Badge variant="secondary">{isWeb ? "Web app" : "REST API"}</Badge>
          <Button variant="outline" onClick={() => setSaveTemplateOpen(true)}>
            <BookmarkPlus className="h-4 w-4" />
            Save as template
          </Button>
          <Button onClick={() => setDialogOpen(true)}>
            <Play className="h-4 w-4" />
            Review &amp; run
          </Button>
        </div>
      </div>

      <Tabs
        value={productId}
        onValueChange={(value) => switchProduct(value as "ecom-v1" | "ecom-v2")}
      >
        <TabsList className="h-10">
          <TabsTrigger value="ecom-v1" className="gap-2" disabled={!scope.services.includes("ecom-v1")}>
            <Globe className="h-4 w-4" /> Ecom V1 · Web
          </TabsTrigger>
          <TabsTrigger value="ecom-v2" className="gap-2" disabled={!scope.services.includes("ecom-v2")}>
            <Braces className="h-4 w-4" /> Ecom V2 · REST
          </TabsTrigger>
        </TabsList>
      </Tabs>

      <Card className="gap-0 border-dashed py-0 shadow-none">
        <CardContent className="flex flex-col gap-3 p-4 xl:flex-row xl:items-center xl:justify-between">
          <div className="min-w-0">
            <div className="flex items-center gap-2 text-sm font-semibold">
              <BookmarkPlus className="h-4 w-4 text-teal-700" />
              Start from a suite template
            </div>
            <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
              Load a shared suite or one of your saved setups. You can still edit
              any field before running.{" "}
              {selectedTemplate ? `Selected: ${selectedTemplate.name}.` : "No template selected."}
            </p>
          </div>
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
            <Select
              value={selectedTemplateId ?? "none"}
              onValueChange={(value) => {
                if (value === "none") clearTemplate();
                else applyTemplate(value);
              }}
            >
              <SelectTrigger className="w-full min-w-0 sm:w-[300px]" aria-label="Suite template">
                <SelectValue placeholder="Choose a template" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="none">Start from scratch</SelectItem>
                <SelectGroup>
                  <SelectLabel>Shared library</SelectLabel>
                  {sharedTemplates.map((template) => (
                    <SelectItem key={template.id} value={template.id}>
                      {template.name}
                    </SelectItem>
                  ))}
                </SelectGroup>
                {customTemplates.length > 0 && (
                  <SelectGroup>
                    <SelectLabel>My templates</SelectLabel>
                    {customTemplates.map((template) => (
                      <SelectItem key={template.id} value={template.id}>
                        {template.name}
                      </SelectItem>
                    ))}
                  </SelectGroup>
                )}
              </SelectContent>
            </Select>
            <Button asChild variant="outline">
              <Link to="/suites">Manage templates</Link>
            </Button>
          </div>
        </CardContent>
      </Card>

      <div className="space-y-5">
          <Card>
            <CardHeader>
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <CardTitle className="flex items-center gap-2">
                    {isWeb ? <Globe className="h-5 w-5 text-sky-600" /> : <Server className="h-5 w-5 text-teal-600" />}
                    {isWeb ? "Ecom V1 browser checkout" : "Ecom V2 REST checkout"}
                  </CardTitle>
                  <CardDescription className="mt-1">
                    {isWeb
                      ? "Mirrors the hosted checkout form. Playwright fills it, waits for the amount script and submits."
                      : "Business input for the API adapter. Merchant API credentials live in a secret-backed profile."}
                  </CardDescription>
                </div>
                <Badge variant={isWeb ? "info" : "success"}>{product.adapterDetail}</Badge>
              </div>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <Field label="Environment" hint="Filtered by your account role">
                  <Select value={effectiveEnvironment} onValueChange={changeEnvironment}>
                    <SelectTrigger aria-label="Environment" className="w-full min-w-0">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {envOptions.map((environment) => (
                        <SelectItem key={environment} value={environment}>
                          {environment}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </Field>
                <Field label="Credential profile" hint="Selected from the merchant profile">
                  <div className="flex h-9 items-center rounded-md border bg-slate-50 px-3 font-mono text-xs text-slate-700">
                    {selectedMerchant?.credentialProfile ?? "—"}
                  </div>
                </Field>
              </div>

              <Separator />

              {isWeb ? (
                <>
                  <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                    <Field label="Merchant" hint="Active profiles for this environment">
                      <Select
                        value={selectedMerchant?.id ?? ""}
                        onValueChange={(value) => update("merchantProfileId", value)}
                        disabled={!availableMerchants.length}
                      >
                        <SelectTrigger aria-label="Merchant" className="w-full min-w-0">
                          <SelectValue placeholder="No active merchant" />
                        </SelectTrigger>
                        <SelectContent>
                          {availableMerchants.map((merchant) => (
                            <SelectItem key={merchant.id} value={merchant.id}>
                              {merchant.name} · {merchant.merchantAccount}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </Field>
                    <Field label="Order ID">
                      <Input value={form.orderId} onChange={(event) => update("orderId", event.target.value)} />
                    </Field>
                    <Field label="Custom">
                      <Input value={form.custom} onChange={(event) => update("custom", event.target.value)} />
                    </Field>
                    <Field label="Currency code">
                      <Select value={form.currency} onValueChange={(value) => update("currency", value)}>
                        <SelectTrigger aria-label="Currency code" className="w-full min-w-0">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {currencyOptions.map((currency) => (
                            <SelectItem key={currency.key} value={currency.key}>
                              {currency.key} · {currency.value}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </Field>
                    <Field label="Product">
                      <Input
                        value={form.productName}
                        onChange={(event) => update("productName", event.target.value)}
                      />
                    </Field>
                    <div className="grid grid-cols-2 gap-4">
                      <Field label="Price">
                        <Input
                          value={form.price}
                          inputMode="decimal"
                          onChange={(event) => update("price", event.target.value)}
                        />
                      </Field>
                      <Field label="Quantity">
                        <Input
                          value={form.quantity}
                          inputMode="numeric"
                          onChange={(event) => update("quantity", event.target.value)}
                        />
                      </Field>
                    </div>
                    <Field label="Amount" hint="Calculated">
                      <div className="flex h-9 items-center rounded-md border border-teal-200 bg-teal-50/70 px-3 text-sm font-semibold text-teal-800">
                        {form.currency} {amountLabel}
                      </div>
                    </Field>
                    <Field label="Start from a saved case">
                      <Select value={caseId} onValueChange={setCaseId}>
                        <SelectTrigger aria-label="Saved test case" className="w-full min-w-0">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {productCases.map((item) => (
                            <SelectItem key={item.id} value={item.id}>
                              {item.id} · {item.name}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </Field>
                  </div>
                  <div className="flex flex-wrap items-center gap-2 rounded-lg border border-sky-100 bg-sky-50/60 px-3 py-2 text-xs text-sky-900">
                    <MonitorPlay className="h-4 w-4 text-sky-700" />
                    <span className="font-medium">Hosted page</span>
                    <a
                      href={product.targetUrl!}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex min-w-0 items-center gap-1 font-mono text-[11px] text-sky-700 underline underline-offset-2"
                    >
                      <span className="truncate">developer.flocash.com/flocash-demo/checkout/create</span>
                      <ExternalLink className="h-3 w-3 shrink-0" />
                    </a>
                  </div>
                  <p className="text-xs leading-relaxed text-muted-foreground">
                    The selected environment is passed to the hosted page's <span className="font-mono">env</span>{" "}
                    field. Merchant options come from the account's active merchant profiles for that environment. Other
                    fields:{" "}
                    <span className="font-mono">merchant</span>,{" "}
                    <span className="font-mono">order_id</span>, <span className="font-mono">custom</span>,{" "}
                    <span className="font-mono">currency_code</span>, <span className="font-mono">item_name</span>,{" "}
                    <span className="font-mono">item_price</span>, <span className="font-mono">quantity</span>,{" "}
                    <span className="font-mono">amount</span> and a CSRF <span className="font-mono">_token</span>.
                  </p>
                </>
              ) : (
                <>
                  <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                    <Field label="Merchant account" hint="Owned active profiles for this environment">
                      <Select
                        value={selectedMerchant?.id ?? ""}
                        onValueChange={(value) => update("merchantProfileId", value)}
                        disabled={!availableMerchants.length}
                      >
                        <SelectTrigger aria-label="Merchant account" className="w-full min-w-0">
                          <SelectValue placeholder="No active merchant" />
                        </SelectTrigger>
                        <SelectContent>
                          {availableMerchants.map((merchant) => (
                            <SelectItem key={merchant.id} value={merchant.id}>
                              {merchant.name} · {merchant.merchantAccount}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </Field>
                    <Field label="Option" hint="Adapter capability">
                      <Select value={form.option} onValueChange={(value) => update("option", value)}>
                        <SelectTrigger aria-label="Option" className="w-full min-w-0">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {paymentOptionOptions.map((option) => (
                            <SelectItem key={option.key} value={option.key}>
                              {option.key} · {option.value}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </Field>
                    <Field label="Order ID">
                      <Input value={form.orderId} onChange={(event) => update("orderId", event.target.value)} />
                    </Field>
                    <Field label="Product">
                      <Input
                        value={form.productName}
                        onChange={(event) => update("productName", event.target.value)}
                      />
                    </Field>
                    <Field label="Price">
                      <Input
                        value={form.price}
                        inputMode="decimal"
                        onChange={(event) => update("price", event.target.value)}
                      />
                    </Field>
                    <div className="grid grid-cols-2 gap-4">
                      <Field label="Quantity">
                        <Input
                          value={form.quantity}
                          inputMode="numeric"
                          onChange={(event) => update("quantity", event.target.value)}
                        />
                      </Field>
                      <Field label="Currency">
                        <Select value={form.currency} onValueChange={(value) => update("currency", value)}>
                          <SelectTrigger aria-label="Currency" className="w-full min-w-0">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            {currencyOptions.map((currency) => (
                              <SelectItem key={currency.key} value={currency.key}>
                                {currency.key} · {currency.value}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </Field>
                    </div>
                    <Field label="Custom">
                      <Input value={form.custom} onChange={(event) => update("custom", event.target.value)} />
                    </Field>
                    <Field label="Amount" hint="Calculated">
                      <div className="flex h-9 items-center rounded-md border border-teal-200 bg-teal-50/70 px-3 text-sm font-semibold text-teal-800">
                        {form.currency} {amountLabel}
                      </div>
                    </Field>
                    <Field label="Start from a saved case" hint="Carries inputs and assertions">
                      <Select value={caseId} onValueChange={setCaseId}>
                        <SelectTrigger aria-label="Saved test case" className="w-full min-w-0">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {productCases.map((item) => (
                            <SelectItem key={item.id} value={item.id}>
                              {item.id} · {item.name}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </Field>
                  </div>

                  <Separator />
                  <div>
                    <div className="mb-3 flex items-center justify-between">
                      <div className="text-sm font-semibold">Payer info</div>
                      <Badge variant="muted">optional · adapter-mapped</Badge>
                    </div>
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                      <Field label="First name">
                        <Input value={form.firstName} onChange={(event) => update("firstName", event.target.value)} />
                      </Field>
                      <Field label="Last name">
                        <Input value={form.lastName} onChange={(event) => update("lastName", event.target.value)} />
                      </Field>
                      <Field label="Mobile">
                        <Input value={form.mobile} onChange={(event) => update("mobile", event.target.value)} />
                      </Field>
                      <Field label="Email">
                        <Input type="email" value={form.email} onChange={(event) => update("email", event.target.value)} />
                      </Field>
                    </div>
                  </div>
                </>
              )}
            </CardContent>
          </Card>
      </div>

      {dialogOpen && (
        <RunSimulationDialog
          open={dialogOpen}
          onOpenChange={setDialogOpen}
          product={product}
          caseId={caseId}
          amountLabel={`${form.currency} ${amountLabel}`}
          orderId={form.orderId}
          environment={effectiveEnvironment}
          option={isWeb ? undefined : form.option}
          merchantName={selectedMerchant?.name ?? ""}
          merchantAccount={selectedMerchant?.merchantAccount ?? ""}
          quantity={Number(form.quantity) || 0}
          currency={form.currency}
          custom={form.custom}
          productName={form.productName}
          payerFirstName={form.firstName}
          payerLastName={form.lastName}
          payerMobile={form.mobile}
          payerEmail={form.email}
          onViewResult={(runId) => {
            setDialogOpen(false);
            navigate({ to: "/runs/$runId", params: { runId } });
          }}
        />
      )}

      {saveTemplateOpen && (
        <SaveTemplateDialog
          open={saveTemplateOpen}
          onOpenChange={setSaveTemplateOpen}
          service={productId as SuiteService}
          option={isWeb ? undefined : (form.option as EcomV2Option)}
          environment={effectiveEnvironment}
          caseId={caseId}
          defaults={{
            ...(form as SuiteTemplateDefaults),
            environment: effectiveEnvironment,
            merchantProfileId: selectedMerchant?.id ?? "",
          }}
          onSaved={(template) => {
            setSelectedTemplateId(template.id);
            navigate({
              to: "/runs/new",
              search: { product: template.service, template: template.id, case: template.caseId },
              replace: true,
            });
          }}
        />
      )}
    </div>
  );
}

function Field({
  label,
  hint,
  children,
}: {
  label: string;
  hint?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="min-w-0 space-y-1.5">
      <div className="flex min-w-0 flex-wrap items-center justify-between gap-2">
        <Label>{label}</Label>
        {hint && <span className="text-[10px] text-muted-foreground">{hint}</span>}
      </div>
      {children}
    </div>
  );
}

function RunSimulationDialog({
  open,
  onOpenChange,
  product,
  caseId,
  amountLabel,
  orderId,
  environment,
  option,
  merchantName,
  merchantAccount,
  quantity,
  currency,
  custom,
  productName,
  payerFirstName,
  payerLastName,
  payerMobile,
  payerEmail,
  onViewResult,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  product: Product;
  caseId: string;
  amountLabel: string;
  orderId: string;
  environment: string;
  option?: string;
  merchantName: string;
  merchantAccount: string;
  quantity: number;
  currency: string;
  custom: string;
  productName: string;
  payerFirstName: string;
  payerLastName: string;
  payerMobile: string;
  payerEmail: string;
  onViewResult: (runId: string) => void;
}) {
  const [phase, setPhase] = React.useState<"review" | "running" | "done">("review");
  const [createdRun, setCreatedRun] = React.useState<Run | null>(null);
  const isWeb = product.adapter === "web";

  React.useEffect(() => {
    if (!open || phase !== "running") return;
    const timer = window.setTimeout(() => {
      const run = createSimulatedRun({
        productId: product.id,
        caseId,
        environment,
        orderId,
        amountLabel,
        option,
        merchantName,
        merchantAccount,
        quantity,
        currency,
        custom,
        productName,
        payer: {
          firstName: payerFirstName,
          lastName: payerLastName,
          mobile: payerMobile,
          email: payerEmail,
        },
      });
      setCreatedRun(run);
      setPhase("done");
    }, 1800);
    return () => window.clearTimeout(timer);
  }, [
    amountLabel,
    caseId,
    currency,
    custom,
    environment,
    merchantName,
    merchantAccount,
    open,
    option,
    orderId,
    payerEmail,
    payerFirstName,
    payerLastName,
    payerMobile,
    phase,
    product.id,
    productName,
    quantity,
  ]);

  const steps = isWeb
    ? ["Resolve OAuth2 scope", "Open hosted checkout page", "Fill CSRF-protected form", "Wait for amount", "Submit and capture result"]
    : ["Resolve OAuth2 scope", "Resolve credential profile", "POST checkout payload", "Normalize provider response"];

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <div className="mb-2 flex items-center gap-2">
            <Badge variant={isWeb ? "info" : "success"}>{product.adapterLabel}</Badge>
            <Badge variant="outline">{environment}</Badge>
          </div>
          <DialogTitle>
            {phase === "review" ? "Review & run" : phase === "running" ? "Running simulation" : "Run complete"}
          </DialogTitle>
          <DialogDescription>
            {phase === "review"
              ? "Check the context before the adapter creates a test run."
              : phase === "running"
                ? "The demo runner is stepping through the adapter plan."
                : "This is a simulated result. No live transaction was created."}
          </DialogDescription>
        </DialogHeader>

        {phase === "review" && (
          <div className="space-y-3">
            <div className="grid grid-cols-2 gap-2 text-sm">
              <Summary label="Product" value={product.name} />
              <Summary label="Environment" value={environment} />
              <Summary label="Case" value={caseId} mono />
              <Summary label="Order ID" value={orderId} mono />
              <Summary label="Amount" value={amountLabel} />
              <Summary label="Adapter" value={isWeb ? "ecom_v1_web" : "ecom_v2_rest"} mono />
              {!isWeb && option && <Summary label="Payment option" value={option} mono />}
            </div>
            <div className="rounded-lg border bg-slate-50 p-3">
              <div className="mb-2 text-xs font-semibold text-slate-700">Preflight</div>
              <div className="grid gap-2 text-xs text-slate-600">
                {["OAuth2 scope valid", `Merchant authorized for ${environment}`, "Capability enabled", "Secret reference resolved", "Idempotency key generated"].map(
                  (check) => (
                    <span key={check} className="flex items-center gap-2">
                      <Check className="h-3.5 w-3.5 text-emerald-600" /> {check}
                    </span>
                  ),
                )}
              </div>
            </div>
            <Alert variant="warning">
              <AlertTitle>Simulation only</AlertTitle>
              <AlertDescription>
                The demo does not call FloCash APIs, execute Playwright or create a checkout.
              </AlertDescription>
            </Alert>
          </div>
        )}

        {phase === "running" && (
          <div className="space-y-4 py-2">
            <div className="flex items-center gap-3">
              <Loader2 className="h-5 w-5 animate-spin text-teal-600" />
              <div className="text-sm font-medium">Executing adapter plan…</div>
            </div>
            <Progress value={58} />
            <div className="space-y-2">
              {steps.map((step, index) => (
                <div key={step} className="flex items-center gap-2 text-xs">
                  {index < 2 ? (
                    <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
                  ) : (
                    <Clock3 className="h-3.5 w-3.5 text-slate-400" />
                  )}
                  <span className={index < 2 ? "text-slate-700" : "text-muted-foreground"}>{step}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {phase === "done" && (
          <div className="space-y-4">
            {createdRun && (
              <>
                <div className="rounded-lg border bg-slate-50 p-4">
                  <div className="flex flex-wrap items-center gap-2">
                    <ResultBadge result={createdRun.resultClass} />
                    <span className="text-sm font-semibold text-slate-800">{createdRun.id}</span>
                  </div>
                  <div className="mt-2 text-xs leading-relaxed text-slate-600">
                    Expected <span className="font-mono">{createdRun.expected}</span> → Actual{" "}
                    <span className="font-mono">{createdRun.actual}</span>. {createdRun.classificationReason}
                  </div>
                  <div className="mt-3 text-xs text-slate-600">
                    Reference <span className="font-mono">{createdRun.reference}</span> · evidence saved in the
                    in-memory demo store.
                  </div>
                </div>
                <div className="grid gap-2 text-xs text-muted-foreground">
                  <span className="flex items-center gap-2">
                    <Check className="h-3.5 w-3.5 text-emerald-600" />{" "}
                    {isWeb ? "Browser page captured" : "Provider response normalized"}
                  </span>
                  <span className="flex items-center gap-2">
                    <Check className="h-3.5 w-3.5 text-emerald-600" /> Secrets and auth headers masked
                  </span>
                  <span className="flex items-center gap-2">
                    <Check className="h-3.5 w-3.5 text-emerald-600" /> {createdRun.assertions.length} assertions
                    recorded for review
                  </span>
                </div>
              </>
            )}
          </div>
        )}

        <DialogFooter>
          {phase === "review" && (
            <>
              <Button variant="outline" onClick={() => onOpenChange(false)}>
                Cancel
              </Button>
              <Button onClick={() => setPhase("running")}>
                <Play className="h-4 w-4" />
                Run in {environment}
              </Button>
            </>
          )}
          {phase === "done" && (
            <>
              <Button variant="outline" onClick={() => onOpenChange(false)}>
                Close
              </Button>
              <Button onClick={() => createdRun && onViewResult(createdRun.id)} disabled={!createdRun}>
                View result
                <ArrowRight className="h-4 w-4" />
              </Button>
            </>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

function Summary({ label, value, mono }: { label: string; value: string; mono?: boolean }) {
  return (
    <div className="rounded-md border bg-white p-2.5">
      <div className="text-[10px] font-semibold uppercase tracking-wide text-muted-foreground">{label}</div>
      <div className={cn("mt-1 truncate text-xs text-slate-700", mono && "font-mono")}>{value}</div>
    </div>
  );
}
