import { buildWorkflowSnapshot, getWorkflow, type WorkflowSnapshotStep } from "./workflows";
import { recordCheckoutOrderFromRun } from "./checkout-orders";

export type AdapterKind = "web" | "rest";
export type RunStatus = "Success" | "Failed" | "Pending" | "Incomplete" | "Skipped";
export type RunResultClass = "Passed" | "Failed" | "Pending" | "Incomplete" | "Skipped" | "Unknown" | "Tool error";

export type RunAssertion = {
  label: string;
  expected: string;
  actual: string;
  status: "Passed" | "Failed" | "Not run";
};

export type Product = {
  id: string;
  name: string;
  shortName: string;
  adapter: AdapterKind;
  adapterLabel: string;
  adapterDetail: string;
  description: string;
  available: boolean;
  environments: string[];
  flows: string[];
  targetUrl?: string;
  endpoint?: string;
};

export type TestCase = {
  id: string;
  name: string;
  productId: string;
  flow: string;
  environment: string;
  visibility: "Shared QA" | "Merchant";
  expected: string;
  owner: string;
  updated: string;
  tags: string[];
  description: string;
  steps: string[];
  assertions: string[];
  version?: number;
  history?: Array<{ version: number; editor: string; date: string; note: string }>;
  workflowId?: string;
  /** Negative case: step at which the simulated workflow should fail. */
  failureStepId?: string;
};

export type Run = {
  id: string;
  testCaseId: string;
  caseName: string;
  productId: string;
  adapter: AdapterKind;
  environment: string;
  option?: string;
  orderId?: string;
  amountLabel?: string;
  merchantAccount?: string;
  quantity?: number;
  status: RunStatus;
  reference: string;
  started: string;
  duration: string;
  user: string;
  trigger: string;
  steps: string[];
  caseVersion: number;
  expected: string;
  actual: string;
  resultClass: RunResultClass;
  classificationReason: string;
  assertions: RunAssertion[];
  workflowId?: string;
  workflowName?: string;
  workflowSteps?: WorkflowSnapshotStep[];
};

export type FlocashCategory = {
  id: number;
  tableName: string;
  fieldName: string;
  key: string;
  value: string;
  order: number;
  createdDate: string;
  createdBy: string;
  lastModify: string;
  modifyBy: string;
  active: boolean;
};

export type OAuthClient = {
  id: string;
  name: string;
  clientType: string;
  grant: string;
  scopes: string[];
  status: "Active" | "Revoked";
};

export type AccessUser = {
  name: string;
  email: string;
  role: string;
  merchants: string;
  products: string;
  environments: string;
  expires: string;
  status: "Active" | "Pending" | "Expired";
};

export type AuditEvent = {
  time: string;
  actor: string;
  action: string;
  target: string;
  outcome: "Success" | "Pending" | "Denied";
};

export const products: Product[] = [
  {
    id: "ecom-v1",
    name: "Ecom V1",
    shortName: "V1",
    adapter: "web",
    adapterLabel: "Web app · Playwright",
    adapterDetail: "Browser adapter",
    description: "Drives the hosted Ecom V1 checkout form, its CSRF token and client-side amount calculation.",
    available: true,
    environments: ["SANDBOX", "STAGING"],
    flows: ["checkout.create"],
    targetUrl: "https://developer.flocash.com/flocash-demo/checkout/create",
  },
  {
    id: "ecom-v2",
    name: "Ecom V2",
    shortName: "V2",
    adapter: "rest",
    adapterLabel: "REST API · httpx",
    adapterDetail: "API adapter",
    description: "Calls the Ecom V2 checkout API with a secret-backed merchant credential profile.",
    available: true,
    environments: ["SANDBOX", "STAGING"],
    flows: ["checkout.create"],
    endpoint: "{PRODUCT_BASE_URL}/checkout",
  },
  {
    id: "flostore",
    name: "FloStore",
    shortName: "FS",
    adapter: "rest",
    adapterLabel: "Integration pending",
    adapterDetail: "Adapter not enabled",
    description: "Capability and API contract are not approved yet.",
    available: false,
    environments: [],
    flows: [],
  },
  {
    id: "flomart",
    name: "FloMart",
    shortName: "FM",
    adapter: "rest",
    adapterLabel: "Integration pending",
    adapterDetail: "Adapter not enabled",
    description: "Merchant setup and capability matrix pending.",
    available: false,
    environments: [],
    flows: [],
  },
  {
    id: "flotravel",
    name: "FloTravel",
    shortName: "FT",
    adapter: "rest",
    adapterLabel: "Integration pending",
    adapterDetail: "Adapter not enabled",
    description: "Flow catalogue is not approved yet.",
    available: false,
    environments: [],
    flows: [],
  },
  {
    id: "wallet",
    name: "Wallet",
    shortName: "W",
    adapter: "rest",
    adapterLabel: "Scenario matrix pending",
    adapterDetail: "Adapter not enabled",
    description: "Operations and states need owner sign-off.",
    available: false,
    environments: [],
    flows: [],
  },
];

