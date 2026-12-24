import { getLegacyFlowReference, type LegacyFlowReference } from './legacy-flow-reference'

export const workflowOptions = ['NONE', 'H2H', '3DS'] as const
export type WorkflowOption = (typeof workflowOptions)[number]

export type StepKind = 'start' | 'action' | 'decision' | 'adapter' | 'evaluate' | 'terminal'
export type StepStatus = 'pending' | 'running' | 'passed' | 'failed' | 'skipped'
export type WorkflowStepResultStatus = Exclude<StepStatus, 'running'>

export type WorkflowStep = {
  id: string
  label: string
  sublabel?: string
  kind: StepKind
  description: string
  runLog: string
  failLog?: string
  x: number
  y: number
}

export type WorkflowEdgeDef = {
  id: string
  source: string
  target: string
  label?: string
  variant?: 'main' | 'success' | 'failure'
}

export type WorkflowDef = {
  id: string
  name: string
  productId: string
  /** Ecom V1 has one hosted flow; only Ecom V2 has NONE/H2H/3DS variants. */
  option?: WorkflowOption
  steps: WorkflowStep[]
  edges: WorkflowEdgeDef[]
  order: string[]
  branch: { decision: string; success: string; failure: string }
}

export type WorkflowRecord = WorkflowDef & {
  description: string
  updatedAt: string
  legacy?: LegacyFlowReference
}

export type WorkflowSnapshotStep = {
  id: string
  label: string
  sublabel?: string
  kind: StepKind
  status: WorkflowStepResultStatus
  message: string
}

export type WorkflowSnapshot = {
  workflowId: string
  workflowName: string
  steps: WorkflowSnapshotStep[]
}

export type WorkflowSnapshotInput = {
  resultClass: string
  expected?: string
  actual?: string
  reference?: string
  failureStepId?: string
}

export const workflowProducts = [
  { id: 'ecom-v1', label: 'Ecom V1 (hosted web)' },
  { id: 'ecom-v2', label: 'Ecom V2 (REST)' },
]

const X_GAP = 225
const Y_GAP = 165
const PER_ROW = 5

function mk(
  id: string,
  label: string,
  sublabel: string,
  kind: StepKind,
  description: string,
  runLog: string,
  failLog?: string,
): Omit<WorkflowStep, 'x' | 'y'> {
  return { id, label, sublabel, kind, description, runLog, failLog }
}

/** Serpentine layout keeps every workflow readable without a long single-row strip. */
function place(rows: Array<Omit<WorkflowStep, 'x' | 'y'>>, perRow = PER_ROW): WorkflowStep[] {
  return rows.map((row, index) => {
    const rowIndex = Math.floor(index / perRow)
    const column = index % perRow
    const x = (rowIndex % 2 === 0 ? column : perRow - 1 - column) * X_GAP
    const y = rowIndex * Y_GAP
    return { ...row, x, y }
  })
}

function edge(
  id: string,
  source: string,
  target: string,
  label?: string,
  variant: WorkflowEdgeDef['variant'] = 'main',
): WorkflowEdgeDef {
  return { id, source, target, label, variant }
}

function connect(
  rows: WorkflowStep[],
  order: string[],
  branch: WorkflowDef['branch'],
  labels: { success?: string; failure?: string } = {},
): WorkflowEdgeDef[] {
  const edges: WorkflowEdgeDef[] = []
  for (let i = 0; i < order.length - 1; i += 1) {
    const source = order[i]
    const target = order[i + 1]
    const isSuccessEdge = source === branch.decision && target === branch.success
    edges.push(
      edge(
        `e-${source}-${target}`,
        source,
        target,
        isSuccessEdge ? labels.success : undefined,
        isSuccessEdge ? 'success' : 'main',
      ),
    )
  }
  if (branch.decision && branch.failure) {
    const failure = rows.find((step) => step.id === branch.failure)
    if (failure) {
      edges.push(edge(`e-${branch.decision}-${branch.failure}`, branch.decision, branch.failure, labels.failure, 'failure'))
    }
  }
  return edges
}

function buildV1Workflow(): WorkflowDef {
  const rows = [
    mk('v1-accept-request', 'Accept hosted request', '/ecom/ecommerce.do · AcceptRequestController', 'action', 'AcceptRequestController receives /ecom/ecommerce.do, binds EcommerceForm and validates the hosted request; invalid input redirects to /invalid.do.', 'Hosted request accepted by AcceptRequestController.', 'Hosted validation failed; the request is redirected to /invalid.do.'),
    mk('v1-create-order', 'Create order', 'OrderService.createOrder · storeOrder', 'action', 'AcceptRequestController calls storeOrder → OrderService.createOrder, then keeps the returned order and tracking number in session.', 'Ecommerce order created; tracking stored in session.'),
    mk('v1-hosted-checkout', 'Open hosted checkout', 'floecommerce JSP · login / review / success / error', 'action', 'Open the floecommerce hosted JSP flow, load payment options for the buyer and submit the CSRF checkout form.', 'Hosted floecommerce checkout opened and submitted.'),
    mk('v1-guest-payment', 'Guest payment', 'PaymentService.guestPayment', 'action', 'PaymentService.guestPayment checks allowed order status, locks traceNumber and applies fee, tariff and limits.', 'PaymentService.guestPayment completed checks and locked traceNumber.'),
    mk('v1-partner-gateway', 'Partner gateway', 'host2host / redirect gateway', 'action', 'Route the payment through the host2host or redirect gateway partner and capture the returned status and reference.', 'host2host/redirect gateway returned a payment status.'),
  ]
  const placed = place(rows)
  const main = placed.map((step) => step.id)
  const branch = { decision: '', success: '', failure: '' }
  return {
    id: 'ecom-v1-checkout',
    name: 'Ecom V1 checkout',
    productId: 'ecom-v1',
    steps: placed,
    edges: connect(placed, main, branch),
    order: main,
    branch,
  }
}

