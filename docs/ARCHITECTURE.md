# Flocash Demo Tool — architecture and contribution rules

This project is based on the MIT-licensed `shadcn-admin-template` v2.2.1.
The template's UI base, layout, providers, hooks and data-table utilities are kept for reuse;
its example screens and Clerk integration were removed.

## 1. The short version

For any new screen, use this flow:

```text
TanStack route file
  -> feature page (composition)
    -> feature components (presentation)
      -> feature custom hook (state / Query / URL / form orchestration)
        -> feature API module (typed reads/writes)
          -> HTTP service or demo repository
            -> backend / demo data
```

The user's proposed `page -> component -> custom hook -> api service -> api backend`
is a good baseline. The recommended refinement is to keep a **thin route layer**, put the page
inside a **feature slice**, and use **TanStack Query** for server-state in the hook layer.
Do not add a hook just to move a single `useState` line; hooks should own a use case, query,
mutation or orchestration boundary.

## 2. Directory ownership

| Location | Owns | Must not own |
|---|---|---|
| `src/routes/**` | Route tree, `validateSearch`, `beforeLoad` guards, mapping to a feature page component | Markup, API calls, filter logic |
| `src/features/<feature>/index.tsx` | Page composition and feature layout coordination | Fetching, `axios`/`fetch`, token storage, large derived datasets |
| `src/features/<feature>/components/**` | Presentational feature components; props in, events out | Direct API/service calls, browser storage |
| `src/features/<feature>/hooks/**` | Query/mutation hooks, form/filter state, URL state, derived view models | Raw transport details, unrelated features |
| `src/features/<feature>/api/**` | Typed service functions and DTO mapping; the only place that calls the transport layer | React hooks, JSX, toasts |
| `src/services/**` | Cross-cutting transport/repository boundary | UI concerns |
| `src/components/ui/**` | shadcn/Radix primitives and purely presentational variants | Business logic |
| `src/components/layout/**` | App shell, sidebar, header, nav, layout providers | Feature-specific data fetching |
| `src/components/docs/**` | Shared documentation chrome: Archify iframe frame, page table of contents | Feature-specific guide content |
| `src/stores/**` | Small global client state (auth/session) | Remote collection caches (use TanStack Query) |
| `src/hooks/**` | Reusable generic hooks | Feature-specific business rules |

Cross-feature imports should go through a public `index.ts` or a shared module in `components`, `lib`, or `hooks`.
Avoid deep relative imports across features.

### Documentation as a feature

- `/wiki` (`src/features/wiki`) is the role-based user guide: quick start, roles, feature map, run flow, dynamic parameters, FAQ.
- `/about` (`src/features/about`) is the system blueprint: as-built and target architecture, capability map, SDLC playbook, code flow, data/state, security and limits.
- Validated Archify HTML diagrams are copied to `public/diagrams/`; candidates and receipts stay in `.archify/wiki-about-*` at the workspace root.
- When a new screen, role, data boundary or security guardrail changes, update the relevant Wiki/About section and diagram in the same change.

## 3. Modern React conventions

1. **Server state belongs to TanStack Query.**
   Queries/mutations live in feature hooks; components do not run `useEffect` solely to fetch data.
2. **Global client state is small.**
   Zustand is used for auth/session. Do not put lists of results, cases or categories in a global store.
3. **Forms use React Hook Form + Zod** (available in the base) when they are more than a couple of inputs.
4. **URL state is typed.**
   Route search is validated with Zod in `src/features/<feature>/schemas.ts` and read through
   `getRouteApi(...).useSearch()` / `useNavigate()`.
5. **Components render; hooks decide.**
   Filtering, sorting, empty-state selection and permission checks belong in a hook or selector,
   not inline in JSX. Keep event handlers small.
6. **Route files stay thin.**
   `createFileRoute` is for route configuration, not a second page component.
7. **No fetch/axios in components and no direct import of `services/demo/mock-db` from new UI code.**
   Add an api module and a hook first. The demo repository is temporary and should be replaceable.
8. **Auth is a boundary.**
   Use `useAuth()` / `useAuthStore` and the route guard. Never read or write tokens from feature components.
9. **Prefer composition to new dependencies.** Use existing shadcn primitives, lucide icons,
   TanStack and Radix. Any new dependency needs a security/maintenance reason and an owner.
10. **Keep focus.** One PR/feature should not mix a routing migration, a design rewrite and a new dependency.
11. **Paginate long tables.** Use `useTablePagination` + `TablePagination` from the shared layer, give the table a meaningful `itemLabel`, and pass a `resetKey` for active filters. Confirm destructive row actions.