export const testCases: TestCase[] = [
  {
    id: "TC-V1-014",
    name: "Ecom V1 checkout — web success",
    productId: "ecom-v1",
    flow: "checkout.create",
    environment: "SANDBOX",
    visibility: "Shared QA",
    expected: "SUCCESS",
    owner: "QA User",
    updated: "11:06",
    workflowId: "ecom-v1-checkout",
    tags: ["web", "checkout", "smoke"],
    description: "Happy path on the hosted Ecom V1 checkout page using Playwright.",
    steps: [
      "Open Ecom V1 checkout page",
      "Fill checkout fields",
      "Wait for JS amount calculation",
      "Submit and capture redirect",
    ],
    assertions: ["status == SUCCESS", "browser.url matches result page", "reference exists"],
    version: 3,
    history: [
      { version: 3, editor: "QA User", date: "23 Dec 2026", note: "Add browser URL assertion" },
      { version: 2, editor: "QA User", date: "21 Dec 2026", note: "Add reference assertion" },
      { version: 1, editor: "QA User", date: "20 Dec 2026", note: "Initial shared case" },
    ],
  },
  {
    id: "TC-V1-015",
    name: "Ecom V1 checkout — invalid amount",
    productId: "ecom-v1",
    flow: "checkout.create",
    environment: "SANDBOX",
    visibility: "Shared QA",
    expected: "VALIDATION_ERROR",
    owner: "QA User",
    updated: "10:58",
    workflowId: "ecom-v1-checkout",
    failureStepId: "v1-accept-request",
    tags: ["web", "negative", "validation"],
    description: "Checks field-level validation and browser-side error rendering.",
    steps: ["Open Ecom V1 checkout page", "Set price below minimum", "Submit form"],
    assertions: ["status == VALIDATION_ERROR", "error message visible"],
    version: 2,
    history: [
      { version: 2, editor: "QA User", date: "22 Dec 2026", note: "Tighten error message assertion" },
      { version: 1, editor: "QA User", date: "20 Dec 2026", note: "Initial case" },
    ],
  },
  {
    id: "TC-V2-014",
    name: "Ecom V2 REST checkout — success",
    productId: "ecom-v2",
    flow: "checkout.create",
    environment: "SANDBOX",
    visibility: "Shared QA",
    expected: "SUCCESS",
    owner: "QA User",
    updated: "10:42",
    workflowId: "ecom-v2-none",
    tags: ["api", "checkout", "smoke"],
    description: "Approved REST checkout path with a test credential profile.",
    steps: ["Resolve credential profile", "POST checkout payload", "Map provider response"],
    assertions: ["status == SUCCESS", "reference exists"],
    version: 4,
    history: [
      { version: 4, editor: "QA User", date: "23 Dec 2026", note: "Smoke tag" },
      { version: 3, editor: "QA User", date: "22 Dec 2026", note: "Credential profile ref" },
    ],
  },
  {
    id: "TC-V2-015",
    name: "Ecom V2 REST checkout — 3DS challenge",
    productId: "ecom-v2",
    flow: "checkout.create",
    environment: "SANDBOX",
    visibility: "Shared QA",
    expected: "PENDING",
    owner: "QA User",
    updated: "09:47",
    workflowId: "ecom-v2-3ds",
    tags: ["api", "3ds", "challenge"],
    description: "Starts a 3DS option and expects a challenge/pending state.",
    steps: ["Set option=3DS", "POST checkout payload", "Assert challenge state"],
    assertions: ["status == PENDING", "challenge_url exists"],
  },
  {
    id: "TC-V2-016",
    name: "Ecom V2 REST checkout — NONE success",
    productId: "ecom-v2",
    flow: "checkout.create",
    environment: "SANDBOX",
    visibility: "Shared QA",
    expected: "SUCCESS",
    owner: "QA User",
    updated: "10:35",
    workflowId: "ecom-v2-none",
    tags: ["api", "none", "checkout"],
    description: "Standard Ecom V2 checkout with payment option NONE; no host-to-host routing or 3DS challenge.",
    steps: ["Set option=NONE", "POST checkout payload", "Map provider response"],
    assertions: ["status == SUCCESS", "reference exists", "payment_option == NONE"],
    version: 1,
    history: [{ version: 1, editor: "QA User", date: "24 Dec 2026", note: "Add NONE suite case" }],
  },
  {
    id: "TC-V2-017",
    name: "Ecom V2 REST checkout — H2H success",
    productId: "ecom-v2",
    flow: "checkout.create",
    environment: "SANDBOX",
    visibility: "Shared QA",
    expected: "SUCCESS",
    owner: "QA User",
    updated: "10:36",
    workflowId: "ecom-v2-h2h",
    tags: ["api", "h2h", "checkout"],
    description: "Host-to-Host option selected; expects an approved result without a 3DS challenge.",
    steps: ["Set option=H2H", "POST checkout payload", "Assert approved response"],
    assertions: ["status == SUCCESS", "reference exists", "payment_option == H2H"],
    version: 1,
    history: [{ version: 1, editor: "QA User", date: "24 Dec 2026", note: "Add H2H suite case" }],
  },
  {
    id: "MER-A-001",
    name: "Merchant A — V2 refund",
    productId: "ecom-v2",
    flow: "refund.create",
    environment: "SANDBOX",
    visibility: "Merchant",
    expected: "SUCCESS",
    owner: "Merchant A",
    updated: "Yesterday",
    tags: ["merchant-a", "refund"],
    description: "Merchant-scoped refund case. Not visible to other merchants.",
    steps: ["Resolve Merchant A credential", "POST refund", "Map refund status"],
    assertions: ["status == SUCCESS", "refund_reference exists"],
  },
];