function buildV2Workflow(option: WorkflowOption): WorkflowDef {
  const flags =
    option === 'NONE'
      ? 'isThreeDS=false · isH2H=false'
      : option === 'H2H'
        ? 'isH2H=true'
        : 'isThreeDS=true'
  const rows = [
    mk('v2-post-orders', 'POST /v2/orders', 'OrderAPIV2 · CreateOrderV2', 'action', 'OrderAPIV2 receives POST /v2/orders and dispatches CreateOrderV2 for every Ecom V2 variant.', 'POST /v2/orders accepted by OrderAPIV2; CreateOrderV2 dispatched.'),
    mk('v2-create-order', 'Create order', 'OrderService(v2).createOrderV2', 'action', 'OrderService(v2) validates merchant, currency, payer country and amount, then creates EcommerceOrder with its Init history.', 'Ecom V2 order created; status REQUEST with Init history.'),
    mk('v2-guest-payment', 'Guest payment', 'PaymentService(v2).guestPayment', 'action', `PaymentService(v2).guestPayment checks allowed order status, locks traceNumber and applies fee, tariff and limits. Flags: ${flags}.`, `PaymentService(v2).guestPayment prepared the payment with ${flags}.`),
  ]

  if (option === 'NONE') {
    rows.push(
      mk('v2-partner-none', 'Partner processor', 'redirect / flohosted gateway', 'action', 'With isThreeDS=false and isH2H=false, com.flocash.partners.* routes to the normal partner processor on the redirect/flohosted gateway path.', 'Partner processor returned a redirect/flohosted outcome.'),
    )
  } else if (option === 'H2H') {
    rows.push(
      mk('v2-h2h-gateway', 'Host2Host partner', 'com.flocash.partners.* → *Host2HostImpl', 'action', 'With isH2H=true, com.flocash.partners.* selects the HOST2HOST path through a host2host/*Host2HostImpl gateway for auth/capture.', 'Host2Host partner gateway completed auth/capture and returned an outcome.'),
    )
  } else {
    rows.push(
      mk('v2-3ds-authenticate', '3DS authentication', 'fcms Struts · ThreedsService / MPIProcessor', 'action', 'With isThreeDS=true, fcms forwards the challenge through ThreedsService / MPIProcessor (e.g. CyberSourceMPIProcessor.process3DS) to the ACS.', '3DS challenge forwarded through fcms Struts to the ACS.', '3DS authentication is pending or failed; awaiting the issuer callback.'),
      mk('v2-3ds-gateway', 'Partner gateway', 'host2host / redirect + ACS', 'action', 'After 3DS authentication, route through the host2host/redirect gateway using the ACS result.', 'host2host/redirect gateway returned a payment status after 3DS authentication.'),
    )
  }

  const placed = place(rows)
  const main = placed.map((step) => step.id)
  const branch = { decision: '', success: '', failure: '' }
  return {
    id: `ecom-v2-${option.toLowerCase()}`,
    name: `Ecom V2 checkout · ${option}`,
    productId: 'ecom-v2',
    option,
    steps: placed,
    edges: connect(placed, main, branch),
    order: main,
    branch,
  }
}

export function createBlankWorkflow(name: string, productId: string, option?: WorkflowOption): WorkflowRecord {
  const start: WorkflowStep = {
    id: 'start',
    label: 'Start',
    sublabel: `${productId}${option ? ` · ${option}` : ''}`,
    kind: 'start',
    description: 'Entry point for this workflow.',
    runLog: 'Workflow started.',
    x: 0,
    y: 0,
  }
  return {
    id: `wf-${Date.now()}`,
    name,
    productId,
    option: productId === 'ecom-v2' ? (option ?? 'NONE') : undefined,
    description: 'Custom workflow (draft).',
    updatedAt: 'Just now',
    steps: [start],
    edges: [],
    order: ['start'],
    branch: { decision: '', success: '', failure: '' },
  }
}

