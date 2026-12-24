export type CheckoutService = 'ecom-v1' | 'ecom-v2'
export type CheckoutFlow = 'HOSTED' | 'NONE' | 'H2H' | '3DS'
export type CheckoutOrderStatus =
  | 'REQUEST'
  | 'REDIRECT'
  | 'PENDING'
  | 'AUTHORIZED'
  | 'SUCCESS'
  | 'ERROR'
  | 'EXPIRED'
  | 'CANCELLED'

export const checkoutOrderStatusMeta: Record<
  CheckoutOrderStatus,
  { code: string; label: string }
> = {
  REQUEST: { code: '0001', label: 'REQUEST' },
  REDIRECT: { code: '0009', label: 'REDIRECT' },
  PENDING: { code: '0004', label: 'PENDING' },
  AUTHORIZED: { code: '0012', label: 'AUTHORIZED' },
  SUCCESS: { code: '0000', label: 'SUCCESS' },
  ERROR: { code: '0003', label: 'ERROR' },
  EXPIRED: { code: '0011', label: 'EXPIRED' },
  CANCELLED: { code: '0002', label: 'CANCELLED' },
}

export const checkoutServiceLabel: Record<CheckoutService, string> = {
  'ecom-v1': 'Ecom V1',
  'ecom-v2': 'Ecom V2',
}

export const checkoutFlowLabel: Record<CheckoutFlow, string> = {
  HOSTED: 'Hosted web',
  NONE: 'NONE',
  H2H: 'H2H',
  '3DS': '3DS',
}

export type CheckoutOrder = {
  id: string
  traceNumber: string
  merchantOrderId: string
  service: CheckoutService
  option?: 'NONE' | 'H2H' | '3DS'
  flow: CheckoutFlow
  environment: string
  merchantName: string
  merchantAccount: string
  amount: number
  currency: string
  productName: string
  quantity: number
  custom: string
  status: CheckoutOrderStatus
  message: string
  payerName: string
  payerEmail: string
  payerMobile: string
  country?: string
  ecomType?: string
  hostedPage?: string
  paymentType?: string
  paymentOption?: string
  partner?: string
  partnerRef?: string
  floCashPartnerRef?: string
  depositId?: string
  isThreeDS?: boolean
  isH2H?: boolean
  runId?: string
  runResult?: string
  reference?: string
  createdAt: string
  createdBy: string
}