export const runs: Run[] = [
  {
    id: "RUN-1046",
    testCaseId: "TC-V1-014",
    caseName: "Ecom V1 checkout — web success",
    productId: "ecom-v1",
    adapter: "web",
    environment: "SANDBOX",
    status: "Success",
    reference: "V1-DEMO-1046",
    started: "11:06",
    duration: "6.4s",
    user: "QA User",
    trigger: "Manual",
    steps: ["Open page", "Resolve CSRF token", "Fill fields", "Wait for amount", "Submit", "Capture result"],
    caseVersion: 3,
    expected: "SUCCESS",
    actual: "SUCCESS",
    resultClass: "Passed",
    classificationReason: "Expected SUCCESS matched actual SUCCESS; all 3 assertions passed.",
    assertions: [
      { label: "status == SUCCESS", expected: "SUCCESS", actual: "SUCCESS", status: "Passed" },
      { label: "browser.url matches result page", expected: "checkout result page", actual: "/checkout/result", status: "Passed" },
      { label: "reference exists", expected: "non-empty", actual: "V1-DEMO-1046", status: "Passed" },
    ],
  },
  {
    id: "RUN-1045",
    testCaseId: "TC-V2-015",
    caseName: "Ecom V2 REST checkout — 3DS challenge",
    productId: "ecom-v2",
    adapter: "rest",
    environment: "SANDBOX",
    status: "Pending",
    reference: "FLC-8293099",
    started: "10:52",
    duration: "2.1s",
    user: "QA User",
    trigger: "Manual",
    steps: ["Preflight", "Resolve credential", "POST checkout", "Provider response", "Await challenge"],
    caseVersion: 1,
    expected: "PENDING",
    actual: "PENDING",
    resultClass: "Pending",
    classificationReason: "3DS challenge opened. The final provider result is still pending; this is not counted as passed.",
    assertions: [
      { label: "status == PENDING", expected: "PENDING", actual: "PENDING", status: "Passed" },
      { label: "challenge_url exists", expected: "non-empty", actual: "https://sandbox.3ds.challenge/…", status: "Passed" },
      { label: "final result confirmed", expected: "final state", actual: "Awaiting result", status: "Not run" },
    ],
  },
  {
    id: "RUN-1044",
    testCaseId: "TC-V1-015",
    caseName: "Ecom V1 checkout — invalid amount",
    productId: "ecom-v1",
    adapter: "web",
    environment: "SANDBOX",
    status: "Failed",
    reference: "V1-DEMO-1044",
    started: "10:18",
    duration: "4.2s",
    user: "QA User",
    trigger: "Manual",
    steps: ["Open page", "Fill fields", "Submit", "Assert result"],
    caseVersion: 2,
    expected: "VALIDATION_ERROR",
    actual: "VALIDATION_ERROR",
    resultClass: "Failed",
    classificationReason: "Status matched but an assertion failed: the expected validation message was not shown.",
    assertions: [
      { label: "status == VALIDATION_ERROR", expected: "VALIDATION_ERROR", actual: "VALIDATION_ERROR", status: "Passed" },
      { label: "error message visible", expected: "Amount below minimum", actual: "Generic error", status: "Failed" },
    ],
  },
  {
    id: "RUN-1043",
    testCaseId: "TC-V2-014",
    caseName: "Ecom V2 REST checkout — success",
    productId: "ecom-v2",
    adapter: "rest",
    environment: "SANDBOX",
    status: "Incomplete",
    reference: "—",
    started: "09:30",
    duration: "30.0s",
    user: "QA User",
    trigger: "Suite · Ecom V2 smoke",
    steps: ["Preflight", "Resolve credential", "POST checkout", "Timeout"],
    caseVersion: 4,
    expected: "SUCCESS",
    actual: "NO RESPONSE",
    resultClass: "Incomplete",
    classificationReason: "Worker hit the 30s timeout before a provider response; assertions were not evaluated.",
    assertions: [
      { label: "status == SUCCESS", expected: "SUCCESS", actual: "Timeout", status: "Not run" },
      { label: "reference exists", expected: "non-empty", actual: "No reference", status: "Not run" },
    ],
  },
  {
    id: "RUN-1042",
    testCaseId: "TC-V2-014",
    caseName: "Ecom V2 REST checkout — success",
    productId: "ecom-v2",
    adapter: "rest",
    environment: "STAGING",
    status: "Success",
    reference: "FLC-8293017",
    started: "09:12",
    duration: "1.8s",
    user: "QA User",
    trigger: "Suite · Ecom V2 smoke",
    steps: ["Preflight", "Resolve credential", "POST checkout", "Provider response"],
    caseVersion: 4,
    expected: "SUCCESS",
    actual: "SUCCESS",
    resultClass: "Passed",
    classificationReason: "Expected SUCCESS matched actual SUCCESS; all assertions passed in STAGING.",
    assertions: [
      { label: "status == SUCCESS", expected: "SUCCESS", actual: "SUCCESS", status: "Passed" },
      { label: "reference exists", expected: "non-empty", actual: "FLC-8293017", status: "Passed" },
    ],
  },
  {
    id: "RUN-1041",
    testCaseId: "TC-V1-014",
    caseName: "Ecom V1 checkout — web success",
    productId: "ecom-v1",
    adapter: "web",
    environment: "STAGING",
    status: "Skipped",
    reference: "—",
    started: "08:58",
    duration: "—",
    user: "QA User",
    trigger: "Suite · V1 smoke",
    steps: ["Capability check skipped"],
    caseVersion: 3,
    expected: "SUCCESS",
    actual: "NOT RUN",
    resultClass: "Skipped",
    classificationReason: "Capability was disabled for STAGING. The case was skipped before execution, not failed.",
    assertions: [
      { label: "status == SUCCESS", expected: "SUCCESS", actual: "Not executed", status: "Not run" },
      { label: "reference exists", expected: "non-empty", actual: "Not executed", status: "Not run" },
    ],
  },
  {
    id: "RUN-1040",
    testCaseId: "TC-V2-014",
    caseName: "Ecom V2 REST checkout — provider ambiguous",
    productId: "ecom-v2",
    adapter: "rest",
    environment: "SANDBOX",
    status: "Incomplete",
    reference: "—",
    started: "09:02",
    duration: "15.0s",
    user: "QA User",
    trigger: "Manual",
    steps: ["Preflight", "Resolve credential", "POST checkout", "Response ambiguous"],
    caseVersion: 4,
    expected: "SUCCESS",
    actual: "UNKNOWN",
    resultClass: "Unknown",
    classificationReason: "Provider returned an ambiguous state. No authoritative success or failure exists; manual reconciliation is required.",
    assertions: [
      { label: "status == SUCCESS", expected: "SUCCESS", actual: "UNKNOWN", status: "Not run" },
      { label: "reference exists", expected: "non-empty", actual: "No confirmed reference", status: "Not run" },
    ],
  },
  {
    id: "RUN-1039",
    testCaseId: "TC-V1-014",
    caseName: "Ecom V1 checkout — browser selector broken",
    productId: "ecom-v1",
    adapter: "web",
    environment: "SANDBOX",
    status: "Incomplete",
    reference: "—",
    started: "08:40",
    duration: "3.8s",
    user: "QA User",
    trigger: "Manual",
    steps: ["Preflight", "Open page", "Locate submit control"],
    caseVersion: 3,
    expected: "SUCCESS",
    actual: "SELECTOR_NOT_FOUND",
    resultClass: "Tool error",
    classificationReason: "Playwright could not find the submit control. This is an adapter fault, not a business fail verdict.",
    assertions: [
      { label: "status == SUCCESS", expected: "SUCCESS", actual: "Not evaluated", status: "Not run" },
      { label: "reference exists", expected: "non-empty", actual: "Not evaluated", status: "Not run" },
    ],
  },
];

