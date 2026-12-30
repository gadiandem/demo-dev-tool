# Flocash Demo Tool

Demo UI for the **Upgraded Payment Demo Tool**, built from the MIT-licensed [`shadcn-admin-template`](https://github.com/satnaing/shadcn-admin) v2.2.1 base.

Project location: `E:\flocash\source code\Flocash Demo Tool`

## Run locally

```bash
npm install
npm run dev
```

Open http://127.0.0.1:5173.

Package manager: **npm** (Node 22, npm 10). `package-lock.json` is the authoritative lockfile.
The project was migrated from pnpm; `pnpm-lock.yaml` and `pnpm-workspace.yaml` are intentionally removed.
All source code, UI copy, comments and documentation are English-only.

Demo account (mock login):

- Email: `qa.user@flocash.local`
- Password: `demo`

You can also create a local QA User account from **Sign Up** on the login card. It uses the basic name, email, password and confirm-password fields, signs in automatically, and is stored in this browser tab.

> The demo does not call FloCash APIs, a backend OAuth2 token endpoint, Playwright or any hosted checkout page. Auth, runs and most data are simulated in the browser. Release plan is the sole shared persistence slice: when configured it uses a Vercel Function backed by Upstash Redis; otherwise it falls back to this browser.

The authenticated header is sticky: it hides while scrolling down and slides back on upward scroll, so the sidebar toggle, search, theme and profile controls remain reachable without returning to the top.

## Deploy to Vercel with GitHub Actions

`.github/workflows/deploy-vercel.yml` runs on every push to `main` and can also be started manually with `workflow_dispatch`. It installs dependencies with `npm ci`, lints, pulls the Vercel production environment, builds the Vercel artifact and deploys with `vercel deploy --prebuilt --prod`. `vercel.json` supplies the Vite build settings and SPA rewrite so direct links such as `/workflows/ecom-v2-none` or `/runs/RUN-1046` work on refresh.

Add these **GitHub repository secrets** (Settings → Secrets and variables → Actions):

- `VERCEL_TOKEN` — a Vercel access token from Account Settings → Tokens.
- `VERCEL_ORG_ID` — `orgId` from `.vercel/project.json` after running `npx vercel link` locally.
- `VERCEL_PROJECT_ID` — `projectId` from the same file.

Optional repository variable: `VITE_APP_ENVIRONMENT`. The workflow defaults it to `PRODUCTION` when the variable is not set. Values are written into Vite at build time. `.vercel/` is local-only and ignored by git.

Setup steps: create or import the project in Vercel, run `npx vercel link` once in this folder, copy the two IDs above into GitHub secrets, then push to `main` (or run the workflow manually). If Vercel's Git integration is also connected, disable its automatic deployments to avoid deploying twice.

### Shared Release plan: Vercel Function + Upstash Redis

The only shared mutable data in the demo is the Release plan. It uses `api/release-plan.ts` (Vercel Function, `GET`/`PUT`) and `server/release-plan-store.ts` (Upstash Redis REST via `@upstash/redis`).

1. In the Vercel project, add an **Upstash for Redis** (or legacy **Vercel KV**) integration for the Production environment.
2. Confirm the project has either `UPSTASH_REDIS_REST_URL` + `UPSTASH_REDIS_REST_TOKEN` or the legacy `KV_REST_API_URL` + `KV_REST_API_TOKEN` variables. These are server-side values — never prefix them with `VITE_`.
3. Set `VITE_RELEASE_PLAN_REMOTE_ENABLED=true` for Production. This client flag is **OFF by default**: while it is unset the app makes no remote Release plan request and uses localStorage.
4. Redeploy so the Function can read the new environment variables and the client can enable remote sync.

- The function stores the full plan under `flocash-demo:release-plan:v6:<planId>:plan` and an integer revision under `flocash-demo:release-plan:v6:<planId>:revision` using an atomic Lua compare-and-set. A stale `baseRevision` returns `409` with the latest plan instead of overwriting someone else's change.
- `/release-plan` uses plan id `main`. Use `/release-plan?plan=<id>` for another shared plan (allowed id characters: letters, digits, `_`, `-`). **Copy share link** in the Task list header copies the canonical `?plan=main` link. Anyone who can sign in and has the link sees the same plan.
- A viewer's open page polls the Function every 5 seconds and refreshes on window focus, so edits made by another user appear without reload. A save still applies optimistic concurrency using the revision captured when the edit dialog opened.
- The share link is not per-user authorization: the demo login is client-side and any signed-in visitor with the link can edit that plan. Use the unguessable plan id as a capability for demos; do not put sensitive data in it.
- Remote sync is gated by the build-time `VITE_RELEASE_PLAN_REMOTE_ENABLED=true` flag. It is off by default, so a missing or failing server API never blocks the Task list. The first remote GET failure (network error, timeout, non-JSON/404/500 or invalid payload) also trips a per-tab session circuit breaker stored in `sessionStorage` for 5 minutes: that tab stops calling the remote API and falls back to `localStorage` key `flocash-demo.release-plan.v6` with a **Local only** badge. Reloading inside the cooldown also skips remote; after 5 minutes a reload may try once again. Without the flag it never calls the API.
- The edit dialog's Start date and End date fields use the shared shadcn `DatePicker` (Popover + Calendar), and the timeline month control uses the shadcn-based `MonthPicker` instead of native date/month inputs.
- To exercise the Function locally, set `VITE_RELEASE_PLAN_REMOTE_ENABLED=true`, set `VITE_RELEASE_PLAN_API_URL` to a local `/api/release-plan` server (for example `vercel dev`) and provide the Redis env vars there.

## Brand assets and environment

Brand artwork is derived from the official FloCash demo assets. The bright-green mark is rebuilt at higher resolution on a transparent background. The `FloCash` wordmark and the script tagline `Let your cash flow` are split into transparent dark/light PNGs, so the tagline is the brand line below the wordmark. The tagline was re-rendered at high resolution from a matching script face so it stays legible in the compact sidebar and mobile lockup.

- `src/assets/brand/flocash-mark.png` — bird mark only, for compact/icon-only surfaces
- `src/assets/brand/flocash-mark.svg` — vector bird mark
- `src/assets/brand/flocash-wordmark-dark.png` — `FloCash` wordmark for light surfaces
- `src/assets/brand/flocash-wordmark-light.png` — `FloCash` wordmark for dark surfaces
- `src/assets/brand/flocash-tagline-dark.png` / `flocash-tagline-light.png` — `Let your cash flow` tagline
- `public/favicon.svg`, `favicon.ico`, `favicon-32.png`, `apple-touch-icon.png` — icon-only browser/tab assets

Use `BrandIcon` when only the bird fits. Use `BrandLockup` for the reusable mark + `FloCash` wordmark + `Let your cash flow` tagline + environment badge (currently sidebar and login). The environment label comes from `VITE_APP_ENVIRONMENT`; copy `.env.example` to `.env.local` to switch it. Supported values are `SANDBOX`, `STAGING`, `SECURE`, `PRODUCTION`, and `DEVELOPMENT`; the default is `SANDBOX`.

## Demo profile

Open the avatar menu in the top-right header and choose **Profile** (`/profile`), or use the Profile item in the sidebar account menu.

- Display name changes update the sidebar, header profile menu and profile card, and stay for the current browser tab.
- Profile image can be set from a direct HTTP(S) URL or an uploaded PNG/JPG/WebP. URLs must resolve to a real image; uploads are limited to 2 MB, must be at most 4096 px per side, and are center-cropped and resized to 512×512.
- A saved profile image is stored per email in localStorage and appears immediately in the header avatar, sidebar account menu and profile card. Broken remote images fall back to the display-name initials. Removing the custom image clears the override.
- The password form validates the current password, requires at least 8 characters, and confirms the new password.
- Password hashes are stored in `sessionStorage` for this browser tab only. Self-registered accounts keep their own password; demo accounts use the shared demo password and closing the tab restores `demo`.
- Email and role are read-only mock fields; there is no profile backend.

## Test suites and reusable templates

Open **Test suites** (`/suites`) to browse the reusable suite library.

- Built-in shared templates cover **Ecom V1 hosted checkout** and the three **Ecom V2 payment options**: `NONE`, `H2H` and `3DS`. Shared templates are available to every signed-in member and are read-only.
- A shared or custom template can be cloned into **My templates**. Clone and Delete are available from the library; shared templates themselves cannot be deleted.
- In **New run**, pick a suite template to prefill environment, merchant, option, order ID, order fields and payer inputs. Everything remains editable before **Review & run**. The default test case for the suite is selected with it.
- After shaping the inputs in New run, use **Save as template** to store a private custom template for your account. Custom templates are listed under **My templates**, survive reload and are hidden from other users. Only the owner can delete them.
- Custom templates are stored in localStorage keyed by owner email (`flocash-demo.suite-templates.v1`); they never store auth tokens or credentials. Ecom V2 templates for `NONE` and `H2H` expect `SUCCESS`; `3DS` opens a `Pending` challenge instead of being counted as passed.

See `docs/legacy-ecom-comparison.md` for the legacy `floecommerce`/`ecomv2` source comparison, field coverage and the four shared suite definitions.

## Release plan

Open **Release plan** (`/release-plan`) — listed in the **Documentation** menu below About & architecture — for the editable month timeline and task list. The page contains only **Task timeline** and **Task list**; the old hero/stats summary and Assignment board were removed. The baseline has **16 screen tasks**:

- **Huy** — 7 tasks, 10 workdays: all 6 **Administration** screens — Test case library, Environments, Merchant profiles, System config, Dynamic parameters, Roles & permissions — plus research.
- **Quan** — 5 tasks, 10 workdays: **New run, Test results, Checkout orders, Test suites** plus research. Quan has more tasks than Kamoza.
- **Kamoza** — 4 tasks, 9 workdays: **Workflows, Wiki / user guide, About & architecture** plus research.

Research is unchanged at **04–05 Jan 2027** (2 working days each). Screen-task durations are cut to **50%** of their previous totals while rounded to whole working days: Huy 16→8, Quan 16→8 and Kamoza 14→7 screen workdays. Implementation starts **06 Jan 2027** and the final task ends **15 Jan 2027**; with research kept, the totals become 10 / 10 / 9 workdays. All 16 tasks are `Fullstack`.

- **Task timeline** is a month-navigable calendar matrix. Previous/next month, the month picker and **Plan month** change the visible month; columns are every calendar day of that month, with Saturday/Sunday shown in shaded, disabled columns; rows are the 3 developers. The **Developer** column is sticky while day columns scroll horizontally. Day columns use a readable minimum width and task bars wrap titles onto multiple lines with dynamic heights; a title is shortened with an ellipsis only after five wrapped lines (for example 2-day tasks show their full title). The 3 developer rows show only avatar + name (no role descriptions). Bars have title + date tooltips and open the task editor; overlapping tasks stack in lanes inside the same developer row.
- **Show daily hours** is the only table display option (the previous Show task span option and its date-label logic were removed). It replaces the task-bar layer inside the same table with editable hour cells for every developer/day, while keeping the developer column and all date columns. Each active task/day working cell accepts 0–8 hours (0.5h steps), saving on blur/Enter; the planned task allowance is `workdays × 8h` (for example a 3-day task allows 24h). Those cells are attributed to the task owner, so each developer can log hours directly in the timeline; overlapping tasks stack their inputs in the same day cell.
- Implementation task titles use **`Screen: <screen>`** (for example `Screen: Environments`). Click a timeline bar or a task-list Edit button to open the full description and change title, function, owner, planned start/end date, status, description or per-day time logs. Developer names are inline-editable in the Task timeline row headers. Start and end dates remain the planned task dates; logging hours does not change them (time logs outside a shortened planned range are pruned on save).
- **Task list** below has developer, **Story**, task, start/end date, workdays (weekends excluded), **Log time** (`logged / planned`, e.g. `0h / 24h` for a 3-day task), status and row actions. The old Function header is now Story, and the redundant Scope column is hidden from the list while the dialog keeps its Fullstack badge. Use **Add task**, **Edit** or **Delete** (with confirmation); **Reset baseline** restores the seeded plan.
- Changing dates, owners or names immediately updates the matrix bars, lane layout, workdays and task list. With `VITE_RELEASE_PLAN_REMOTE_ENABLED=true` and Upstash configured, saves go through the shared `/api/release-plan` Function (revisioned Redis record with 5-second cross-browser refresh and conflict detection). With remote disabled or unavailable, edits fall back to browser `localStorage` under `flocash-demo.release-plan.v6` and the page shows **Local only**.

The screen uses the existing shadcn `Card`, `Badge`, `Input`, `Checkbox`, `Select`, `Dialog`, `DatePicker` and `Table` primitives with TanStack Query over a feature API/hook/mock store; no new package or third-party board dependency was added.

## Workflow snapshots

- **Workflows** (`/workflows`) has four canonical action-only graphs: one Ecom V1 hosted checkout flow (5 actions) and three Ecom V2 option flows (`NONE` 4, `H2H` 4, `3DS` 5 actions). Ecom V1 does not have option variants; low-level start/validation/evaluate/evidence blocks were removed from the built-in graphs.
- The canonical legacy mapping is shared by About and Wiki from `src/services/demo/legacy-flow-reference.ts`: Ecom V1 (NONE) `/ecom/ecommerce.do` → `AcceptRequestController` → `OrderService.createOrder` → `PaymentService.guestPayment` with floecommerce JSPs and a host2host/redirect gateway; Ecom V2 `POST /v2/orders` → `OrderService(v2).createOrderV2` → `PaymentService(v2).guestPayment` with partner-processor / H2H gateway / 3DS MPI branches. About and Wiki also show the matching demo workflow blocks and source file:line evidence.
- Each test case references a compatible workflow. Running the case captures a **Workflow snapshot** with every step marked Passed, Failed, Pending or Skipped and a log message. Clicking **View result** opens a full detail page at `/runs/<runId>` (not a side sheet) with a read-only workflow graph, coloured step nodes and the snapshot list. Failures show the failed checkpoint and error reason, while pending 3DS runs show where they wait.
- The designer uses a taller responsive canvas: `clamp(460px, 56vh, 720px)` with extra room for multi-row content. Palette and Step editor are compact in-diagram overlays: Palette floats at top-left, while Step editor floats at top-right. Both collapse to small in-diagram chips. Clicking a block hides Palette and expands Step editor for that block; the diagram reserves right padding so the overlay does not cover nodes. The Step editor is capped at `max-height: 420px` with its own `overflow-y-auto` and `overscroll-contain`, so a very tall canvas cannot stretch the panel or create competing scroll areas. Clicking empty canvas collapses both panels to their chips and restores the full-width node fit. The Step editor's Delete button uses the destructive red style. Linked cases, scenario inputs and the run log still sit below the canvas.
- Read-only workflow snapshots on result detail use `clamp(380px, 44vh, 560px)` with extra height for multi-row graphs, keeping the diagram balanced with its width.

## Temporarily hidden surfaces

- `/runtime` (Runtime blueprint) and `/access` (Access & OAuth2) are hidden from navigation and redirect to Overview. Their source files remain for re-enable later.
- New run no longer renders the right-hand Execution plan, target details or Request preview. Overview no longer renders Runtime snapshot, Review note or demo-stack footer blocks.

## Checkout orders

Open **Checkout orders** (`/checkouts`) for the unified ecommerce-order list. It combines the Ecom V1 hosted flow and Ecom V2 `NONE`, `H2H`, `3DS` into one screen with service tabs that switch the relevant columns:

- **All services** shows the shared order, service/flow, merchant, source run, amount, status, created and action columns.
- **Ecom V1 · Hosted** shows hosted page, customer and payment fields.
- **Ecom V2 · NONE / H2H / 3DS** shows option, partner/flags and partner references.

Use the search box (order/trace/merchant/payer/partner/ref/status/message), environment, status, flow/option and created-date filters together; **Clear filters** resets all of them. Open a row to see payer details, service-specific fields and a link to the linked run. New simulated checkout runs append an order to the in-memory list only after the workflow reaches **Create order**: a V1 invalid-amount run produces no order and a pending 3DS run creates a PENDING order. Like runs, these orders reset on reload.

The feature is isolated under `src/features/checkout-orders/` (route → page → components → `useCheckoutOrders` → API → `src/services/demo/checkout-orders.ts`). The legacy comparison and field rationale are in `docs/legacy-ecom-comparison.md`.

## Data tables and dynamic parameters

- Long tables use the shared `TablePagination` component with page-size selection and first/previous/next/last controls. Filtered tables reset to page 1 when a filter changes.
- Headerless information cards override the base `Card` outer `py-6 gap-6` with `gap-0 py-0` and keep padding on `CardContent` (`p-5` for metric/stat cards, `p-4` for compact info cards). This avoids stacking the base 24px vertical rhythm with the content padding; metric cards on Overview, Test results, Checkout orders, Test suites, Cases, Merchants, Environments, Dynamic parameters, Access and About now use a consistent ~40px total vertical footprint.
- The result classification guide is no longer shown as a card on `/runs`; the full seven-state reference lives in the Wiki "Reading results" section and About "Data & states" through the shared `ResultClassificationReference` component.
- Pagination is wired into Test results, Test cases, Merchant profiles, System config (dynamic and static), Roles, Access audit and Dynamic parameters.
- Dynamic parameters row actions: **View** opens a read-only dialog, **Edit** updates the row, **Clone** opens the form with a unique `_COPY` key, and **Delete** asks for confirmation before removing the row from the demo store.

## What changed in the template migration

- **Router:** migrated from `react-router-dom` to file-based **TanStack Router** (`src/routes`, typed `validateSearch`, beforeLoad auth guards).
- **UI base:** kept the template's shadcn/ui components, layout, theme, data-table, search, and reusable hooks; added only the FloCash-specific pages and variants.
- **Auth:** removed Clerk and all template social-login/Clerk screens. The app uses its own local mock auth in `src/stores/auth-store.ts`:
  - access token in memory only
  - refresh session in `sessionStorage` only
  - access 30m, refresh / absolute session 8h, idle 15m, proactive refresh at 2m
  - unauthenticated routes redirect to `/sign-in?redirect=...`; after login the user returns to the previous path
  - **Sign Up** (`/sign-up`) creates a local QA User account with full name, email, password and confirmation, then signs in automatically. Accounts and password hashes live in `sessionStorage` for the tab; `@flocash.local` addresses stay reserved for demo accounts and self-registration never grants Admin scope. The login and registration cards share one centered white layout.
- **Removed examples and unused third-party packages:** apps, chats, tasks, users, settings, auth examples, Clerk, Recharts, Faker, and external font requests. External brand icons were removed with the template demo assets. No external auth provider or SSO.
- **Kept popular base libraries:** TanStack Router / Query / Table, axios, React Hook Form, zod, Radix UI primitives, lucide-react, sonner, Tailwind CSS.
- **Server state:** TanStack Query is wired in `src/main.tsx` with a shared QueryClient. New data reads/mutations should use feature hooks + service modules (see `docs/ARCHITECTURE.md`).
- **Embedded diagrams:** the Wiki and About pages embed validated Archify HTML diagrams from `public/diagrams/`. Diagram sources and delivery receipts live under `.archify/wiki-about-*` at the workspace root.

## Screens

| Route | Screen | Notes |
|---|---|---|
| `/sign-in` | Login | Centered white card with logo + app title, Email + Password (with show/hide eye toggle), Login and Sign Up; local mock OAuth2 flow; `/login` redirects here |
| `/sign-up` | Create account | Basic registration: full name, email, password, confirm password; creates a local QA User and signs in; redirects back to the safe return path |
| `/` | Overview | Product cards, runtime snapshot, recent runs |
| `/runs/new?product=ecom-v1` | Ecom V1 web run | Hosted checkout fields + Playwright mapping |
| `/runs/new?product=ecom-v2` | Ecom V2 REST run | Adapter inputs + masked request preview |
| `/cases` | Test case library | Administration: search/filter, visibility, version history, results link |
| `/suites` | Regression suites | Suite library and per-suite outcomes |
| `/runs` | Test results | Result history, filters by case/service/env/classification; full detail page at `/runs/<runId>` with workflow snapshot, assertions and evidence |
| `/checkouts` | Checkout orders | Unified Ecom V1 hosted and Ecom V2 NONE/H2H/3DS order list; service-aware columns, search/filters, detail dialog and run link |
| `/release-plan?plan=main` | Release plan | Documentation → Release plan: month-navigable Task timeline and editable/add/delete Task list; shared via Vercel Function + Upstash Redis (localStorage fallback), with copyable plan link and 5-second refresh |
| `/runtime` | Runtime blueprint | OAuth2, LocMemCache, Django-Q2 ORM, adapters |
| `/access` | Access & OAuth2 | Users, OAuth2 clients, access requests, audit, session policy |
| `/admin/environments` | Environments | Environment registry, services, risk, status |
| `/admin/merchants` | Merchant profiles | Account-owned merchant profiles; env/service/status |
| `/admin/system-config` | System config | Dynamic `system_config` by env + static settings |
| `/admin/dynamic-params` | Dynamic parameters | Paginated `flocash_category` CRUD review: view, edit, clone and confirmed delete |
| `/admin/roles` | Roles & permissions | Account × environment × service × feature matrix |
| `/assistant` | AI assistant | Phase 5 placeholder, flag off |
| `/profile` | Profile settings | Signed-in member: update display name and change the mock password |
| `/wiki` | Wiki / user guide | Role-based onboarding, quick start, feature map, run flow and FAQ |
| `/about` | About & architecture | As-built/target architecture, capability map, SDLC playbook, code flow, data and security |

## Source layout

```text
src/
  routes/            TanStack Router file routes (thin)
  features/<name>/   Feature page, components, hooks, api, schemas
  components/ui/     shadcn/ui base primitives (kept for reuse)
  components/layout/ App shell, sidebar, header, nav
  components/data-table/
  hooks/             Reusable app hooks
  context/           Theme, layout, search, font, direction providers
  stores/            Zustand client state (auth)
  services/          Demo repository and future HTTP boundary
  styles/            Tailwind v4 theme
```

Read [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) before adding a screen. Future code generation must follow the same feature boundaries and layer rules. A concise enforcement checklist is in [AGENTS.md](AGENTS.md).

## Quality checks

```bash
npm run lint
npm run build
```

## Architecture notes

- **Demo data:** `src/services/demo/mock-db.ts` is the in-memory mock database used while there is no backend. It must not be imported directly by new feature components; use a feature hook + api module as the boundary.
- **Checkout orders:** `src/services/demo/checkout-orders.ts` owns the ecommerce-order records. `createSimulatedRun` appends orders through `recordCheckoutOrderFromRun`; the screen reads only through its feature API/hook. Seeded orders are in-memory and reset on reload.
- **Result classification:** Passed, Failed, Pending, Incomplete, Skipped, Unknown, Tool error. Only **Passed** counts as a pass; the result detail sheet shows expected vs actual, assertions, step trace and evidence.
- **Dynamic dictionaries:** `flocash_category` rows are identified by `table_name` + `field_name`; order and active status drive selects. New run currency/payment option and the Test results service filter read from this catalog.
- **Security:** no Clerk/SSO/external auth provider, no tokens in `localStorage`, no external font or brand-asset requests from the app shell. The demo OAuth2 flow is simulated; production must use the authorization server + PKCE.

## Ecom V1 source review

The `flocashwallet/floecommerce` source is the hosted checkout, not the public `/flocash-demo` demo page. It provides field/API examples:

- `EcommerceForm.java` lists the hosted form fields.
- `AcceptRequestController.java` maps the form to `OrderInfo` and calls `storeOrder`.
- `EcommerceServiceImpl.java` sends `PUT /rest/order`.
- `RestClient.java` builds the URL from config and adds Basic auth plus `Request-Id`.

Use `floecommerce` as the field/API contract reference; use the live demo page's HTML and selectors for Playwright automation.

## Related docs

- [Architecture rules](docs/ARCHITECTURE.md)
- [Implementation Plan v0.5](../docs/flocash-demo-tool-plan/FloCash_Demo_Tool_Plan_v0.5.pdf)
- [Implementation Plan v0.5 — English PDF](../docs/flocash-demo-tool-plan/FloCash_Demo_Tool_Plan_v0.5_EN.pdf)
- [Implementation Plan v0.5 — English Word](../docs/flocash-demo-tool-plan/FloCash_Demo_Tool_Plan_v0.5_EN.docx)
- [Review Pack v0.2](../docs/flocash-demo-review-pack/FloCash_Payment_Demo_Tool_Review_Pack_v0.2.pdf)
- [shadcn/ui](https://ui.shadcn.com/)

## Template attribution

This project uses the MIT-licensed [shadcn-admin-template](https://github.com/satnaing/shadcn-admin) v2.2.1 as its structural/UI base. The license is retained in `LICENSE`. Clerk, template example features, and external demo assets are not part of this project.