const seedOrders: CheckoutOrder[] = [
  {
    id: 'EO-20261224-1001',
    traceNumber: 'TDEMO-1046',
    merchantOrderId: 'V1_20261224_001',
    service: 'ecom-v1',
    flow: 'HOSTED',
    environment: 'SANDBOX',
    merchantName: 'Demo Merchant 001',
    merchantAccount: 'DEMO-MER-001',
    amount: 10,
    currency: 'USD',
    productName: 'Hosted checkout item',
    quantity: 1,
    custom: 'v1-template',
    status: 'SUCCESS',
    message: 'Payment approved and hosted result captured.',
    payerName: 'Test Payer',
    payerEmail: 'qa@flocash.local',
    payerMobile: '+251700000000',
    country: 'ET',
    ecomType: 'OTHER',
    hostedPage: 'success',
    paymentType: 'CARD',
    paymentOption: 'Visa •••• 4242',
    partner: 'Host2Host / redirect gateway',
    partnerRef: 'V1-DEMO-1046',
    floCashPartnerRef: 'FLC-ECOM-1001',
    runId: 'RUN-1046',
    runResult: 'Passed',
    reference: 'V1-DEMO-1046',
    createdAt: '2026-12-24T11:06:00+07:00',
    createdBy: 'QA User',
  },
  {
    id: 'EO-20261224-1002',
    traceNumber: 'TDEMO-1002',
    merchantOrderId: 'V1_20261224_002',
    service: 'ecom-v1',
    flow: 'HOSTED',
    environment: 'SANDBOX',
    merchantName: 'Demo Merchant 001',
    merchantAccount: 'DEMO-MER-001',
    amount: 45.5,
    currency: 'USD',
    productName: 'Hosted checkout item',
    quantity: 1,
    custom: 'v1-review-bank',
    status: 'PENDING',
    message: 'Customer opened hosted review; awaiting confirmation.',
    payerName: 'Amina Bekele',
    payerEmail: 'amina@example.test',
    payerMobile: '+251711000002',
    country: 'ET',
    ecomType: 'OTHER',
    hostedPage: 'review',
    paymentType: 'BANK',
    paymentOption: 'Bank transfer',
    partner: 'Redirect gateway',
    partnerRef: 'BANK-REVIEW-1002',
    floCashPartnerRef: 'FLC-ECOM-1002',
    createdAt: '2026-12-24T10:42:00+07:00',
    createdBy: 'QA User',
  },
  {
    id: 'EO-20261224-1003',
    traceNumber: 'TDEMO-1003',
    merchantOrderId: 'V1_20261224_003',
    service: 'ecom-v1',
    flow: 'HOSTED',
    environment: 'SANDBOX',
    merchantName: 'Demo Merchant 001',
    merchantAccount: 'DEMO-MER-001',
    amount: 75,
    currency: 'EUR',
    productName: 'Hosted checkout item',
    quantity: 1,
    custom: 'v1-decline',
    status: 'ERROR',
    message: 'Issuer declined the card; customer can retry.',
    payerName: 'Samuel Tesfaye',
    payerEmail: 'samuel@example.test',
    payerMobile: '+251711000003',
    country: 'GB',
    ecomType: 'OTHER',
    hostedPage: 'error',
    paymentType: 'CARD',
    paymentOption: 'Mastercard •••• 4444',
    partner: 'Host2Host gateway',
    partnerRef: 'ISS-774102',
    floCashPartnerRef: 'FLC-ECOM-1003',
    createdAt: '2026-12-24T09:35:00+07:00',
    createdBy: 'QA User',
  },
  {
    id: 'EO-20261223-1004',
    traceNumber: 'TDEMO-1004',
    merchantOrderId: 'V1_20261223_004',
    service: 'ecom-v1',
    flow: 'HOSTED',
    environment: 'STAGING',
    merchantName: 'Demo Merchant 001',
    merchantAccount: 'DEMO-MER-001',
    amount: 30,
    currency: 'USD',
    productName: 'Staging access pass',
    quantity: 1,
    custom: 'staging-v1',
    status: 'SUCCESS',
    message: 'Hosted checkout approved in staging.',
    payerName: 'Hana Girma',
    payerEmail: 'hana@example.test',
    payerMobile: '+251711000004',
    country: 'ET',
    ecomType: 'OTHER',
    hostedPage: 'success',
    paymentType: 'MOBILE',
    paymentOption: 'Mobile money',
    partner: 'Redirect gateway',
    partnerRef: 'STG-V1-1004',
    floCashPartnerRef: 'FLC-ECOM-1004',
    createdAt: '2026-12-23T16:20:00+07:00',
    createdBy: 'QA User',
  },
  {
    id: 'EO-20261224-1005',
    traceNumber: 'TDEMO-1039',
    merchantOrderId: 'V1_20261224_005',
    service: 'ecom-v1',
    flow: 'HOSTED',
    environment: 'SANDBOX',
    merchantName: 'Demo Merchant 001',
    merchantAccount: 'DEMO-MER-001',
    amount: 12,
    currency: 'USD',
    productName: 'Hosted checkout item',
    quantity: 1,
    custom: 'v1-browser-failure',
    status: 'REQUEST',
    message: 'Order created; Playwright could not find the submit control.',
    payerName: 'Test Payer',
    payerEmail: 'qa@flocash.local',
    payerMobile: '+251700000000',
    country: 'ET',
    ecomType: 'OTHER',
    hostedPage: 'review',
    paymentType: 'CARD',
    paymentOption: 'Visa •••• 4242',
    partner: 'Host2Host / redirect gateway',
    floCashPartnerRef: 'FLC-ECOM-1005',
    runId: 'RUN-1039',
    runResult: 'Tool error',
    createdAt: '2026-12-24T08:40:00+07:00',
    createdBy: 'QA User',
  },
  {
    id: 'EO-20261224-2001',
    traceNumber: 'TDEMO-2001',
    merchantOrderId: 'ORD-V2-STAGE-042',
    service: 'ecom-v2',
    option: 'NONE',
    flow: 'NONE',
    environment: 'STAGING',
    merchantName: 'Demo Merchant 001',
    merchantAccount: 'DEMO-MER-001',
    amount: 25,
    currency: 'USD',
    productName: 'NONE standard order',
    quantity: 1,
    custom: 'v2-none-stage',
    status: 'SUCCESS',
    message: 'Partner processor approved the checkout.',
    payerName: 'Test Payer',
    payerEmail: 'qa@flocash.local',
    payerMobile: '+251700000000',
    partner: 'Partner processor · redirect',
    partnerRef: 'PR-8293017',
    floCashPartnerRef: 'FLC-8293017',
    depositId: 'DEP-8293017',
    isThreeDS: false,
    isH2H: false,
    runId: 'RUN-1042',
    runResult: 'Passed',
    reference: 'FLC-8293017',
    createdAt: '2026-12-24T09:12:00+07:00',
    createdBy: 'QA User',
  },
  {
    id: 'EO-20261224-2002',
    traceNumber: 'TDEMO-2002',
    merchantOrderId: 'ORD-20261224-001',
    service: 'ecom-v2',
    option: 'NONE',
    flow: 'NONE',
    environment: 'SANDBOX',
    merchantName: 'Demo Merchant 001',
    merchantAccount: 'DEMO-MER-001',
    amount: 25,
    currency: 'USD',
    productName: 'NONE standard order',
    quantity: 1,
    custom: 'v2-none-template',
    status: 'SUCCESS',
    message: 'Partner processor approved the checkout.',
    payerName: 'Test Payer',
    payerEmail: 'qa@flocash.local',
    payerMobile: '+251700000000',
    partner: 'Partner processor · flohosted',
    partnerRef: 'PR-8294050',
    floCashPartnerRef: 'FLC-8294050',
    depositId: 'DEP-8294050',
    isThreeDS: false,
    isH2H: false,
    createdAt: '2026-12-24T08:55:00+07:00',
    createdBy: 'QA User',
  },
  {
    id: 'EO-20261224-2003',
    traceNumber: 'TDEMO-1043',
    merchantOrderId: 'ORD-20261224-003',
    service: 'ecom-v2',
    option: 'NONE',
    flow: 'NONE',
    environment: 'SANDBOX',
    merchantName: 'Demo Merchant 001',
    merchantAccount: 'DEMO-MER-001',
    amount: 25,
    currency: 'USD',
    productName: 'NONE standard order',
    quantity: 1,
    custom: 'v2-timeout',
    status: 'REQUEST',
    message: 'Order created; worker timed out before a provider response.',
    payerName: 'Test Payer',
    payerEmail: 'qa@flocash.local',
    payerMobile: '+251700000000',
    partner: 'Partner processor · redirect',
    depositId: 'DEP-8294043',
    isThreeDS: false,
    isH2H: false,
    runId: 'RUN-1043',
    runResult: 'Incomplete',
    createdAt: '2026-12-24T09:30:00+07:00',
    createdBy: 'QA User',
  },
  {
    id: 'EO-20261224-2004',
    traceNumber: 'TDEMO-1040',
    merchantOrderId: 'ORD-20261224-004',
    service: 'ecom-v2',
    option: 'NONE',
    flow: 'NONE',
    environment: 'SANDBOX',
    merchantName: 'Demo Merchant 001',
    merchantAccount: 'DEMO-MER-001',
    amount: 120,
    currency: 'EUR',
    productName: 'NONE standard order',
    quantity: 1,
    custom: 'v2-ambiguous',
    status: 'PENDING',
    message: 'Provider outcome ambiguous; manual reconciliation required.',
    payerName: 'Test Payer',
    payerEmail: 'qa@flocash.local',
    payerMobile: '+251700000000',
    partner: 'Partner processor · redirect',
    depositId: 'DEP-8294040',
    isThreeDS: false,
    isH2H: false,
    runId: 'RUN-1040',
    runResult: 'Unknown',
    createdAt: '2026-12-24T09:02:00+07:00',
    createdBy: 'QA User',
  },
  {
    id: 'EO-20261224-2005',
    traceNumber: 'TDEMO-2005',
    merchantOrderId: 'ORD-20261224-005',
    service: 'ecom-v2',
    option: 'H2H',
    flow: 'H2H',
    environment: 'SANDBOX',
    merchantName: 'Demo Merchant 001',
    merchantAccount: 'DEMO-MER-001',
    amount: 88,
    currency: 'USD',
    productName: 'Host-to-Host order',
    quantity: 1,
    custom: 'v2-h2h-approved',
    status: 'SUCCESS',
    message: 'Host2Host auth/capture approved.',
    payerName: 'Test Payer',
    payerEmail: 'qa@flocash.local',
    payerMobile: '+251700000000',
    partner: 'Nedbank H2H Gateway',
    partnerRef: 'H2H-778120',
    floCashPartnerRef: 'FLC-H2H-4055',
    depositId: 'DEP-8294055',
    isThreeDS: false,
    isH2H: true,
    createdAt: '2026-12-24T08:55:00+07:00',
    createdBy: 'QA User',
  },
  {
    id: 'EO-20261224-2006',
    traceNumber: 'TDEMO-2006',
    merchantOrderId: 'ORD-20261224-006',
    service: 'ecom-v2',
    option: 'H2H',
    flow: 'H2H',
    environment: 'SANDBOX',
    merchantName: 'Demo Merchant 001',
    merchantAccount: 'DEMO-MER-001',
    amount: 65.25,
    currency: 'USD',
    productName: 'Host-to-Host order',
    quantity: 1,
    custom: 'v2-h2h-declined',
    status: 'ERROR',
    message: 'Host2Host declined: insufficient funds.',
    payerName: 'Test Payer',
    payerEmail: 'qa@flocash.local',
    payerMobile: '+251700000000',
    partner: 'Paystack H2H Gateway',
    partnerRef: 'H2H-778121',
    floCashPartnerRef: 'FLC-H2H-4056',
    depositId: 'DEP-8294056',
    isThreeDS: false,
    isH2H: true,
    createdAt: '2026-12-24T08:40:00+07:00',
    createdBy: 'QA User',
  },
  {
    id: 'EO-20261224-2007',
    traceNumber: 'TDEMO-1045',
    merchantOrderId: 'ORD-20261224-007',
    service: 'ecom-v2',
    option: '3DS',
    flow: '3DS',
    environment: 'SANDBOX',
    merchantName: 'Demo Merchant 001',
    merchantAccount: 'DEMO-MER-001',
    amount: 18.5,
    currency: 'USD',
    productName: '3-D Secure order',
    quantity: 1,
    custom: 'v2-3ds-template',
    status: 'PENDING',
    message: '3DS challenge opened; awaiting ACS callback.',
    payerName: 'Test Payer',
    payerEmail: 'qa@flocash.local',
    payerMobile: '+251700000000',
    hostedPage: '3ds-challenge',
    partner: 'CyberSource MPI · ACS',
    partnerRef: '3DS-8293099',
    floCashPartnerRef: 'FLC-8293099',
    depositId: 'DEP-8293099',
    isThreeDS: true,
    isH2H: false,
    runId: 'RUN-1045',
    runResult: 'Pending',
    reference: 'FLC-8293099',
    createdAt: '2026-12-24T10:52:00+07:00',
    createdBy: 'QA User',
  },
  {
    id: 'EO-20261223-2008',
    traceNumber: 'TDEMO-2008',
    merchantOrderId: 'ORD-20261223-008',
    service: 'ecom-v2',
    option: '3DS',
    flow: '3DS',
    environment: 'SANDBOX',
    merchantName: 'Demo Merchant 001',
    merchantAccount: 'DEMO-MER-001',
    amount: 57,
    currency: 'EUR',
    productName: '3-D Secure order',
    quantity: 1,
    custom: 'v2-3ds-authenticated',
    status: 'SUCCESS',
    message: '3DS authenticated; payment approved.',
    payerName: 'Test Payer',
    payerEmail: 'qa@flocash.local',
    payerMobile: '+251700000000',
    hostedPage: 'success',
    partner: 'CyberSource MPI · ACS',
    partnerRef: '3DS-8294058',
    floCashPartnerRef: 'FLC-8294058',
    depositId: 'DEP-8294058',
    isThreeDS: true,
    isH2H: false,
    createdAt: '2026-12-23T08:22:00+07:00',
    createdBy: 'QA User',
  },
]

