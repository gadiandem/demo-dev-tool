import { Link } from '@tanstack/react-router'
import {
  ArrowRight,
  Boxes,
  CheckCircle2,
  Code2,
  Database,
  GitBranch,
  Layers3,
  LockKeyhole,
  Network,
  ShieldCheck,
  Users,
} from 'lucide-react'
import { ArchifyFrame } from '@/components/docs/archify-frame'
import { DocsToc } from '@/components/docs/docs-toc'
import { LegacyFlowReferenceContent } from '@/components/docs/legacy-flow-reference'
import { ResultClassificationReference } from '@/components/docs/result-classification-reference'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'

const toc = [
  { id: 'overview', label: 'System summary' },
  { id: 'as-built', label: 'As-built architecture' },
  { id: 'target', label: 'Target architecture' },
  { id: 'legacy-flows', label: 'Legacy Ecom flows' },
  { id: 'capabilities', label: 'Capability map' },
  { id: 'delivery', label: 'Delivery by role' },
  { id: 'code-flow', label: 'Code flow' },
  { id: 'data-model', label: 'Data & states' },
  { id: 'security', label: 'Security guardrails' },
  { id: 'limits', label: 'Limits & roadmap' },
]

const atAGlance = [
  {
    icon: Boxes,
    value: '2',
    label: 'Product adapters',
    detail: 'Ecom V1 web · Ecom V2 REST',
    tone: 'bg-teal-50 text-teal-700',
  },
  {
    icon: Users,
    value: '5',
    label: 'Demo account scopes',
    detail: 'QA · Admin · 2 Merchant · Product',
    tone: 'bg-sky-50 text-sky-700',
  },
  {
    icon: Layers3,
    value: '14 + 2',
    label: 'Screens',
    detail: '14 workflow screens + Wiki/About',
    tone: 'bg-violet-50 text-violet-700',
  },
  {
    icon: Database,
    value: '0',
    label: 'Real backend calls',
    detail: 'in-memory demo only',
    tone: 'bg-amber-50 text-amber-700',
  },
]

const architecturePillars = [
  {
    icon: Network,
    title: 'UI & routing',
    body: 'TanStack Router file routes, typed search, beforeLoad guard; template-based authenticated shell and shadcn/Radix primitives.',
    tone: 'bg-teal-50 text-teal-700',
  },
  {
    icon: Code2,
    title: 'Feature layers',
    body: 'A page composes feature components; custom hooks own Query/filter state; API modules are the typed data boundary.',
    tone: 'bg-sky-50 text-sky-700',
  },
  {
    icon: Database,
    title: 'Demo data boundary',
    body: 'Feature API modules read services/demo/mock-db and the in-memory checkout-orders store. services/http.ts is prepared for a backend but no feature calls it yet.',
    tone: 'bg-amber-50 text-amber-700',
  },
]

const deliveryRoles = [
  {
    role: 'Product / BA',
    handoff: 'Feature intake → acceptance criteria → UAT',
    evidence: 'Problem, outcome, scope, edge cases, testable DoD; final acceptance.',
  },
  {
    role: 'Design / Architecture',
    handoff: 'Criteria → feature slice + contract',
    evidence: 'Slice boundaries, data/API shape, diagram and architecture decision.',
  },
  {
    role: 'Development',
    handoff: 'Contract → small PR → working slice',
    evidence: 'route → page → component → hook → api/service; build/lint/test evidence.',
  },
  {
    role: 'QA',
    handoff: 'PR → expected vs actual → result class',
    evidence: 'Test case, expected/actual, assertions, result classification, evidence.',
  },
  {
    role: 'Security review',
    handoff: 'Implementation → auth/data review → gate',
    evidence: 'Auth, dependency, secret/PII, least-privilege and token-storage checks.',
  },
  {
    role: 'Release / DevOps',
    handoff: 'Accepted change → versioned release',
    evidence: 'Release notes, runbook, environment config and Wiki/About updates.',
  },
]

