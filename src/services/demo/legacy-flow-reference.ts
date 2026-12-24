/**
 * Canonical legacy-flow reference for docs and workflow metadata.
 * The paths are read-only evidence from the sibling flocashwallet repository.
 */
export type LegacyFlowReference = {
  workflowId: string
  flow: string
  entry: string
  hostedScreen: string
  serviceChain: string
  partnerActor: string
  flags: string
  sourceRefs: string[]
}

export const legacyFlowReferences: LegacyFlowReference[] = [
  {
    workflowId: 'ecom-v1-checkout',
    flow: 'Ecom V1 (NONE)',
    entry: '/ecom/ecommerce.do',
    hostedScreen: 'floecommerce JSP (login / review / success / error)',
    serviceChain: 'AcceptRequestController → OrderService.createOrder → PaymentService.guestPayment',
    partnerActor: 'host2host / redirect gateway',
    flags: 'No (default hosted flow)',
    sourceRefs: [
      'floecommerce/src/main/java/com/flocash/controller/AcceptRequestController.java:39 (mapping), :127 (storeOrder), :154-176 (session + payment options)',
      'floecommerce/src/main/webapp/WEB-INF/web.xml:80 (*.do mapping); WEB-INF/view/ecommerce/{login,reviewPayment,success,error}.jsp',
      'floecommerce/src/main/java/com/flocash/controller/EcommerceController.java:457 (review.do), :518 (login.do), :50 (return.do)',
      'fcms/src/com/flocash/rest/services/v2/OrderService.java:255 (createOrder)',
      'fcms/src/com/flocash/rest/services/v2/PaymentService.java:40 (guestPayment)',
    ],
  },
  {
    workflowId: 'ecom-v2-none',
    flow: 'Ecom V2 NONE',
    entry: 'POST /v2/orders',
    hostedScreen: 'None',
    serviceChain: 'OrderService(v2).createOrderV2 → PaymentService(v2).guestPayment',
    partnerActor: 'partner processor (redirect / flohosted)',
    flags: 'isThreeDS=false · isH2H=false',
    sourceRefs: [
      'fcms/src/com/flocash/rest/apis/v2/OrderAPIV2.java:12 (@Path /v2/orders), :15-23 (POST createOrder)',
      'fcms/src/com/flocash/rest/apis/order/v2/CreateOrderV2.java:50 (runs OrderService.createOrder)',
      'fcms/src/com/flocash/rest/services/v2/OrderService.java:255 (createOrder)',
      'fcms/src/com/flocash/rest/services/OrderService.java:352 (createOrderV2 — older package, naming note)',
      'fcms/src/com/flocash/rest/services/v2/PaymentService.java:40 (guestPayment)',
      'fcms/src/com/flocash/partners/PaystackCardProcessor.java:45 (redirect/flohosted when !isThreeDS && !isH2H)',
    ],
  },
  {
    workflowId: 'ecom-v2-h2h',
    flow: 'Ecom V2 H2H',
    entry: 'POST /v2/orders',
    hostedScreen: 'None',
    serviceChain: 'OrderService(v2).createOrderV2 → PaymentService(v2).guestPayment',
    partnerActor: 'com.flocash.partners.* + host2host/*Host2HostImpl',
    flags: 'isH2H=true',
    sourceRefs: [
      'fcms/src/com/flocash/rest/apis/v2/OrderAPIV2.java:12-23 (POST /v2/orders)',
      'fcms/src/com/flocash/rest/services/v2/PaymentService.java:40 (guestPayment)',
      'common/src/com/flocash/partners/PaymentContext.java:74-88 (isThreeDS / isH2H flags)',
      'fcms/src/com/flocash/partners/PaystackCardProcessor.java:149 (HOST2HOST branch)',
      'fcms/src/com/flocash/partners/NedbankProcessor.java:109 (HOST2HOST branch)',
      'fcms/src/com/flocash/partners/MxPlusProcessor.java:103 (HOST2HOST branch)',
      'common/src/com/flocash/host2host/gateway/impl/*Host2HostImpl.java',
    ],
  },
  {
    workflowId: 'ecom-v2-3ds',
    flow: 'Ecom V2 3DS',
    entry: 'POST /v2/orders',
    hostedScreen: 'fcms 3DS challenge (Struts forward)',
    serviceChain: 'ThreedsService / MPIProcessor + guestPayment',
    partnerActor: 'host2host / redirect + ACS',
    flags: 'isThreeDS=true',
    sourceRefs: [
      'fcms/src/com/flocash/rest/apis/v2/OrderAPIV2.java:12-23 (POST /v2/orders)',
      'fcms/src/com/flocash/rest/services/v2/ThreedsService.java:35,66 (3DS service)',
      'fcms/src/com/flocash/mpi/MPIProcessor.java:13-14 (process3DS)',
      'fcms/src/com/flocash/mpi/CyberSourceMPIProcessor.java:46,50 (3DS processor)',
      'fcms/src/com/fmt/actions/hostedpage/PaymentPageAction.java:600 (setThreeDS(true)), :957-964 (3DS history/redirect)',
      'fcms/WebContent/WEB-INF/struts-config.xml:1036-1055 (3DS Struts forwards)',
    ],
  },
]

export function getLegacyFlowReference(workflowId: string) {
  return legacyFlowReferences.find((row) => row.workflowId === workflowId)
}

export const legacyFlowImplementationNotes = [
  'V2 REST routing: OrderAPIV2 declares @Path("/v2/" + RestResource.ORDERS) and POST createOrder delegates to CreateOrderV2. CreateOrderV2 calls com.flocash.rest.services.v2.OrderService.createOrder; a method named createOrderV2 exists in the older com.flocash.rest.services.OrderService at line 352. Keep both names distinct when porting code.',
  '3DS starts in the hosted-page Struts flow: PaymentPageAction sets PaymentContext.setThreeDS(true) at line 600 and uses the PSP/MPI path; Struts forwards live in struts-config.xml around lines 1036-1055.',
  'Legacy source caveat: common/src/com/flocash/partners/PaymentContext.java at lines 82-84 currently returns map.get("THREEDS") from isH2H(); no fcms setH2H(...) call was found in the reviewed source. Confirm this flag mapping with the legacy owner before porting H2H behaviour.',
]
