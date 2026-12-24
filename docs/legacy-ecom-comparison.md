# Legacy e-commerce comparison and suite coverage

Reference repositories (read-only during this review):

- `E:\flocash\source code\flocashwallet\floecommerce` — Ecom V1 hosted browser checkout.
- `E:\flocash\source code\flocashwallet\ecomv2` — Ecom V2 client/DTO library.
- `E:\flocash\source code\flocashwallet\fcms` and `common` — shared REST/order/payment services and gateway integrations.

## Findings from the legacy code

### Ecom V1 — hosted checkout

- `floecommerce` is a Spring MVC/JSP web application. `EcommerceForm` carries the hosted checkout contract: merchant, order ID, item name/price, quantity, currency, amount, custom, customer account, return/cancel/notify URLs, buyer name/address/city/state/postal code/email/mobile, country, payment option, availability time, signature/hash and ecom type.
- `AcceptRequestController` stores the buyer fields and payment option in the HTTP session. It resolves the available payment methods from the REST ecommerce service and groups them into cards, bank, mobile, bitpay and key-in card options before continuing the payment flow.
- The V1 flow therefore depends on the hosted page plus session/CSRF/JavaScript amount calculation and a browser redirect. It is not a pure REST form.

### Ecom V2 — REST checkout and payment options

- The legacy `ecomv2` module is a client/DTO library. Its `Request` groups `order`, `merchant`, `deposit`, `payer`, `payOption` and `cardInfo`. `OrderInfoV13` carries order fields plus `threeDS`, `payer`, URLs, status, OTP, payment channel, available time, approve code and card info.
- `CardInfo` includes card holder, number, expiry, CVV, token/mask, generate/store card flags, card encryption algorithms (`RSA`, `RSA1_5`, `TOKEN`, `NONE`) and a nested `ThreeDSInfo`.
- The legacy source reviewed here does **not** contain a literal three-value `NONE | H2H | 3DS` payment-option enum. It models the selected `payOption` as a `PaymentMethodInfo` and 3DS as separate `threeDS`/`ThreeDSInfo` data. The current demo uses the `payment_option` dictionary values NONE, H2H and 3DS as the three business suite variants, as requested.
- The wider `fcms` V2 service layer handles more than initial checkout: payment, capture/refund/query, callbacks and notifications. The demo only simulates the initial checkout decision.

## Current demo versus legacy

| Area | Legacy | Current demo |
| --- | --- | --- |
| Ecom V1 entry | Hosted JSP form, browser redirect, CSRF and JS amount calculation | Ecom V1 web tab with Playwright-style flow and simulated result |
| Ecom V2 entry | REST/API request through `Request` DTOs and `fcms` order services | Ecom V2 REST tab with option NONE, H2H or 3DS |
| V1 fields | Full hosted-form contract including URLs, signature/hash, address, payment option and availability | Environment, merchant, order, custom, currency, product, price, quantity, payer name/mobile/email and saved case |
| V2 fields | Order + merchant + payer + pay option + card/encryption/3DS + callback/status data | Environment, merchant, option, order, custom, currency, product, price, quantity, payer subset and saved case |
| Payment options | V1 options from partner list; V2 `payOption` plus `threeDS` data | Dictionary-driven NONE, H2H, 3DS; 3DS simulation opens PENDING |
| Result handling | Partner/gateway outcome and notification flow | In-memory simulated run, assertions, evidence and detail sheet |
| Not modelled yet | Signing/encryption, real gateway response, refund/capture/query, webhooks, retry loops | Future integration work; the demo never calls a live API |

## Suite templates created for the demo

| Shared template | Service | Option | Default case |
| --- | --- | --- | --- |
| Ecom V1 · Hosted checkout | Ecom V1 | Hosted web | `TC-V1-014` — Ecom V1 checkout — web success |
| Ecom V2 · NONE checkout | Ecom V2 | NONE | `TC-V2-016` — Ecom V2 REST checkout — NONE success |
| Ecom V2 · H2H checkout | Ecom V2 | H2H | `TC-V2-017` — Ecom V2 REST checkout — H2H success |
| Ecom V2 · 3DS challenge | Ecom V2 | 3DS | `TC-V2-015` — Ecom V2 REST checkout — 3DS challenge |

The three Ecom V2 options are intentionally separate suites because they have different expectations: NONE and H2H expect SUCCESS, while 3DS opens a challenge and is classified PENDING/not passed.

## Template reuse design

- Shared templates are code-seeded and visible to every signed-in member.
- **Save as template** in New run captures the current inputs and default case into a private custom template owned by the signed-in email.
- Custom templates are stored in `localStorage` key `flocash-demo.suite-templates.v1`, keyed by owner email. They survive reload, are hidden from other users and can be cloned or deleted by their owner.
- The Test suites table supports filtering by scope, service and option, search and pagination.
- Selecting **Use** (or the template picker in New run) only pre-fills the run form. The tester can edit every field and must still choose **Review & run**.

## Workflow graphs and result snapshots

The canonical four-row reference now lives in `src/services/demo/legacy-flow-reference.ts`; About and Wiki render it through `src/components/docs/legacy-flow-reference.tsx`.