## 4. Recommended pattern for a new feature

```text
src/routes/_authenticated/invoices.tsx
src/features/invoices/
  index.tsx                     # page composition
  schemas.ts                    # zod search/form schema
  components/
    invoice-list.tsx
    invoice-detail-sheet.tsx
  hooks/
    use-invoices.ts              # useQuery / useMutation / filters
  api/
    invoices.api.ts              # listInvoices(), getInvoice(), ...
  types.ts
```

The hook calls the feature api module. The api module either uses
`@/services/http` (future backend integration) or an in-memory demo store such as
`@/services/demo/mock-db` / `@/services/demo/checkout-orders` while this is a mock demo.
The page and components never know which one is used.

### Example flow

```text
user changes a filter
 -> page passes value to feature component
   -> component calls hook setter
     -> hook updates typed URL search
       -> TanStack Query key changes
         -> api service reads/writes backend
           -> hook returns data / pending / error
             -> component renders
```

## 5. Security and dependency rules after the template migration

- **Removed:** Clerk (`@clerk/react`), Clerk screens/assets, social-login example buttons,
  template example features (apps/chats/tasks/users/settings), Recharts (unused), Faker (dev),
  external Google Fonts requests.
- **Kept because they are common base libraries:** TanStack Router/Query/Table,
  React Hook Form, zod, axios, Radix UI, lucide-react, sonner, Tailwind CSS.
- No SSO, no external identity provider. Local OAuth2 is simulated in this demo.
- Access token is held in memory only. The refresh session is in `sessionStorage`; never store tokens in `localStorage`.
- Idle timeout is 15 minutes; redirect to `/sign-in?redirect=...` and return to the original path after login.
- Authentication UI is one centered white card. Login shows the brand lockup + app title above the two-field form (Email + Password); the password uses the shared eye toggle to show/hide its value. The primary action is **Login**; **Sign Up** links to `/sign-up` with only full name, email, password and confirm password. Sign Up shows the brand lockup only (no app title/description) followed by its own Create account heading.
- Self-registration (`useAuth().signUp`) validates through `signUpFormSchema`, creates a local QA User account in the tab-scoped `flocash-demo.registered-users` session entry with a SHA-256 password hash, and signs in automatically. Registered users authenticate with their own password; demo emails still use `demo`, `@flocash.local` is reserved for demo accounts, and self-registration always gets QA User scope. All auth state still goes through `useAuth` / `useAuthStore`.
- Do not add an external script (analytics, chat widget, remote fonts, pixels) without Security/Product approval.
- Treat API data as untrusted: validate it with Zod at the service/route boundary when integrating a real backend.
- Do not use `dangerouslySetInnerHTML` for API-provided or user-provided content.

## 6. Migration status and how to continue

Current migration:

- `react-router-dom` route tree replaced by **TanStack Router** file routes.
- Template layout/sidebar/theme/search/theme providers and shadcn/ui base kept.
- Clerk removed; auth moved to a typed Zustand session store + `useAuth` / `useSessionWatch` hooks.
- Screens live in `src/features/<feature>/index.tsx`.
- `results` and `dynamic-params` are the reference feature slices for hooks/services;
  other existing screens may still read the demo repository directly while they are being touched.
- Before changing an existing feature's data flow, move that feature's reads/writes behind
  `api/` + `hooks/` instead of adding more direct repository imports.

The goal is not a one-off folder rename. Any new screen must enter through the route file and respect the
layer rules above. If a feature does not have those layers, add the missing boundary first.

## 7. Repository conventions

