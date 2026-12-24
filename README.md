# Flocash Demo Tool

Demo UI for the **Upgraded Payment Demo Tool**, built from the MIT-licensed [`shadcn-admin-template`](https://github.com/satnaing/shadcn-admin) v2.2.1 base.

Project location: `E:\flocash\source code\Flocash Demo Tool`

## Run locally

```bash
pnpm install
pnpm dev
```

Open http://127.0.0.1:5173.

Demo account (mock login):

- Email: `qa.user@flocash.local`
- Password: `demo`

> The demo does not call FloCash APIs, a backend OAuth2 token endpoint, Playwright or any hosted checkout page. Auth, runs and API data are simulated in the browser.

## What changed in the template migration

- **Router:** migrated from `react-router-dom` to file-based **TanStack Router** (`src/routes`, typed `validateSearch`, beforeLoad auth guards).
- **UI base:** kept the template's shadcn/ui components, layout, theme, data-table, search, and reusable hooks; added only the FloCash-specific pages and variants.
- **Auth:** removed Clerk and all template social-login/Clerk screens. The app uses its own local mock auth in `src/stores/auth-store.ts`:
  - access token in memory only
  - refresh session in `sessionStorage` only
  - access 30m, refresh / absolute session 8h, idle 15m, proactive refresh at 2m
  - unauthenticated routes redirect to `/sign-in?redirect=...`; after login the user returns to the previous path
- **Removed examples and unused third-party packages:** apps, chats, tasks, users, settings, auth examples, Clerk, Recharts, Faker, and external font requests. External brand icons were removed with the template demo assets. No external auth provider or SSO.
- **Kept popular base libraries:** TanStack Router / Query / Table, axios, React Hook Form, zod, Radix UI primitives, lucide-react, sonner, Tailwind CSS.
- **Server state:** TanStack Query is wired in `src/main.tsx` with a shared QueryClient. New data reads/mutations should use feature hooks + service modules (see `docs/ARCHITECTURE.md`).

## Screens

| Route | Screen | Notes |
|---|---|---|
| `/sign-in` | Local OAuth2 login | Local mock OAuth2 flow; `/login` redirects here |
| `/` | Overview | Product cards, runtime snapshot, recent runs |
| `/runs/new?product=ecom-v1` | Ecom V1 web run | Hosted checkout fields + Playwright mapping |
| `/runs/new?product=ecom-v2` | Ecom V2 REST run | Adapter inputs + masked request preview |
| `/cases` | Test case library | Administration: search/filter, visibility, version history, results link |
| `/suites` | Regression suites | Suite library and per-suite outcomes |
| `/runs` | Test results | Result history, filters by case/service/env/classification; detail sheet with assertions and evidence |
| `/runtime` | Runtime blueprint | OAuth2, LocMemCache, Django-Q2 ORM, adapters |
| `/access` | Access & OAuth2 | Users, OAuth2 clients, access requests, audit, session policy |
| `/admin/environments` | Environments | Environment registry, services, risk, status |
| `/admin/merchants` | Merchant profiles | Account-owned merchant profiles; env/service/status |
| `/admin/system-config` | System config | Dynamic `system_config` by env + static settings |
| `/admin/dynamic-params` | Dynamic parameters | `flocash_category` dictionary for currency, country, service, payment option, order |
| `/admin/roles` | Roles & permissions | Account × environment × service × feature matrix |
| `/assistant` | AI assistant | Phase 5 placeholder, flag off |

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

## Architecture notes

- **Demo data:** `src/services/demo/mock-db.ts` is the in-memory mock database used while there is no backend. It must not be imported directly by new feature components; use a feature hook + api module as the boundary.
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