const securityCards = [
  {
    icon: LockKeyhole,
    title: 'Session policy',
    body: 'Access token is memory-only. Refresh session lives in sessionStorage, never localStorage. Access 30m, session 8h, idle 15m, refresh leeway 2m.',
  },
  {
    icon: ShieldCheck,
    title: 'Auth boundary',
    body: 'The route beforeLoad guard checks the in-memory user. useSessionWatch handles idle/expiry redirect and safe return path. Sign Up creates a tab-scoped local QA User account (name, email, own password hash) and signs in; @flocash.local stays reserved for demo accounts. Optional login reCAPTCHA is a client-side gate only and requires a token before mock sign-in. No Clerk, SSO or external identity provider.',
  },
  {
    icon: GitBranch,
    title: 'Least privilege',
    body: 'Role × environment × service × feature scope filters data choices such as merchant, environment and service. Production must re-check the full scope on the backend.',
  },
  {
    icon: LockKeyhole,
    title: 'Supply chain & secrets',
    body: 'Template examples and unused auth libraries were removed. No external fonts, analytics or remote brand assets are loaded; optional Google reCAPTCHA loads only when VITE_RECAPTCHA_ENABLED is on. reCAPTCHA secrets are never exposed through VITE_* variables; secrets are never displayed, only references.',
  },
]

const limits = [
  'Most data is in-memory; reloading resets newly added rows, simulated runs and checkout orders. Self-registered accounts and display-name overrides are tab-scoped sessionStorage and disappear when the tab closes.',
  'OAuth2 is simulated locally in the browser; there is no real authorization server, token endpoint, or BFF yet.',
  'The optional login reCAPTCHA loads Google’s v2 checkbox when enabled, but this demo has no backend to call Google siteverify. Production must verify the token server-side with the reCAPTCHA secret key.',
  'There is no backend API: services/http.ts exists, but no feature calls it yet; adapters, queue, and cache are target design only.',
  'The demo menu shows every screen to every account; role scope is not real route-level security. A production backend must enforce permissions.',
  'The AI assistant is a Phase 5 placeholder; it does not call a model or any third-party service.',
  'Results, Dynamic parameters and Checkout orders are the reference slices with hook/API boundaries; other legacy screens are being extracted according to docs/ARCHITECTURE.md.',
]

function SectionHeading({
  eyebrow,
  title,
  description,
}: {
  eyebrow: string
  title: string
  description: string
}) {
  return (
    <div className='mb-4'>
      <div className='text-[11px] font-semibold uppercase tracking-[0.16em] text-teal-700'>
        {eyebrow}
      </div>
      <h2 className='mt-1 text-2xl font-bold tracking-tight text-slate-950'>{title}</h2>
      <p className='mt-2 max-w-3xl text-sm leading-relaxed text-muted-foreground'>
        {description}
      </p>
    </div>
  )
}