export const flocashCategories: FlocashCategory[] = [
  { id: 1, tableName: "currency", fieldName: "currency_code", key: "USD", value: "US Dollar", order: 1, createdDate: "20 Dec 2026", createdBy: "QA Admin", lastModify: "22 Dec 2026", modifyBy: "QA Admin", active: true },
  { id: 2, tableName: "currency", fieldName: "currency_code", key: "EUR", value: "Euro", order: 2, createdDate: "20 Dec 2026", createdBy: "QA Admin", lastModify: "22 Dec 2026", modifyBy: "QA Admin", active: true },
  { id: 3, tableName: "currency", fieldName: "currency_code", key: "GBP", value: "British Pound", order: 3, createdDate: "20 Dec 2026", createdBy: "QA Admin", lastModify: "22 Dec 2026", modifyBy: "QA Admin", active: true },
  { id: 4, tableName: "currency", fieldName: "currency_code", key: "ETB", value: "Ethiopian Birr", order: 4, createdDate: "20 Dec 2026", createdBy: "QA Admin", lastModify: "22 Dec 2026", modifyBy: "QA Admin", active: true },
  { id: 5, tableName: "country", fieldName: "country_code", key: "ET", value: "Ethiopia", order: 1, createdDate: "20 Dec 2026", createdBy: "QA Admin", lastModify: "21 Dec 2026", modifyBy: "QA Admin", active: true },
  { id: 6, tableName: "country", fieldName: "country_code", key: "US", value: "United States", order: 2, createdDate: "20 Dec 2026", createdBy: "QA Admin", lastModify: "21 Dec 2026", modifyBy: "QA Admin", active: true },
  { id: 7, tableName: "country", fieldName: "country_code", key: "GB", value: "United Kingdom", order: 3, createdDate: "20 Dec 2026", createdBy: "QA Admin", lastModify: "21 Dec 2026", modifyBy: "QA Admin", active: true },
  { id: 8, tableName: "country", fieldName: "country_code", key: "AE", value: "United Arab Emirates", order: 4, createdDate: "20 Dec 2026", createdBy: "QA Admin", lastModify: "21 Dec 2026", modifyBy: "QA Admin", active: true },
  { id: 9, tableName: "service", fieldName: "service_code", key: "ecom-v1", value: "Ecom V1", order: 1, createdDate: "19 Dec 2026", createdBy: "Engineering", lastModify: "22 Dec 2026", modifyBy: "QA Admin", active: true },
  { id: 10, tableName: "service", fieldName: "service_code", key: "ecom-v2", value: "Ecom V2", order: 2, createdDate: "19 Dec 2026", createdBy: "Engineering", lastModify: "22 Dec 2026", modifyBy: "QA Admin", active: true },
  { id: 11, tableName: "service", fieldName: "service_code", key: "flostore", value: "FloStore", order: 3, createdDate: "19 Dec 2026", createdBy: "Engineering", lastModify: "19 Dec 2026", modifyBy: "Engineering", active: false },
  { id: 12, tableName: "service", fieldName: "service_code", key: "flomart", value: "FloMart", order: 4, createdDate: "19 Dec 2026", createdBy: "Engineering", lastModify: "19 Dec 2026", modifyBy: "Engineering", active: false },
  { id: 13, tableName: "service", fieldName: "service_code", key: "flotravel", value: "FloTravel", order: 5, createdDate: "19 Dec 2026", createdBy: "Engineering", lastModify: "19 Dec 2026", modifyBy: "Engineering", active: false },
  { id: 14, tableName: "service", fieldName: "service_code", key: "wallet", value: "Wallet", order: 6, createdDate: "19 Dec 2026", createdBy: "Engineering", lastModify: "19 Dec 2026", modifyBy: "Engineering", active: false },
  { id: 15, tableName: "payment_option", fieldName: "payment_option", key: "NONE", value: "No option", order: 1, createdDate: "21 Dec 2026", createdBy: "Product", lastModify: "22 Dec 2026", modifyBy: "QA Admin", active: true },
  { id: 16, tableName: "payment_option", fieldName: "payment_option", key: "H2H", value: "Host-to-Host", order: 2, createdDate: "21 Dec 2026", createdBy: "Product", lastModify: "22 Dec 2026", modifyBy: "QA Admin", active: true },
  { id: 17, tableName: "payment_option", fieldName: "payment_option", key: "3DS", value: "3-D Secure", order: 3, createdDate: "21 Dec 2026", createdBy: "Product", lastModify: "22 Dec 2026", modifyBy: "QA Admin", active: true },
];