/** Mutable in-memory demo store; reads/writes go through the checkout-orders feature API. */
export const checkoutOrders: CheckoutOrder[] = structuredClone(seedOrders)

export type RecordCheckoutOrderInput = {
  productId: string
  option?: string
  environment: string
  merchantName?: string
  merchantAccount?: string
  amountLabel: string
  currency?: string
  quantity?: number
  orderId: string
  custom?: string
  productName?: string
  payer?: {
    firstName?: string
    lastName?: string
    mobile?: string
    email?: string
  }
  reference?: string
  resultClass: string
  workflowSteps?: Array<{ id: string; status: string }>
  runId?: string
  createdBy?: string
}

export function recordCheckoutOrderFromRun(input: RecordCheckoutOrderInput) {
  const orderStepId = input.productId === 'ecom-v1' ? 'v1-create-order' : 'v2-create-order'
  const orderWasCreated = input.workflowSteps?.some(
    (step) => step.id === orderStepId && step.status === 'passed'
  )
  if (!orderWasCreated) return undefined

  const existingIds = checkoutOrders.map((order) => Number(order.id.match(/(\d+)$/)?.[1] ?? 0))
  const sequence = Math.max(9000, ...existingIds) + 1
  const isWeb = input.productId === 'ecom-v1'
  const option = isWeb ? undefined : (input.option as 'NONE' | 'H2H' | '3DS' | undefined)
  const flow: CheckoutFlow = isWeb ? 'HOSTED' : (option ?? 'NONE')
  const amountParts = input.amountLabel.trim().split(/\s+/)
  const amount = Number(amountParts.slice(1).join(' ')) || 0
  const currency = input.currency || amountParts[0] || 'USD'
  const status: CheckoutOrderStatus =
    input.resultClass === 'Passed'
      ? 'SUCCESS'
      : input.resultClass === 'Pending'
        ? 'PENDING'
        : input.resultClass === 'Failed'
          ? 'ERROR'
          : 'REQUEST'
  const reference =
    input.reference && input.reference !== '—' ? input.reference : undefined
  const flowOptionLabel =
    flow === 'HOSTED' ? 'Host2Host / redirect gateway' : undefined
  const partner =
    flow === 'NONE'
      ? 'Partner processor · redirect/flohosted'
      : flow === 'H2H'
        ? 'Host2HostImpl'
        : flow === '3DS'
          ? 'ThreedsService / MPIProcessor · ACS'
          : flowOptionLabel
  const message =
    status === 'SUCCESS'
      ? flow === 'H2H'
        ? 'Host2Host auth/capture approved.'
        : flow === '3DS'
          ? '3DS authenticated; payment approved.'
          : flow === 'HOSTED'
            ? 'Payment approved and hosted result captured.'
            : 'Partner processor approved the checkout.'
      : status === 'PENDING'
        ? flow === '3DS'
          ? '3DS challenge opened; awaiting ACS callback.'
          : 'Payment is pending provider confirmation.'
        : status === 'ERROR'
          ? 'Checkout failed after order creation.'
          : 'Order created; awaiting the next checkout action.'
  const hostedPage =
    flow === 'HOSTED'
      ? status === 'SUCCESS'
        ? 'success'
        : status === 'PENDING'
          ? 'review'
          : status === 'ERROR'
            ? 'error'
            : 'review'
      : flow === '3DS'
        ? status === 'PENDING'
          ? '3ds-challenge'
          : 'success'
        : undefined
  const id = `EO-${new Date().toISOString().slice(0, 10).replace(/-/g, '')}-${sequence}`
  const order: CheckoutOrder = {
    id,
    traceNumber: `TDEMO-${sequence}`,
    merchantOrderId: input.orderId,
    service: input.productId as CheckoutService,
    option,
    flow,
    environment: input.environment,
    merchantName: input.merchantName || input.merchantAccount || 'Demo merchant',
    merchantAccount: input.merchantAccount || 'DEMO-MER-001',
    amount,
    currency,
    productName: input.productName || 'Checkout order',
    quantity: input.quantity ?? 1,
    custom: input.custom || '—',
    status,
    message,
    payerName: [input.payer?.firstName, input.payer?.lastName].filter(Boolean).join(' ') || 'Test Payer',
    payerEmail: input.payer?.email || 'qa@flocash.local',
    payerMobile: input.payer?.mobile || '+251700000000',
    country: isWeb ? 'ET' : undefined,
    ecomType: isWeb ? 'OTHER' : undefined,
    hostedPage,
    paymentType: isWeb ? 'CARD' : undefined,
    paymentOption: isWeb ? 'Visa •••• 4242' : undefined,
    partner,
    partnerRef: reference,
    floCashPartnerRef: reference || `FLC-ECOM-${sequence}`,
    depositId: isWeb ? undefined : `DEP-${sequence}`,
    isThreeDS: flow === '3DS',
    isH2H: flow === 'H2H',
    runId: input.runId,
    runResult: input.resultClass,
    reference,
    createdAt: new Date().toISOString(),
    createdBy: input.createdBy || 'QA User',
  }
  checkoutOrders.unshift(order)
  return order
}