export function AboutPage() {
  return (
    <div className='space-y-8'>
      <section className='relative overflow-hidden rounded-3xl border border-slate-800 bg-gradient-to-br from-slate-950 via-teal-950 to-emerald-950 px-6 py-8 text-white sm:px-9 lg:px-10 lg:py-10'>
        <div
          aria-hidden='true'
          className='demo-grid pointer-events-none absolute inset-0 opacity-60'
        />
        <div className='relative max-w-3xl'>
          <Badge
            variant='outline'
            className='border-white/20 bg-white/5 text-teal-200'
          >
            <Network className='me-1 size-3.5' />
            System blueprint
          </Badge>
          <h1 className='mt-4 text-3xl font-bold tracking-tight sm:text-4xl'>
            About Flocash Demo Tool
          </h1>
          <p className='mt-4 max-w-2xl text-sm leading-relaxed text-slate-300 sm:text-base'>
            Enough context for a new member to understand the system layers, how
            capabilities are grouped, what each role hands off, and which limits
            apply. The as-built diagram is current; target design is clearly
            separated.
          </p>
          <div className='mt-6 flex flex-wrap gap-2'>
            <Button asChild>
              <Link to='/wiki'>
                Open user guide
                <ArrowRight />
              </Link>
            </Button>
            <Button
              asChild
              variant='secondary'
              className='border border-white/15 bg-white/10 text-white hover:bg-white/20 hover:text-white'
            >
              <a href='#as-built'>
                View current architecture
                <ArrowRight />
              </a>
            </Button>
          </div>
          <div className='mt-6 flex flex-wrap gap-x-5 gap-y-2 text-xs text-slate-400'>
            <span>Demo 0.5.0</span>
            <span>·</span>
            <span>React + Vite + TanStack</span>
            <span>·</span>
            <span>In-memory data</span>
          </div>
        </div>
      </section>

      <div className='grid gap-8 xl:grid-cols-[230px_minmax(0,1fr)]'>
        <aside className='min-w-0'>
          <div className='xl:sticky xl:top-6'>
            <DocsToc items={toc} />
            <div className='mt-4 rounded-2xl border bg-muted/40 p-4 text-xs leading-relaxed text-muted-foreground'>
              <strong className='text-foreground'>Convention:</strong> architecture
              maps what the system is made of; workflow maps who does what;
              sequence maps the order of calls; ERD maps how data relates; lifecycle
              maps which state a run is in.
            </div>
          </div>
        </aside>

        <div className='min-w-0 space-y-12'>
          <section id='overview' className='scroll-mt-24'>
            <SectionHeading
              eyebrow='System summary'
              title='A demo UI for the payment testing journey'
              description='Flocash Demo Tool is a reviewable demo for the Upgraded Payment Demo Tool: choose a product, configure scope, create a simulated run, and inspect results and evidence. It is built on shadcn-admin-template v2.2.1 (MIT) after removing Clerk and the template example screens.'
            />
            <div className='grid gap-4 sm:grid-cols-2 xl:grid-cols-4'>
              {atAGlance.map((item) => {
                const Icon = item.icon
                return (
                  <Card key={item.label} className='gap-0 py-0'>
                    <CardContent className='flex items-start gap-3 p-5'>
                      <div
                        className={`flex size-10 shrink-0 items-center justify-center rounded-xl ${item.tone}`}
                      >
                        <Icon className='size-5' />
                      </div>
                      <div>
                        <div className='text-2xl font-bold tracking-tight'>
                          {item.value}
                        </div>
                        <div className='text-xs font-medium'>{item.label}</div>
                        <div className='mt-0.5 text-[11px] leading-relaxed text-muted-foreground'>
                          {item.detail}
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                )
              })}
            </div>
            <div className='mt-5 rounded-2xl border bg-card p-5 text-sm leading-relaxed text-muted-foreground'>
              <strong className='text-foreground'>In one sentence:</strong> this is a
              frontend demo running entirely in the browser on simulated data; the
              backend, queue, adapters, and real OAuth2 exist only as target design.
              The as-built diagram below matches the current code.
            </div>
          </section>

          <section id='as-built' className='scroll-mt-24'>
            <SectionHeading
              eyebrow='As-built architecture'
              title='From the user to the mock repository in the current code'
              description='One traced read path: browser → Vite/React entry → TanStack Router → authenticated shell → feature page → feature hook → feature API → in-memory repository. The auth store and Query cache are two cross-cutting state branches.'
            />
            <ArchifyFrame
              title='As-Built Demo Architecture'
              description='The architecture currently running: file routes, UI layers, hooks/Query, API modules, mock repository, and the auth/query branches. The real backend is not connected.'
              src='/diagrams/06-as-built-demo-architecture.html'
              height={1180}
            />
            <div className='mt-5 grid gap-4 md:grid-cols-3'>
              {architecturePillars.map((pillar) => {
                const Icon = pillar.icon
                return (
                  <Card key={pillar.title}>
                    <CardHeader className='pb-2'>
                      <div
                        className={`mb-2 flex size-9 items-center justify-center rounded-lg ${pillar.tone}`}
                      >
                        <Icon className='size-4' />
                      </div>
                      <CardTitle className='text-base'>{pillar.title}</CardTitle>
                    </CardHeader>
                    <CardContent className='text-sm leading-relaxed text-muted-foreground'>
                      {pillar.body}
                    </CardContent>
                  </Card>
                )
              })}
            </div>
            <Alert variant='info' className='mt-4'>
              <Code2 className='size-4' />
              <AlertTitle>Source and conventions</AlertTitle>
              <AlertDescription>
                Detailed conventions live in{' '}
                <code className='rounded bg-background px-1 py-0.5 text-xs'>
                  docs/ARCHITECTURE.md
                </code>{' '}
                and{' '}
                <code className='rounded bg-background px-1 py-0.5 text-xs'>
                  AGENTS.md
                </code>
                . Routes stay thin; new data goes through hook → API; tokens never
                go in localStorage.
              </AlertDescription>
            </Alert>
          </section>

          <section id='target' className='scroll-mt-24'>
            <SectionHeading
              eyebrow='Target architecture · Plan v0.5'
              title='Where each layer will connect once a real backend exists'
              description='This is target design, not as-built: Django API + local OAuth2, FlowRunner, Django-Q2/MySQL queue, Playwright adapter for Ecom V1, and httpx for Ecom V2.'
            />
            <Alert variant='warning' className='mb-4'>
              <ShieldCheck className='size-4' />
              <AlertTitle>Not implemented in this demo</AlertTitle>
              <AlertDescription>
                The backend, queue, and adapters appear only in documentation and
                target architecture. The current demo does not call the FloCash API
                or open a real checkout.
              </AlertDescription>
            </Alert>
            <ArchifyFrame
              title='Configuration-to-Test-Case Platform Map (target design)'
              description='Target architecture from Plan v0.5: configuration, scope resolver, test case library, FlowRunner, queue/worker, and adapters to FloCash test targets.'
              src='/diagrams/01-architecture.html'
              height={1240}
            />
          </section>

          <section id='legacy-flows' className='scroll-mt-24'>
            <SectionHeading
              eyebrow='Legacy source reference · Ecom V1 / V2'
              title='Four checkout flows: entry, hosted screen, service chain and partner actor'
              description='This is the shared reference for About, Wiki, workflow blocks and future AI-generated code. Ecom V1 has one hosted flow only; Ecom V2 has NONE, H2H and 3DS variants. The source lines point to the read-only flocashwallet repository (floecommerce, fcms and common).'
            />
            <LegacyFlowReferenceContent />
          </section>

          <section id='capabilities' className='scroll-mt-24'>
            <SectionHeading
              eyebrow='Feature map'
              title='Capability groups and entry points by role'
              description='The capability tree helps find the screen that matches a job. It only shows containment; see the workflow below for order. More detail is in the Wiki.'
            />
            <ArchifyFrame
              title='Flocash Demo Tool — Capability Map'
              description='Workspace, Administration, Documentation, and Assistance, plus the Wiki/About guides and the Checkout orders reference.'
              src='/diagrams/07-feature-capability-map.html'
              height={2120}
            />
            <div className='mt-4 text-sm text-muted-foreground'>
              Need step-by-step instructions? Open{' '}
              <Link to='/wiki' className='font-medium text-teal-700 underline-offset-4 hover:underline'>
                Wiki / user guide
              </Link>
              . Want the table view? The Wiki has a “Capability map and where to
              start” section.
            </div>
          </section>

          <section id='delivery' className='scroll-mt-24'>
            <SectionHeading
              eyebrow='Software delivery by role'
              title='Who hands off what to whom, and with which artifact'
              description='This is the proposed team playbook for this repo: Product/BA defines, Design/Architecture agrees on the slice and contract, Development builds by layer rules, QA and Security verify, and Release ships with documentation. It is a guide, not an automated CI/CD pipeline.'
            />
            <ArchifyFrame
              title='Software Delivery Playbook by Role'
              description='Six role groups with the main handoffs from intake → criteria → slice/contract → build → QA → security → UAT → release.'
              src='/diagrams/08-software-delivery-playbook.html'
              height={1640}
            />
            <div className='mt-5 overflow-hidden rounded-2xl border'>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className='w-[180px]'>Role</TableHead>
                    <TableHead className='w-[240px]'>Main handoff</TableHead>
                    <TableHead>Artifact / evidence</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {deliveryRoles.map((item) => (
                    <TableRow key={item.role}>
                      <TableCell className='align-top'>
                        <Badge variant='secondary'>{item.role}</Badge>
                      </TableCell>
                      <TableCell className='align-top text-sm text-muted-foreground'>
                        {item.handoff}
                      </TableCell>
                      <TableCell className='align-top text-sm leading-relaxed text-muted-foreground'>
                        {item.evidence}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
            <div className='mt-4 grid gap-4 md:grid-cols-2'>
              <Card>
                <CardHeader className='pb-2'>
                  <CardTitle className='text-base'>Definition of done for a slice</CardTitle>
                </CardHeader>
                <CardContent className='space-y-2 text-sm leading-relaxed text-muted-foreground'>
                  <div className='flex items-start gap-2'>
                    <CheckCircle2 className='mt-0.5 size-4 shrink-0 text-emerald-600' />
                    Acceptance criteria have been verified; no result is ambiguous.
                  </div>
                  <div className='flex items-start gap-2'>
                    <CheckCircle2 className='mt-0.5 size-4 shrink-0 text-emerald-600' />
                    npm run build and npm run lint pass; the main flow has been exercised.
                  </div>
                  <div className='flex items-start gap-2'>
                    <CheckCircle2 className='mt-0.5 size-4 shrink-0 text-emerald-600' />
                    Wiki/About or a diagram is updated when behavior or architecture changes.
                  </div>
                </CardContent>
              </Card>
              <Card>
                <CardHeader className='pb-2'>
                  <CardTitle className='text-base'>Review asks for every member</CardTitle>
                </CardHeader>
                <CardContent className='space-y-2 text-sm leading-relaxed text-muted-foreground'>
                  <div className='flex items-start gap-2'>
                    <CheckCircle2 className='mt-0.5 size-4 shrink-0 text-emerald-600' />
                    The PR links an artifact: screenshot, test evidence, or diagram.
                  </div>
                  <div className='flex items-start gap-2'>
                    <CheckCircle2 className='mt-0.5 size-4 shrink-0 text-emerald-600' />
                    No unexpected dependency, third-party provider, or sensitive data is added.
                  </div>
                  <div className='flex items-start gap-2'>
                    <CheckCircle2 className='mt-0.5 size-4 shrink-0 text-emerald-600' />
                    A reviewer can trace route → feature → hook → API → data.
                  </div>
                </CardContent>
              </Card>
            </div>
          </section>

          <section id='code-flow' className='scroll-mt-24'>
            <SectionHeading
              eyebrow='Code flow'
              title='What happens when Test results opens'
              description='A sequence diagram for one representative read path. It connects screen names to the real code layers and explains why components should not call the repository directly.'
            />
            <ArchifyFrame
              title='Test Results Read Sequence'
              description='A verified read path: route validate search → page → useResultHistory → useQuery → listResults → mock repository snapshot → render selected run.'
              src='/diagrams/03-run-sequence.html'
              height={1410}
            />
            <div className='mt-4 text-sm leading-relaxed text-muted-foreground'>
              Migration status: <strong className='text-foreground'>results</strong>,{' '}
              <strong className='text-foreground'>dynamic-params</strong> and{' '}
              <strong className='text-foreground'>checkout-orders</strong> have full
              hook + API + Query boundaries. Other screens still read the mock
              repository directly and are tracked as technical debt in
              docs/ARCHITECTURE.md.
            </div>
          </section>

          <section id='data-model' className='scroll-mt-24'>
            <SectionHeading
              eyebrow='Data & states'
              title='Entity graph and the lifecycle of a run'
              description='The ERD describes the core business entities in Plan v0.5; the lifecycle describes run states and how results are classified. This is design documentation, not a deployed database schema.'
            />
            <div className='space-y-4'>
              <ArchifyFrame
                title='Entity Graph — Product, Case, Run, Evidence'
                description='Foundation entities: product/adapter, test case, run, assertion, and evidence; relationships show which data travels with a run.'
                src='/diagrams/04-entity-graph.html'
                height={1270}
              />
              <ArchifyFrame
                title='Run Lifecycle and Result States'
                description='State flow from queued/running to the final result; Passed comes only from matching the expected outcome and passing assertions.'
                src='/diagrams/05-run-lifecycle.html'
                height={950}
              />
              <div>
                <h3 className='mb-3 text-base font-semibold'>Result classification reference</h3>
                <ResultClassificationReference />
              </div>
              <p className='text-sm leading-relaxed text-muted-foreground'>
                Ecommerce orders are modelled separately from test runs. The{' '}
                <Link
                  to='/checkouts'
                  className='font-medium text-teal-700 underline-offset-4 hover:underline'
                >
                  Checkout orders
                </Link>{' '}
                screen reads a shared list of V1 hosted and V2 NONE/H2H/3DS orders
                through its feature hook and API. V1 rows expose hosted-page,
                customer and payment fields; V2 rows expose option, partner/flags
                and partner references. A simulated checkout run records an order
                only after the Create order action passes, so the V1 invalid-amount
                case produces no order while a pending 3DS run creates a PENDING
                order. The list is in-memory and resets on reload.
              </p>
            </div>
          </section>

          <section id='security' className='scroll-mt-24'>
            <SectionHeading
              eyebrow='Security guardrails'
              title='Boundaries that exist in the source code'
              description='This is the safety level of a frontend demo, not a replacement for a security review or backend authorization.'
            />
            <div className='grid gap-4 md:grid-cols-2'>
              {securityCards.map((item) => {
                const Icon = item.icon
                return (
                  <Card key={item.title}>
                    <CardHeader className='pb-2'>
                      <div className='mb-2 flex size-9 items-center justify-center rounded-lg bg-emerald-50 text-emerald-700'>
                        <Icon className='size-4' />
                      </div>
                      <CardTitle className='text-base'>{item.title}</CardTitle>
                    </CardHeader>
                    <CardContent className='text-sm leading-relaxed text-muted-foreground'>
                      {item.body}
                    </CardContent>
                  </Card>
                )
              })}
            </div>
          </section>

          <section id='limits' className='scroll-mt-24'>
            <SectionHeading
              eyebrow='Limits & roadmap'
              title='What is real and what is simulated'
              description='Stating limits keeps the team from mistaking the demo for a production system.'
            />
            <Card className='gap-0 py-0'>
              <CardContent className='space-y-3 p-5'>
                {limits.map((item) => (
                  <div key={item} className='flex items-start gap-2.5 text-sm leading-relaxed text-muted-foreground'>
                    <span className='mt-2 size-1.5 shrink-0 rounded-full bg-amber-500' />
                    <span>{item}</span>
                  </div>
                ))}
              </CardContent>
            </Card>
            <div className='mt-5 rounded-2xl border bg-muted/30 p-5 text-sm leading-relaxed text-muted-foreground'>
              <strong className='text-foreground'>Next step for the team:</strong>{' '}
              keep Wiki/About current when adding a screen or changing a data
              boundary; use the as-built diagram for technical review and the target
              diagram when aligning the backend backlog. Every member should be able
              to read at least the Architecture and Capability Map before starting a
              task.
            </div>
          </section>
        </div>
      </div>
    </div>
  )
}