export function getCategoryOptions(tableName: string, fieldName: string, includeInactive = false): FlocashCategory[] {
  return flocashCategories
    .filter(
      (item) =>
        item.tableName === tableName &&
        item.fieldName === fieldName &&
        (includeInactive || item.active),
    )
    .sort((a, b) => a.order - b.order || a.key.localeCompare(b.key));
}

export function createSimulatedRun(input: {
  productId: string;
  caseId: string;
  environment: string;
  orderId: string;
  amountLabel: string;
  option?: string;
  merchantName?: string;
  merchantAccount?: string;
  quantity?: number;
  currency?: string;
  custom?: string;
  productName?: string;
  payer?: {
    firstName?: string;
    lastName?: string;
    mobile?: string;
    email?: string;
  };
}): Run {
  const product = getProduct(input.productId);
  const testCase = testCases.find((item) => item.id === input.caseId);
  const expected = testCase?.expected ?? "SUCCESS";
  const isThreeDS = product?.adapter === "rest" && input.option === "3DS";
  const actual = isThreeDS ? "PENDING" : "SUCCESS";
  const passed = expected === actual;
  const idNumber = Math.max(...runs.map((item) => Number(item.id.replace("RUN-", ""))), 1046) + 1;
  const id = `RUN-${idNumber}`;
  const isWeb = product?.adapter === "web";
  const resultClass: RunResultClass = isThreeDS ? "Pending" : passed ? "Passed" : "Failed";
  const reference = isThreeDS
    ? `FLC-3DS-${idNumber}`
    : passed
      ? isWeb
        ? `V1-DEMO-${idNumber}`
        : `FLC-${8293000 + idNumber}`
      : "—";
  const workflow = testCase?.workflowId ? getWorkflow(testCase.workflowId) : undefined;
  const workflowSteps = workflow
    ? buildWorkflowSnapshot(workflow, {
        resultClass,
        expected,
        actual,
        reference,
        failureStepId: testCase?.failureStepId,
      }).steps
    : undefined;
  const stepLabels = workflowSteps
    ? workflowSteps.filter((step) => step.status !== "skipped").map((step) => step.label)
    : undefined;
  const result: Run = {
    id,
    testCaseId: input.caseId,
    option: input.option,
    orderId: input.orderId,
    amountLabel: input.amountLabel,
    merchantAccount: input.merchantAccount,
    quantity: input.quantity,
    caseName: testCase?.name ?? `Simulated ${product?.name ?? "product"} case`,
    productId: input.productId,
    adapter: product?.adapter ?? "web",
    environment: input.environment,
    status: isThreeDS ? "Pending" : passed ? "Success" : "Failed",
    reference,
    started: "Just now",
    duration: isWeb ? "3.2s" : "1.6s",
    user: "QA User",
    trigger: "Manual",
    steps:
      stepLabels ??
      (isWeb
        ? ["Preflight", "Open page", "Resolve CSRF token", "Fill fields", "Submit", "Assert result"]
        : ["Preflight", "Resolve credential", "POST checkout", "Normalize provider response"]),
    caseVersion: testCase?.version ?? 1,
    expected,
    actual,
    resultClass,
    classificationReason: isThreeDS
      ? "3DS challenge opened. The final provider result is still pending; this is not counted as passed."
      : passed
        ? "Expected SUCCESS matched actual SUCCESS; all assertions passed."
        : `Expected ${expected}, but the simulated actual outcome was ${actual}; at least one assertion failed.`,
    assertions: (testCase?.assertions ?? []).map((label, index) => ({
      label,
      expected: label,
      actual: passed ? label : index === 0 ? "SUCCESS" : "Not evaluated",
      status: passed ? "Passed" : index === 0 ? "Failed" : "Not run",
    })),
    workflowId: workflow?.id,
    workflowName: workflow?.name,
    workflowSteps,
  };
  runs.unshift(result);
  recordCheckoutOrderFromRun({
    productId: input.productId,
    option: input.option,
    environment: input.environment,
    merchantName: input.merchantName,
    merchantAccount: input.merchantAccount,
    amountLabel: input.amountLabel,
    currency: input.currency,
    quantity: input.quantity,
    orderId: input.orderId,
    custom: input.custom,
    productName: input.productName,
    payer: input.payer,
    reference: result.reference,
    resultClass: result.resultClass,
    workflowSteps: result.workflowSteps,
    runId: result.id,
    createdBy: result.user,
  });
  return result;
}

