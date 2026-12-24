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

> The demo does not call FloCash APIs, a backend OAuth2 token endpoint, Playwright or any hosted checkout page. Auth, runs and API data are simulated in the browser.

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
- Password changes are stored as a SHA-256 hash in `sessionStorage` for this browser tab only. Closing the tab restores the default password `demo`.
- Email and role are read-only mock fields; there is no profile backend.

## Data tables and dynamic parameters

- Long tables use the shared `TablePagination` component with page-size selection and first/previous/next/last controls. Filtered tables reset to page 1 when a filter changes.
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
- **Removed examples and unused third-party packages:** apps, chats, tasks, users, settings, auth examples, Clerk, Recharts, Faker, and external font requests. External brand icons were removed with the template demo assets. No external auth provider or SSO.
- **Kept popular base libraries:** TanStack Router / Query / Table, axios, React Hook Form, zod, Radix UI primitives, lucide-react, sonner, Tailwind CSS.
- **Server state:** TanStack Query is wired in `src/main.tsx` with a shared QueryClient. New data reads/mutations should use feature hooks + service modules (see `docs/ARCHITECTURE.md`).
- **Embedded diagrams:** the Wiki and About pages embed validated Archify HTML diagrams from `public/diagrams/`. Diagram sources and delivery receipts live under `.archify/wiki-about-*` at the workspace root.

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