const workflowCatalog: WorkflowRecord[] = [
  {
    ...buildV1Workflow(),
    description: 'Ecom V1 (NONE): /ecom/ecommerce.do → AcceptRequestController → OrderService.createOrder → floecommerce JSPs (login/review/success/error) → PaymentService.guestPayment → host2host/redirect gateway. No 3DS/H2H option variant.',
    updatedAt: '24 Dec 2026',
    legacy: getLegacyFlowReference('ecom-v1-checkout'),
  },
  ...workflowOptions.map((option) => ({
    ...buildV2Workflow(option),
    description:
      option === 'NONE'
        ? 'Ecom V2 NONE: POST /v2/orders → OrderService(v2).createOrderV2 → PaymentService(v2).guestPayment → partner processor (redirect/flohosted); isThreeDS=false, isH2H=false.'
        : option === 'H2H'
          ? 'Ecom V2 H2H: POST /v2/orders → OrderService(v2).createOrderV2 → PaymentService(v2).guestPayment → com.flocash.partners.* + host2host/*Host2HostImpl; isH2H=true.'
          : 'Ecom V2 3DS: POST /v2/orders → ThreedsService / MPIProcessor + guestPayment → host2host/redirect + ACS; fcms Struts 3DS challenge; isThreeDS=true.',
    updatedAt: '24 Dec 2026',
    legacy: getLegacyFlowReference(`ecom-v2-${option.toLowerCase()}`),
  })),
]

/** Mutable in-memory demo store; mutations go through the workflows feature API. */
export const workflows: WorkflowRecord[] = structuredClone(workflowCatalog)

export function getWorkflow(id: string): WorkflowRecord | undefined {
  return workflows.find((workflow) => workflow.id === id)
}

/**
 * Build a point-in-time workflow snapshot for a result. This helper only reads the
 * workflow definition, so it can also reconstruct snapshots for older demo runs.
 */
export function buildWorkflowSnapshot(workflow: WorkflowDef, input: WorkflowSnapshotInput): WorkflowSnapshot {
  const mainSteps = workflow.order
    .map((id) => workflow.steps.find((step) => step.id === id))
    .filter((step): step is WorkflowStep => Boolean(step))
  const toSnapshotStep = (
    step: WorkflowStep,
    status: WorkflowStepResultStatus,
    message: string,
  ): WorkflowSnapshotStep => ({
    id: step.id,
    label: step.label,
    sublabel: step.sublabel,
    kind: step.kind,
    status,
    message,
  })

  if (input.resultClass === 'Passed') {
    return {
      workflowId: workflow.id,
      workflowName: workflow.name,
      steps: mainSteps.map((step, index) =>
        toSnapshotStep(
          step,
          'passed',
          index === mainSteps.length - 1 && input.reference
            ? `${step.runLog} Reference ${input.reference}.`
            : step.runLog,
        ),
      ),
    }
  }

  if (input.resultClass === 'Failed' || input.resultClass === 'Unknown' || input.resultClass === 'Tool error') {
    const failedStepId =
      input.failureStepId ||
      workflow.branch.decision ||
      mainSteps.find((step) => step.kind === 'evaluate')?.id ||
      mainSteps[mainSteps.length - 1]?.id
    const failedIndex = mainSteps.findIndex((step) => step.id === failedStepId)
    const index = failedIndex === -1 ? mainSteps.length - 1 : failedIndex
    const failureBranch =
      workflow.branch.decision === failedStepId
        ? workflow.steps.find((step) => step.id === workflow.branch.failure)
        : undefined
    const result: WorkflowSnapshotStep[] = []
    mainSteps.forEach((step, stepIndex) => {
      if (stepIndex < index) {
        result.push(toSnapshotStep(step, 'passed', step.runLog))
      } else if (stepIndex === index) {
        result.push(
          toSnapshotStep(
            step,
            'failed',
            step.failLog ||
              (input.expected && input.actual
                ? `Expected ${input.expected}, but the run ended with ${input.actual}.`
                : `Failed at ${step.label}.`),
          ),
        )
        if (failureBranch) {
          result.push(toSnapshotStep(failureBranch, 'failed', failureBranch.runLog))
        }
      } else {
        result.push(toSnapshotStep(step, 'skipped', 'Not reached because an earlier workflow step failed.'))
      }
    })
    return { workflowId: workflow.id, workflowName: workflow.name, steps: result }
  }

  // Pending / Incomplete / Skipped runs stop at a decision or the last executed step.
  const decisionStep = workflow.branch.decision
    ? mainSteps.findIndex((step) => step.id === workflow.branch.decision)
    : -1
  const holdIndex =
    decisionStep >= 0 ? decisionStep : Math.max(0, mainSteps.length - (input.resultClass === 'Skipped' ? 1 : 2))
  return {
    workflowId: workflow.id,
    workflowName: workflow.name,
    steps: mainSteps.map((step, index) => {
      if (index < holdIndex) return toSnapshotStep(step, 'passed', step.runLog)
      if (index === holdIndex) {
        return toSnapshotStep(
          step,
          'pending',
          input.resultClass === 'Skipped'
            ? 'Step was skipped by scope or capability.'
            : step.failLog || 'Run ended before this step completed.',
        )
      }
      return toSnapshotStep(step, 'skipped', 'Not reached because the run is not final.')
    }),
  }
}