export const oauthClients: OAuthClient[] = [
  {
    id: "qa-web-spa",
    name: "QA Web SPA",
    clientType: "Public client",
    grant: "Authorization Code + PKCE (S256)",
    scopes: ["runs:read", "runs:write", "cases:read", "cases:write"],
    status: "Active",
  },
  {
    id: "ci-runner",
    name: "Regression CI runner",
    clientType: "Confidential client",
    grant: "Client Credentials",
    scopes: ["runs:write", "suites:write"],
    status: "Active",
  },
  {
    id: "admin-console",
    name: "Admin console",
    clientType: "Confidential client",
    grant: "Authorization Code + PKCE (S256)",
    scopes: ["admin", "audit:read"],
    status: "Active",
  },
];

export const accessUsers: AccessUser[] = [
  {
    name: "QA User",
    email: "qa.user@flocash.local",
    role: "QA",
    merchants: "DEMO-MER-001, DEMO-MER-002",
    products: "Ecom V1, Ecom V2",
    environments: "SANDBOX, STAGING",
    expires: "31 Jan 2027",
    status: "Active",
  },
  {
    name: "QA Admin",
    email: "qa.admin@flocash.local",
    role: "Administrator",
    merchants: "All approved",
    products: "Read-only",
    environments: "All approved",
    expires: "—",
    status: "Active",
  },
  {
    name: "Merchant A",
    email: "merchant-a@flocash.local",
    role: "Merchant",
    merchants: "DEMO-MER-001",
    products: "Ecom V2",
    environments: "SANDBOX",
    expires: "31 Jan 2027",
    status: "Active",
  },
  {
    name: "Merchant B",
    email: "merchant-b@flocash.local",
    role: "Merchant",
    merchants: "DEMO-MER-002",
    products: "Ecom V1",
    environments: "SANDBOX",
    expires: "15 Jan 2027",
    status: "Pending",
  },
];

export const auditEvents: AuditEvent[] = [
  { time: "11:06:14", actor: "QA User", action: "run.requested", target: "RUN-1046", outcome: "Success" },
  { time: "11:05:52", actor: "QA User", action: "case.viewed", target: "TC-V1-014", outcome: "Success" },
  { time: "10:58:31", actor: "QA Admin", action: "access.updated", target: "Merchant B · grant", outcome: "Success" },
  { time: "10:52:09", actor: "QA User", action: "run.requested", target: "RUN-1045", outcome: "Success" },
  { time: "09:58:04", actor: "Merchant B", action: "access.requested", target: "Ecom V1 · access request", outcome: "Pending" },
  { time: "09:41:22", actor: "CI runner", action: "suite.started", target: "Ecom V2 smoke", outcome: "Success" },
];

export const getProduct = (id: string) => products.find((product) => product.id === id);

export type EnvironmentRecord = {
  id: string;
  code: string;
  name: string;
  risk: "Low" | "Medium" | "High" | "Blocked";
  status: "Active" | "Inactive" | "Blocked";
  services: string[];
};