- **Language:** source code, UI copy, comments, documentation, commit-friendly notes and generated artifacts are English-only. Chat replies may follow the user's language.
- **Package manager:** npm with Node 22; `package-lock.json` is the lockfile. Use `npm install`, `npm run dev`, `npm run build`, `npm run lint` and `npm ci` in CI. Do not add `pnpm-lock.yaml` or `pnpm-workspace.yaml`.
- **Package metadata:** `packageManager` in `package.json` pins the npm major/minor line used for the lockfile.
- **Brand:** reuse `BrandIcon` for icon-only surfaces and `BrandLockup` for mark + wordmark + environment. Do not recreate text-only placeholder marks; use the split assets in `src/assets/brand/`.
- **Environment badge:** `VITE_APP_ENVIRONMENT` drives the visible environment label (`SANDBOX`, `STAGING`, `SECURE`, `PRODUCTION`, `DEVELOPMENT`; default `SANDBOX`). Keep favicon/tab assets icon-only.
- **Profile image:** resolve URLs/files in the profile feature before saving; do not store raw uploads. Uploaded images are validated, center-cropped and resized before storage. Avatar overrides live in a per-email localStorage map (not tokens); all avatar surfaces use the shared `UserAvatar` component.
- **Suite templates:** `src/features/suite-templates` owns shared seeds in `data/shared-templates.ts` and per-email custom templates in localStorage (`flocash-demo.suite-templates.v1`). UI code reads/writes templates through the feature API and TanStack Query hooks, never from presentational components or mock-db directly. Applying a template only prefills New run. Ecom V2 has three distinct variants — `NONE`, `H2H`, `3DS` — each with its own shared template and default test case.
- **Release plan:** `src/features/release-plan` is a two-section screen: `TaskTimeline` and `PlanSummaryTable` (the old hero/stats summary and `DeveloperColumn` Assignment board were removed), menu-grouped under **Documentation** below About & architecture. It uses route search `?plan=<id>` (default `main`) and a shared Vercel Function `api/release-plan.ts` → `server/release-plan-store.ts` using Upstash Redis REST (`@upstash/redis`) with an atomic Lua compare-and-set revision check. Remote use is gated by build-time `VITE_RELEASE_PLAN_REMOTE_ENABLED=true` and is OFF by default; when enabled the client calls it through `api/release-plan.api.ts`, polls a shared plan every 5 seconds, and preserves optimistic conflict detection using the `baseRevision` captured when the edit dialog opens. Any failed initial GET (network, timeout, non-JSON, non-OK or invalid payload) trips a per-tab session circuit breaker stored in `sessionStorage` for 5 minutes: remote calls stop for that tab and it falls back to localStorage key `flocash-demo.release-plan.v6` with a Local only badge so the Task list still loads. `TaskTimeline` is a month-navigable calendar matrix (Previous/Next month, month picker, Plan month): headers list every day of the visible month; weekend columns stay visible but shaded and `aria-disabled`; 3 developer rows show an editable avatar + name only (role descriptions removed) and task bars span their calendar start/end dates, clipped to the visible month; overlapping tasks stack in lanes. The Developer column is sticky while only the day columns scroll horizontally; day columns use a readable 78px min width and the timeline scrolls horizontally when the parent is narrower. Task titles wrap with a measured dynamic bar height up to five lines and only then use an ellipsis (the old Show task span option and date-range label logic were removed). **Show daily hours** is the only table display option: it replaces the task-bar layer **inside the same table** with editable `TimeLogInput` cells for every developer/day (no separate hours table), hiding the bars while keeping the developer and date columns. `timeLogs` is a per-task ISO-date → hours map (0–8 per weekday within planned dates); the in-table cells call the same update-task API on blur/Enter (stacking where tasks overlap), `ReleaseTaskDialog` also edits logs per workday, and `PlanSummaryTable` adds a Log time column showing logged / planned (`workdays × 8h`, e.g. 0h / 24h for 3 days). Start/end remain planned dates; changing the range prunes logs outside its working days. `data/seed-plan.ts` (version 6) baseline has 16 Fullstack screen tasks with titles `Screen: <screen>` — Huy: 6 Administration screens + research (7 tasks/10 workdays); Quan: New run, Test results, Checkout orders, Test suites + research (5 tasks/10 workdays); Kamoza: Workflows, Wiki / user guide, About & architecture + research (4 tasks/9 workdays), so Quan has more tasks than Kamoza. Research is unchanged at 04–05 Jan 2027 (2 days each); screen tasks are reduced to 50% of their previous totals, rounded to whole working days (screen workdays Huy 16→8, Quan 16→8, Kamoza 14→7); implementation runs 06–15 Jan 2027. `ReleaseTaskDialog` reveals description and edits title/story/owner/dates/status/time logs; Start date and End date use the shared shadcn `DatePicker` (Popover + Calendar), and the timeline month control uses the shadcn-based `MonthPicker` instead of native date/month inputs. Developer rename is inline in the timeline row header. `PlanSummaryTable` is the CRUD task list: developer/Story/task/start-end/workdays/Log time/status plus Add task, Edit, Delete-with-confirm and Reset baseline (the redundant Scope column is hidden from the list; the dialog retains its Fullstack badge). Hour inputs use the global `no-spin` CSS utility so they are plain numeric text fields without increment/decrement buttons in both the grid and the dialog. The task-list header exposes a copy-share-link button and Shared autosave/Local only status; share IDs are capability-like and not per-user authorization because the demo login is client-side. Add/edit/delete go through feature API + TanStack Query mutations; dates are validated, weekends excluded from workdays, and the seed resets. Existing shadcn primitives only; no new board dependency.
- **Workflow snapshots:** `src/services/demo/workflows.ts` defines one Ecom V1 hosted flow and three Ecom V2 option flows. Test cases reference a compatible `workflowId`; `createSimulatedRun` stores `workflowId`, `workflowName` and `workflowSteps` on the run. Result detail renders those captured step statuses/messages and links to the workflow graph. Keep V1 option-less and keep workflow references compatible when editing a case.
- **Workflow canvas layout:** both designer and read-only result snapshots use responsive CSS heights: designer `max(460px, 56vh)` clamped 460–720px plus multi-row content, result view `max(380px, 44vh)` clamped 380–560px plus multi-row content. In the designer, Palette (top-left) and Step editor (top-right) are compact in-diagram overlays that collapse to small in-diagram chips like one another. Clicking a block hides Palette and expands Step editor for that block; `reserveRight` adds fit-view right padding so the open overlay does not cover nodes. Step editor has `max-height: 420px`, `overflow-y-auto` and `overscroll-contain`: its content scrolls inside the panel when needed, while the panel cannot stretch with an arbitrarily tall canvas and create competing page/canvas scroll areas. Clicking empty canvas calls `onPaneClick` and collapses both panels to their chips while retaining the last selected block for chip re-open; the canvas remounts to refit. Only one detail panel is open at a time. Delete is a destructive red action. No workflow data semantics change.
- **Card density:** the base `Card` keeps `py-6 gap-6` for header + content cards. Headerless information/metric cards must add `gap-0 py-0` and put their padding on `CardContent` (`p-5` for metric cards, `p-4` for compact info cards); otherwise the base 24px outer vertical padding stacks with content padding. This convention is applied to Overview, Test results, Checkout orders, Test suites, Cases, Merchants, Environments, Dynamic parameters, Access, About at-a-glance/limits, Profile summary, Wiki quick-start, and the New-run template banner.
- **Checkout orders:** `src/services/demo/checkout-orders.ts` is the in-memory ecommerce-order store behind the unified `/checkouts` screen. Its feature slice has `api/checkout-orders.api.ts` and `hooks/use-checkout-orders.ts`; components never read the store directly. The hook owns search, service/environment/status/flow/date filters and service-specific column selection. `createSimulatedRun` calls `recordCheckoutOrderFromRun` only when the run snapshot shows the V1/V2 Create order action passed, so a validation failure creates no order and a pending 3DS run creates a `PENDING` order. Status codes follow the legacy ecommerce-order conventions (`0000 SUCCESS`, `0004 PENDING`, `0001 REQUEST`, `0003 ERROR`, etc.). Seeded orders and newly simulated orders are in-memory and reset on reload. Legacy list references: `fcms` merchant history (`/user/orders.do`, `WebContent/user/orders.jsp`) and `adminnew` operations report (`/reports/ecommorders.html`, `WebContent/WEB-INF/views/devoops/reports/ecommerceorder.jsp`); the unified screen keeps the common key fields and switches service-specific columns instead of copying every legacy filter.
- **Legacy flow reference:** `src/services/demo/legacy-flow-reference.ts` is the single source for the four-row legacy mapping (entry, hosted screen, service chain, partner actor, 3DS/H2H flags and file:line evidence). `src/components/docs/legacy-flow-reference.tsx` renders it on About and Wiki and derives current workflow step labels from the same records. Update this module and `workflows.ts` together when changing a built-in flow.
- **Temporarily hidden routes:** `/access` and `/runtime` redirect to Overview and are removed from sidebar data. Re-enable those routes and menu entries together when their screens return; keep `/suites` named Test suites for the template library.
- **Deployment:** `.github/workflows/deploy-vercel.yml` deploys production after pushes to `main` using `VERCEL_TOKEN`, `VERCEL_ORG_ID` and `VERCEL_PROJECT_ID` repository secrets. It runs npm CI, lint, `vercel pull`, `vercel build --prod` and `vercel deploy --prebuilt --prod`; `VITE_APP_ENVIRONMENT` defaults to `PRODUCTION`. `vercel.json` defines the Vite build/output and SPA fallback rewrite for deep links.
