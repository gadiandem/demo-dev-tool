# Flocash Demo Tool — agent rules

Read `docs/ARCHITECTURE.md` before generating or editing code.

## Mandatory structure for a new screen

1. Add a thin TanStack route in `src/routes/` (validate search with Zod, auth guard belongs in `_authenticated/route.tsx`).
2. Add a feature slice in `src/features/<feature>/`:
   - `index.tsx` — page composition only
   - `components/` — presentational components
   - `hooks/` — use-case hooks (TanStack Query for server state)
   - `api/` — typed service functions; the only place that calls HTTP/mock transport
   - `schemas.ts` / `types.ts` when needed
3. Put shared, data-free UI in `src/components/ui/`; put cross-feature hooks in `src/hooks/`; put transport in `src/services/`.
4. Data path must be: route -> page -> component -> hook -> api/service -> backend (or demo repository).

## Hard rules

- New code must not call `fetch`, `axios`, `services/demo/mock-db`, `localStorage` or `sessionStorage` from presentational components.
  Pre-migration feature pages are temporarily allowed to read `services/demo/mock-db`; when you touch one, move that access behind its feature `api/` and `hooks/`.
- No data fetching in `useEffect`; use TanStack Query in a feature hook. Use `useMemo` only for derived view data.
- No direct route markup or page logic in `src/routes/**`.
- Route search params are typed and validated in the feature's `schemas.ts`; use `getRouteApi(...).useSearch()` / `.useNavigate()`.
- Auth/session only through `useAuth` / `useAuthStore` and `useSessionWatch`. Access token is in memory; refresh session is in `sessionStorage`; never `localStorage`.
- Do not reintroduce Clerk, SSO, social login, remote fonts, analytics scripts or external brand demo assets.
- Write source code, UI copy, comments, documentation and generated artifacts in English only. Chat replies may follow the user's language.
- Use npm as the package manager (`package-lock.json` is authoritative); do not add `pnpm-lock.yaml` or `pnpm-workspace.yaml`.
- Reuse existing shadcn/Radix components first. Any new dependency must be justified, popular/maintained, and reviewed for security.
- If a change adds a screen, role, data boundary or security guardrail, update the Wiki/About guide or diagram in the same change.
- Archify diagrams for docs live in `public/diagrams/`; keep their candidates/receipts under `.archify/wiki-about-*` at the workspace root.
- Reuse `BrandIcon` / `BrandLockup` from `src/components/brand.tsx`; the environment badge comes from `VITE_APP_ENVIRONMENT`. Keep favicons icon-only.
- Keep `npm run build` green. For touched feature logic also run `npm run lint` when practical.

## Current migration status

- TanStack Router file routes replace React Router.
- Template UI/layout/hooks/data-table are retained.
- `results` and `dynamic-params` demonstrate the Query/hook + api boundary.
- Other existing feature pages are in `features/` but still read the demo repository directly; extract their `api/` + `hooks/` before adding more logic.