export type MerchantProfile = {
  id: string;
  name: string;
  service: string;
  environment: string;
  merchantAccount: string;
  credentialProfile: string;
  ownerEmail: string;
  ownerName: string;
  status: "Active" | "Inactive";
  createdAt: string;
  lastUsed: string;
};

export type AccountScope = {
  email: string;
  name: string;
  role: string;
  environments: string[];
  services: string[];
  features: string[];
};

export type Suite = {
  id: string;
  name: string;
  service: string;
  environment: string;
  cases: number;
  lastStatus: RunStatus;
  passed: number;
  failed: number;
  skipped: number;
  incomplete: number;
  lastRun: string;
  schedule: string;
};

export type SystemConfig = {
  id: string;
  environment: string;
  category: string;
  key: string;
  value: string;
  type: string;
  updatedBy: string;
  updatedAt: string;
};

export type AccessRequest = {
  id: string;
  requester: string;
  role: string;
  services: string[];
  environments: string[];
  merchants: string;
  requestedAt: string;
  status: "Pending" | "Approved" | "Rejected";
};

export const environmentRecords: EnvironmentRecord[] = [
  { id: "env-sandbox", code: "SANDBOX", name: "Sandbox", risk: "Low", status: "Active", services: ["ecom-v1", "ecom-v2"] },
  { id: "env-staging", code: "STAGING", name: "Staging", risk: "Medium", status: "Active", services: ["ecom-v1", "ecom-v2"] },
  { id: "env-secure", code: "SECURE", name: "Secure", risk: "High", status: "Inactive", services: ["ecom-v1", "ecom-v2"] },
  { id: "env-et", code: "ET", name: "ET", risk: "Medium", status: "Inactive", services: ["ecom-v1", "ecom-v2"] },
  { id: "env-cert", code: "CERT", name: "Certification", risk: "Medium", status: "Inactive", services: ["ecom-v1", "ecom-v2"] },
  { id: "env-live", code: "LIVE", name: "Live", risk: "Blocked", status: "Blocked", services: ["ecom-v1", "ecom-v2"] },
];

export const merchantProfiles: MerchantProfile[] = [
  {
    id: "mp-qa-v1-sbx",
    name: "Ecom V1 Sandbox Merchant",
    service: "ecom-v1",
    environment: "SANDBOX",
    merchantAccount: "testuser@mobirr.com",
    credentialProfile: "ecom-v1-sandbox",
    ownerEmail: "qa.user@flocash.local",
    ownerName: "QA User",
    status: "Active",
    createdAt: "20 Dec 2026",
    lastUsed: "11:06",
  },
  {
    id: "mp-qa-v1-stage",
    name: "Ecom V1 Staging Merchant",
    service: "ecom-v1",
    environment: "STAGING",
    merchantAccount: "testuser@mobirr.com",
    credentialProfile: "ecom-v1-staging",
    ownerEmail: "qa.user@flocash.local",
    ownerName: "QA User",
    status: "Active",
    createdAt: "20 Dec 2026",
    lastUsed: "08:58",
  },
  {
    id: "mp-qa-v2-sbx",
    name: "Demo Merchant 001",
    service: "ecom-v2",
    environment: "SANDBOX",
    merchantAccount: "DEMO-MER-001",
    credentialProfile: "ecom-v2-sandbox-api",
    ownerEmail: "qa.user@flocash.local",
    ownerName: "QA User",
    status: "Active",
    createdAt: "20 Dec 2026",
    lastUsed: "10:52",
  },
  {
    id: "mp-qa-v2-stage",
    name: "Demo Merchant 001 Staging",
    service: "ecom-v2",
    environment: "STAGING",
    merchantAccount: "DEMO-MER-001",
    credentialProfile: "ecom-v2-staging-api",
    ownerEmail: "qa.user@flocash.local",
    ownerName: "QA User",
    status: "Active",
    createdAt: "20 Dec 2026",
    lastUsed: "09:12",
  },
  {
    id: "mp-qa-v2-sbx-inactive",
    name: "Archived Merchant 002",
    service: "ecom-v2",
    environment: "SANDBOX",
    merchantAccount: "DEMO-MER-002",
    credentialProfile: "ecom-v2-sandbox-archived",
    ownerEmail: "qa.user@flocash.local",
    ownerName: "QA User",
    status: "Inactive",
    createdAt: "12 Dec 2026",
    lastUsed: "—",
  },
  {
    id: "mp-ma-v2-sbx",
    name: "Merchant A Checkout",
    service: "ecom-v2",
    environment: "SANDBOX",
    merchantAccount: "DEMO-MER-011",
    credentialProfile: "merchant-a-ecom-v2-sandbox",
    ownerEmail: "merchant-a@flocash.local",
    ownerName: "Merchant A",
    status: "Active",
    createdAt: "18 Dec 2026",
    lastUsed: "Yesterday",
  },
];