| Flow | Entry | Hosted screen | Main service | Partner actor | 3DS / H2H |
| --- | --- | --- | --- | --- | --- |
| Ecom V1 (NONE) | `/ecom/ecommerce.do` | floecommerce JSP (login/review/success/error) | `AcceptRequestController → OrderService.createOrder → PaymentService.guestPayment` | host2host/redirect gateway | none — single default hosted flow |
| Ecom V2 NONE | `POST /v2/orders` | none | `OrderService(v2).createOrderV2 → PaymentService(v2).guestPayment` | partner processor (redirect/flohosted) | `isThreeDS=false, isH2H=false` |
| Ecom V2 H2H | `POST /v2/orders` | none | `OrderService(v2).createOrderV2 → PaymentService(v2).guestPayment` | `com.flocash.partners.*` + `host2host/*Host2HostImpl` | `isH2H=true` |
| Ecom V2 3DS | `POST /v2/orders` | fcms 3DS challenge (Struts forward) | `ThreedsService / MPIProcessor + guestPayment` | host2host/redirect + ACS | `isThreeDS=true` |

- `ecom-v1-checkout` is the only Ecom V1 graph and has **5 action blocks**: `Accept hosted request` → `Create order` → `Open hosted checkout` → `Guest payment` → `Partner gateway`. There are no `Ecom V1 checkout · NONE/H2H/3DS` variants.
- `ecom-v2-none` has **4 action blocks**: `POST /v2/orders` → `Create order` → `Guest payment` → `Partner processor` (redirect/flohosted, both flags false).
- `ecom-v2-h2h` has **4 action blocks**: `POST /v2/orders` → `Create order` → `Guest payment` → `Host2Host partner` (`com.flocash.partners.*` selects a `*Host2HostImpl` when `isH2H=true`).
- `ecom-v2-3ds` has **5 action blocks**: `POST /v2/orders` → `Create order` → `Guest payment` → `3DS authentication` (fcms Struts, `ThreedsService / MPIProcessor`) → `Partner gateway` (`host2host/redirect + ACS`, `isThreeDS=true`).
- Test cases carry `workflowId`; `createSimulatedRun` takes a point-in-time workflow snapshot. **View result** opens the full page `/runs/$runId` (the old `?run=` deep link redirects there) with a read-only workflow graph, every step status/message and the assertion/evidence sections. Legacy seeded runs reconstruct the snapshot from their linked case. A V1 invalid-amount run fails at `Accept hosted request`; a 3DS run stops Pending at `3DS authentication`; a passed H2H run shows all four action blocks Passed.

## Checkout order list alignment

The legacy ecommerce-order lists inspected for this screen are shared order registers rather than separate V1/V2 pages:

- **Merchant history register:** `/user/orders.do` (`fcms/WebContent/WEB-INF/struts-config.xml:761`, tile `.user.orders` → `WebContent/user/orders.jsp` via `WEB-INF/tiles-defs.xml:574`; search in `fcms/src/com/fmt/actions/EcommerceOrderAction.java:69`). `orders.jsp` filters by date range, ecom type, status, country, payment type, merchant, order/FloCash/trace/txn IDs, payer/cardholder, amount, currency, ticket and installment; columns include merchant, order date, reference, custom, amount, currency, country, payment option, status/message and detail.
- **Operations register:** `adminnew` renders `/reports/ecommorders.html` from `WebContent/WEB-INF/views/devoops/reports/ecommerceorder.jsp` (controller `EcommerceOrderController.java:214`). It adds Ecom/deposit IDs, merchant email, amount range, currency, status, payment partner, payment option, partner merchant/order refs, FloCash partner ref, ticket status and installment filters; columns include create date, merchant, deposit ID, currency, amount, status/message, custom, partner refs and action. The newer React admin keeps the same “Ecommerce Orders” register at `flocashadminreact/src/views/reports/ecommerce-order.tsx:46`.

The demo does not copy the full ops search form. `/checkouts` keeps one shared register and makes the differences explicit:

- **All services** shows common columns: Order (merchant order ID + FloCash Ecom ID/trace), Service / flow, Merchant, Source (run/result), Amount, Status, Created and Action.
- **Ecom V1** switches Hosted page, Customer and Payment columns (V1 hosted-checkout fields) in place of Service/Merchant/Source.
- **Ecom V2** switches Option, Partner / flags and Partner ref columns (deposit ID and 3DS/H2H flags live in detail), matching the V2 partner-processor / Host2HostImpl / MPI paths.
- Shared filters stay in place across tabs: free-text search (order, trace, merchant, payer, partner, refs, status, message), environment, status, flow/option and created-date range, with a single **Clear filters** action. A row opens a read-only detail dialog with common summary, payer, service-specific fields and a link to the linked run.

`src/services/demo/checkout-orders.ts` seeds 13 orders across both services and all three V2 options. `createSimulatedRun` records a new order only when the captured workflow shows Create order passed: a V1 invalid-amount run fails before order creation, while a 3DS run creates a `PENDING` order. New orders stay in-memory until reload.

## Legacy source notes for future code generation

- **V2 naming:** `OrderAPIV2` exposes `POST /v2/orders` and dispatches `CreateOrderV2`; its `run()` calls `com.flocash.rest.services.v2.OrderService.createOrder` (line 255). A separate method named `createOrderV2` exists in the older `com.flocash.rest.services.OrderService` (line 352). Keep the route, controller and service names distinct when generating code.
- **3DS:** `PaymentPageAction` sets `PaymentContext.setThreeDS(true)` at line 600 and handles `ThreeDS` history. Struts forwards for 3DS are in `fcms/WebContent/WEB-INF/struts-config.xml` around lines 1036-1055; `MPIProcessor.process3DS` is implemented by e.g. `CyberSourceMPIProcessor`.
- **H2H caveat:** in the reviewed legacy source, `common/src/com/flocash/partners/PaymentContext.java:82-84` returns `map.get("THREEDS")` from `isH2H()`, and no `setH2H(...)` call was found in `fcms`. Treat the legacy H2H flag mapping as an owner-confirmation item before porting this behavior; do not silently copy it as a correct implementation.