export const accountScopes: AccountScope[] = [
  {
    email: "qa.user@flocash.local",
    name: "QA User",
    role: "QA",
    environments: ["SANDBOX", "STAGING"],
    services: ["ecom-v1", "ecom-v2"],
    features: ["run", "cases", "suites", "manage_own_merchants", "view_reports"],
  },
  {
    email: "qa.admin@flocash.local",
    name: "QA Admin",
    role: "Administrator",
    environments: ["SANDBOX", "STAGING", "SECURE"],
    services: ["ecom-v1", "ecom-v2"],
    features: [
      "manage_environments",
      "manage_system_config",
      "manage_roles",
      "manage_access",
      "view_audit",
    ],
  },
  {
    email: "merchant-a@flocash.local",
    name: "Merchant A",
    role: "Merchant",
    environments: ["SANDBOX"],
    services: ["ecom-v2"],
    features: ["run", "cases", "manage_own_merchants", "view_reports"],
  },
  {
    email: "merchant-b@flocash.local",
    name: "Merchant B",
    role: "Merchant",
    environments: ["SANDBOX"],
    services: ["ecom-v1"],
    features: ["run", "cases", "manage_own_merchants", "view_reports"],
  },
  {
    email: "product.owner@flocash.local",
    name: "Product Owner",
    role: "Product Approver",
    environments: ["SANDBOX", "STAGING"],
    services: ["ecom-v1", "ecom-v2"],
    features: ["approve_access", "view_reports"],
  },
];

export const suites: Suite[] = [
  {
    id: "SUITE-V2-SMOKE",
    name: "Ecom V2 smoke",
    service: "ecom-v2",
    environment: "SANDBOX",
    cases: 12,
    lastStatus: "Incomplete",
    passed: 10,
    failed: 1,
    skipped: 1,
    incomplete: 0,
    lastRun: "10:52",
    schedule: "Manual / CI optional",
  },
  {
    id: "SUITE-V1-SMOKE",
    name: "Ecom V1 checkout smoke",
    service: "ecom-v1",
    environment: "SANDBOX",
    cases: 8,
    lastStatus: "Success",
    passed: 8,
    failed: 0,
    skipped: 0,
    incomplete: 0,
    lastRun: "11:06",
    schedule: "Manual",
  },
  {
    id: "SUITE-V2-STAGE",
    name: "Ecom V2 staging regression",
    service: "ecom-v2",
    environment: "STAGING",
    cases: 12,
    lastStatus: "Success",
    passed: 12,
    failed: 0,
    skipped: 0,
    incomplete: 0,
    lastRun: "09:12",
    schedule: "CI optional",
  },
];

export const systemConfigs: SystemConfig[] = [
  {
    id: "cfg-001",
    environment: "SANDBOX",
    category: "Integration",
    key: "ecom_v1.target_url",
    value: "https://developer.flocash.com/flocash-demo/checkout/create",
    type: "url",
    updatedBy: "QA Admin",
    updatedAt: "22 Dec 2026",
  },
  {
    id: "cfg-002",
    environment: "SANDBOX",
    category: "Integration",
    key: "ecom_v2.api_base_url",
    value: "TBD — Engineering contract",
    type: "url",
    updatedBy: "QA Admin",
    updatedAt: "22 Dec 2026",
  },
  {
    id: "cfg-003",
    environment: "STAGING",
    category: "Integration",
    key: "ecom_v2.api_base_url",
    value: "TBD — Engineering contract",
    type: "url",
    updatedBy: "QA Admin",
    updatedAt: "22 Dec 2026",
  },
  {
    id: "cfg-007",
    environment: "GLOBAL",
    category: "Queue",
    key: "queue.retry_max",
    value: "3",
    type: "integer",
    updatedBy: "Engineering",
    updatedAt: "22 Dec 2026",
  },
  {
    id: "cfg-008",
    environment: "GLOBAL",
    category: "Notifications",
    key: "notifications.completion_channel",
    value: "email",
    type: "string",
    updatedBy: "Product",
    updatedAt: "22 Dec 2026",
  },
];

export const accessRequests: AccessRequest[] = [
  {
    id: "REQ-2201",
    requester: "Merchant B",
    role: "Merchant",
    services: ["Ecom V1"],
    environments: ["SANDBOX"],
    merchants: "DEMO-MER-002",
    requestedAt: "09:58",
    status: "Pending",
  },
  {
    id: "REQ-2200",
    requester: "QA Contractor",
    role: "QA",
    services: ["Ecom V2"],
    environments: ["STAGING"],
    merchants: "DEMO-MER-001",
    requestedAt: "Yesterday",
    status: "Pending",
  },
  {
    id: "REQ-2198",
    requester: "Merchant A",
    role: "Merchant",
    services: ["Ecom V2"],
    environments: ["SANDBOX"],
    merchants: "DEMO-MER-011",
    requestedAt: "18 Dec",
    status: "Approved",
  },
];

export const getAccountScope = (email?: string) =>
  accountScopes.find((scope) => scope.email === email) ?? accountScopes[0];

export const getVisibleMerchants = (ownerEmail: string | undefined, service: string, environment: string) =>
  merchantProfiles.filter(
    (merchant) =>
      merchant.ownerEmail === ownerEmail &&
      merchant.service === service &&
      merchant.environment === environment &&
      merchant.status === "Active",
  );
