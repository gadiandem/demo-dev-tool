import { Link } from '@tanstack/react-router'
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  CircleHelp,
  Compass,
  KeyRound,
  Play,
  Settings2,
  ShieldCheck,
  SlidersHorizontal,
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
  { id: 'quick-start', label: 'Quick start' },
  { id: 'roles', label: 'Roles & scope' },
  { id: 'features', label: 'Feature map' },
  { id: 'run-flow', label: 'Run flow' },
  { id: 'legacy-flows', label: 'Ecom flows & legacy map' },
  { id: 'parameters', label: 'Dynamic parameters' },
  { id: 'results', label: 'Reading results' },
  { id: 'session', label: 'Session & safety' },
  { id: 'faq', label: 'FAQ' },
]

const quickStart = [
  {
    icon: KeyRound,
    title: '1 · Sign in and identify your scope',
    body: 'Open /sign-in and enter a demo email with demo, or choose Sign Up to create a local QA User account with your name, email and password. New accounts are stored in this browser tab and sign in automatically. The header badge shows the role and environment in effect. Use the avatar menu to open Profile for display name, profile image and password changes.',
    tone: 'bg-sky-50 text-sky-700',
  },
  {
    icon: Play,
    title: '2 · Choose a product and scope',
    body: 'Open New run and select Ecom V1 or Ecom V2, the environment, merchant account, and a test case. Or pick a shared or custom suite template first, then adjust any input. Only in-scope choices appear.',
    tone: 'bg-teal-50 text-teal-700',
  },
  {
    icon: ShieldCheck,
    title: '3 · Run a simulation and read the evidence',
    body: 'Click Review & run → Run in SANDBOX → view the result. Check the classification, expected/actual values, assertions, evidence and the linked workflow snapshot before concluding.',
    tone: 'bg-emerald-50 text-emerald-700',
  },
  {
    icon: SlidersHorizontal,
    title: '4 · Configure the options you need',
    body: 'When an environment, service, merchant, or option is missing, open Administration to configure it or ask an Admin. This is the setup step for every run.',
    tone: 'bg-amber-50 text-amber-700',
  },
]

const roles = [
  {
    role: 'QA User',
    account: 'qa.user@flocash.local',
    scope: 'SANDBOX, STAGING · Ecom V1 + V2',
    can: 'Create runs, view/edit cases, use shared suites, save private templates, manage own merchant profiles, and view reports.',
  },
  {
    role: 'Administrator',
    account: 'qa.admin@flocash.local',
    scope: 'SANDBOX, STAGING, SECURE · both services',
    can: 'Manage environments, system config, roles, access, and audit. Do not use this account for everyday runs.',
  },
  {
    role: 'Merchant A',
    account: 'merchant-a@flocash.local',
    scope: 'SANDBOX · Ecom V2',
    can: 'Run within the Ecom V2 sandbox; view cases and merchant profiles owned by this account.',
  },
  {
    role: 'Merchant B',
    account: 'merchant-b@flocash.local',
    scope: 'SANDBOX · Ecom V1',
    can: 'Run within the Ecom V1 sandbox; view cases and merchant profiles owned by this account.',
  },
  {
    role: 'Product Approver',
    account: 'product.owner@flocash.local',
    scope: 'SANDBOX, STAGING · both services',
    can: 'Approve access requests and view reports. Useful for checking the Product/BA experience.',
  },
]

const featureGroups = [
  {
    title: 'Workspace — run & review results',
    subtitle: 'For QA, Merchant, and Product roles during day-to-day work.',
    icon: Compass,
    tone: 'bg-teal-50 text-teal-700',
    items: [
      ['Overview', '/', 'Product snapshot: available products and recent runs.'],
      ['New run', '/runs/new', 'Choose Ecom V1/V2 or a suite template, adjust inputs, then review and run a simulation. Save the setup as a private template.'],
      ['Test results', '/runs', 'Run history, filters, classification, assertions, and evidence. Supports deep links with ?run=RUN-…'],
      ['Checkout orders', '/checkouts', 'Unified ecommerce-order list for Ecom V1 hosted checkout and Ecom V2 NONE, H2H and 3DS. Service tabs switch the columns; search, environment, status, flow and date filters narrow the list. Open a row for payer, partner, refs and linked-run details.'],
      ['Test suites', '/suites', 'Shared Ecom V1 and Ecom V2 suite templates (NONE, H2H, 3DS) plus private custom templates. Use, clone, or delete your own templates.'],
      ['Workflows', '/workflows', 'Workflow designer for the single Ecom V1 hosted flow and the Ecom V2 NONE, H2H and 3DS flows. Open a graph to step through it; view a result to see the captured step snapshot.'],
    ],
  },
  {
    title: 'Administration — configure & govern',
    subtitle: 'For Admin, QA lead, or anyone preparing demo data.',
    icon: Settings2,
    tone: 'bg-sky-50 text-sky-700',
    items: [
      ['Test case library', '/cases', 'Search and filter test cases, visibility, version history, editor, and related results.'],
      ['Environments', '/admin/environments', 'Environment registry, services, risk, and allowed status.'],
      ['Merchant profiles', '/admin/merchants', 'Account-owned merchant profiles: service, environment, Active status.'],
      ['System config', '/admin/system-config', 'Environment-scoped dynamic config plus static values; secrets are never stored.'],
      ['Dynamic parameters', '/admin/dynamic-params', 'Manage the flocash_category dictionary: currency, service, payment_option, country.'],
      ['Roles & permissions', '/admin/roles', 'Account × environment × service × feature matrix to understand who can do what.'],
    ],
  },
  {
    title: 'Documentation & assistance',
    subtitle: 'Starting point for new members and roles that need context.',
    icon: BookOpen,
    tone: 'bg-violet-50 text-violet-700',
    items: [
      ['Wiki / user guide', '/wiki', 'Role-based usage guide, run flow, and FAQ.'],
      ['About & architecture', '/about', 'As-built/target architecture, feature map, SDLC, and limits.'],
      ['Release plan', '/release-plan', 'Documentation → Release plan: month-navigable Task timeline with fixed Developer column, wrapped readable task titles, Show daily hours (hours replace task bars inside the same table), per-task time logs, and a CRUD Task list with Story, Log time and no Scope column for 16 fullstack screen tasks titled Screen: <screen> — Huy (Administration screens), Quan (New run, Test results, Checkout orders, Test suites) and Kamoza (Workflows, Wiki / user guide, About & architecture).'],
      ['AI assistant', '/assistant', 'Phase 5 placeholder, flag off. No real AI assistant yet.'],
    ],
  },
]

const parameters = [
  ['currency / currency_code', 'New run', 'Currency choices in the run form.'],
  ['payment_option / payment_option', 'New run', 'Payment option for Ecom V2.'],
  ['service / service_code', 'Test results', 'Source for the service filter.'],
  ['country / country_code', 'Catalog', 'Country catalog for other selectors.'],
]

const faqs = [
  [
    "Why don't I see a merchant when creating a run?",
    'The merchant must be owned by this account, match the service + environment, and be Active. Check Merchant profiles; admin access does not bypass ownership.',
  ],
  [
    'Why is the service, currency, or payment option list empty?',
    'Check Dynamic parameters: the row needs the right table_name + field_name, active status, and a valid order. New run reads currency/payment_option; Test results reads service.',
  ],
  [
    'I added data, but it disappeared after reload?',
    'Most demo data is in-memory; reloading resets the mock repository. Profile image overrides and private suite templates are stored in localStorage. Release plan can use a shared Vercel Function and Upstash Redis when remote sync is explicitly enabled; otherwise it uses browser localStorage. Use Reset baseline on Release plan to restore its seed data. Other features still have no real backend.',
  ],
  [
    'How do I change the release plan?',
    'Open Release plan (/release-plan) under Documentation. It contains only Task timeline and Task list. Task timeline is a month-navigable calendar matrix: use Previous month, Next month, the month picker or Plan month; headers are every day of that month, Saturday/Sunday columns stay visible but are disabled, rows are Huy, Quan and Kamoza, and task bars span their calendar dates. The Developer column stays fixed while day columns scroll horizontally. Task titles wrap inside their bars up to five lines (only then an ellipsis), so longer multi-day titles remain readable. Check Show daily hours to replace the task bars inside the same table with per-developer/day hour inputs. Enter 0–8 hours per task working day in those cells (save on blur/Enter) or in the task dialog; the Task list Log time column shows logged / planned hours where planned = workdays × 8h (a 3-day task allows 24h). Start and end dates are planned task dates and are not changed by logging hours; shortening the range drops logs outside its working days. Click a bar or Edit in the Task list to open the editor; Start date and End date use the shared shadcn DatePicker. The Task list uses Story as the function label and has no Scope column. The Task list can Add task, Edit and Delete with confirmation. Developer names in the timeline row headers are inline-editable. Workdays exclude weekends and recalculate immediately. Remote sync is OFF by default; when the build flag VITE_RELEASE_PLAN_REMOTE_ENABLED=true and Redis are configured, Shared autosave saves to the shared plan and other viewers of the same ?plan= link see updates within about 5 seconds. Copy share link copies /release-plan?plan=main (use ?plan=<id> for another shared plan). Otherwise, or when the first remote request fails, Local only means edits persist only in this browser localStorage and the Task list still loads. After a failure this tab skips remote calls for 5 minutes. Reset baseline restores the seeded 16 screen tasks for the active plan.',
  ],
  [
    'Why was I redirected to the sign-in page?',
    'Your session expired or was idle for more than 15 minutes. Sign in again and the app returns to the previous path if it is safe.',
  ],
  [
    'I am an Admin, but I can still see the Workspace menu?',
    'The demo shows the full menu for review. Role scope filters data choices and availability, not real route-level security. A production backend must enforce permissions.',
  ],
  [
    'Does a run call the FloCash API or open a real browser?',
    'No. Run in SANDBOX is a browser-side simulation; it does not call FloCash APIs, OAuth2 providers, Playwright, or a real checkout.',
  ],
  [
    'Where can I see the ecommerce orders created by checkout runs?',
    'Open Checkout orders (/checkouts). Switch the service tabs to see hosted V1 columns (hosted page, customer, payment) or V2 columns (option, partner/flags, partner refs). A checkout order is recorded after the workflow reaches Create order; Ecom V1 invalid-amount runs fail before that action, while 3DS runs appear as PENDING. New simulated orders stay until the page is reloaded.',
  ],
  [
    'I changed my demo password. How do I restore the default?',
    "Open Profile from the avatar menu to change it again. Because this is a tab-scoped demo, closing the tab also restores the default password: demo.",
  ],
  [
    'How do I create an account?',
    'Choose Sign Up below the Login button on /sign-in. Enter full name, email, password and confirm password; no other fields are required. The new QA User account signs in automatically and is kept in this browser tab, so closing the tab removes it. @flocash.local addresses are reserved for the built-in demo accounts; registered accounts use their own password and never receive Admin scope.',
  ],
  [
    'How do I change my profile image?',
    'Open Profile and use the Profile image card. Paste a direct image URL or upload a PNG, JPG or WebP file up to 2 MB, preview it, then save. The image updates the header, sidebar and profile card; a broken remote link falls back to initials.',
  ],
  [
    'How do shared suite templates differ from my templates?',
    'Shared templates are built in for everyone: one Ecom V1 hosted checkout and three Ecom V2 options (NONE, H2H, 3DS). My templates are private to the signed-in email. Pick a template in New run to prefill its inputs, edit what you need, then review and run. Use Save as template to keep a custom copy for reuse.',
  ],
  [
    'How do workflows connect to test cases and results?',
    'Each test case stores a workflowId matching its product and option. Running the case captures step-by-step outcomes from that workflow. Click View result to open the full result detail page, which shows a read-only workflow graph with coloured step states plus the snapshot log; View workflow opens the editable graph. Ecom V1 has one hosted flow only, while Ecom V2 has NONE, H2H and 3DS flows.',
  ],
  [
    'Which Ecom V2 payment options have suites?',
    'NONE, H2H and 3DS each have a separate shared suite and default test case. NONE and H2H expect SUCCESS; 3DS opens a challenge and is classified Pending, not Passed. You can still change the input or default case before running.',
  ],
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

export function WikiPage() {
  return (
    <div className='space-y-8'>
      <section className='relative overflow-hidden rounded-3xl border border-slate-800 bg-gradient-to-br from-slate-950 via-slate-900 to-teal-950 px-6 py-8 text-white sm:px-9 lg:px-10 lg:py-10'>
        <div
          aria-hidden='true'
          className='demo-grid pointer-events-none absolute inset-0 opacity-60'
        />
        <div className='relative max-w-3xl'>
          <Badge
            variant='outline'
            className='border-white/20 bg-white/5 text-teal-200'
          >
            <BookOpen className='me-1 size-3.5' />
            User guide
          </Badge>
          <h1 className='mt-4 text-3xl font-bold tracking-tight sm:text-4xl'>
            Flocash Demo Tool — Operations Wiki
          </h1>
          <p className='mt-4 max-w-2xl text-sm leading-relaxed text-slate-300 sm:text-base'>
            One place for QA, Admin, Merchant, and Product members to understand
            where they are, what they can select, what needs configuring, and how
            to read a result. Start with a small run, then open a diagram when you
            need the full flow.
          </p>
          <div className='mt-6 flex flex-wrap gap-2'>
            <Button asChild>
              <a href='#quick-start'>
                Quick start
                <ArrowRight />
              </a>
            </Button>
            <Button
              asChild
              variant='secondary'
              className='border border-white/15 bg-white/10 text-white hover:bg-white/20 hover:text-white'
            >
              <Link to='/about'>About & system architecture</Link>
            </Button>
          </div>
          <div className='mt-6 flex flex-wrap gap-x-5 gap-y-2 text-xs text-slate-400'>
            <span>For every team role</span>
            <span>·</span>
            <span>Demo 0.5.0</span>
            <span>·</span>
            <span>Updated 24 Dec 2026</span>
          </div>
        </div>
      </section>

      <div className='grid gap-8 xl:grid-cols-[230px_minmax(0,1fr)]'>
        <aside className='min-w-0'>
          <div className='xl:sticky xl:top-6'>
            <DocsToc items={toc} />
            <div className='mt-4 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-xs leading-relaxed text-amber-950'>
              <strong>Quick reminder:</strong> this is an in-memory demo. Do not
              enter real payment details, secrets, or customer data.
            </div>
          </div>
        </aside>

        <div className='min-w-0 space-y-12'>
          <section id='quick-start' className='scroll-mt-24'>
            <SectionHeading
              eyebrow='Start in four steps'
              title='From sign-in to evidence in one pass'
              description='Every step has something you can observe. If step 2 has no choices, go back to configuration in step 4 or ask an Admin.'
            />
            <div className='grid gap-4 md:grid-cols-2'>
              {quickStart.map((step) => {
                const Icon = step.icon
                return (
                  <Card key={step.title} className='gap-0 py-0'>
                    <CardContent className='p-5'>
                      <div
                        className={`mb-3 flex size-10 items-center justify-center rounded-xl ${step.tone}`}
                      >
                        <Icon className='size-5' />
                      </div>
                      <div className='font-semibold'>{step.title}</div>
                      <p className='mt-1.5 text-sm leading-relaxed text-muted-foreground'>
                        {step.body}
                      </p>
                    </CardContent>
                  </Card>
                )
              })}
            </div>
            <Alert variant='info' className='mt-5'>
              <CircleHelp className='size-4' />
              <AlertTitle>Account to start with</AlertTitle>
              <AlertDescription>
                Use <span className='font-mono'>qa.user@flocash.local</span> with
                password <span className='font-mono'>demo</span>. This account has
                QA scope, Ecom V1 + Ecom V2, and SANDBOX + STAGING. Alternatively
                choose Sign Up to create your own local QA User account.
              </AlertDescription>
            </Alert>
          </section>

          <section id='roles' className='scroll-mt-24'>
            <SectionHeading
              eyebrow='Who does what'
              title='Roles and scope in this demo'
              description='Demo accounts use the password demo and derive their role from the email. Self-registered accounts use their own password and receive QA User scope only. Role scope is simulated data, not a real backend security boundary.'
            />
            <div className='overflow-hidden rounded-2xl border'>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className='w-[170px]'>Role</TableHead>
                    <TableHead className='w-[190px]'>Demo account</TableHead>
                    <TableHead>Scope & main responsibilities</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {roles.map((item) => (
                    <TableRow key={item.account}>
                      <TableCell className='align-top'>
                        <Badge variant='secondary'>{item.role}</Badge>
                      </TableCell>
                      <TableCell className='align-top font-mono text-xs text-muted-foreground'>
                        {item.account}
                      </TableCell>
                      <TableCell className='align-top'>
                        <div className='text-sm font-medium'>{item.scope}</div>
                        <div className='mt-1 text-xs leading-relaxed text-muted-foreground'>
                          {item.can}
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
            <p className='mt-3 flex items-start gap-2 text-xs leading-relaxed text-muted-foreground'>
              <Users className='mt-0.5 size-4 shrink-0' />
              <span>
                New member tip: start with QA User to see the main flow; then try
                Admin to understand configuration and Product Approver to see the
                approver's perspective.
              </span>
            </p>
          </section>

          <section id='features' className='scroll-mt-24'>
            <SectionHeading
              eyebrow='Feature map'
              title='Capability map and where to start'
              description='The tree below shows the available capability groups. Click a name in the list to open its screen; the map does not show call order.'
            />
            <ArchifyFrame
              title='Flocash Demo Tool — Capability Map'
              description='Capability map of the demo: Workspace for running and reviewing evidence, Administration for configuration and access, Documentation for onboarding, and Assistance as a placeholder.'
              src='/diagrams/07-feature-capability-map.html'
              height={2120}
            />
            <div className='mt-5 grid gap-4 lg:grid-cols-3'>
              {featureGroups.map((group) => {
                const Icon = group.icon
                return (
                  <Card key={group.title}>
                    <CardHeader className='pb-3'>
                      <div
                        className={`mb-2 flex size-9 items-center justify-center rounded-lg ${group.tone}`}
                      >
                        <Icon className='size-4' />
                      </div>
                      <CardTitle className='text-base'>{group.title}</CardTitle>
                      <p className='text-xs leading-relaxed text-muted-foreground'>
                        {group.subtitle}
                      </p>
                    </CardHeader>
                    <CardContent className='space-y-2.5'>
                      {group.items.map(([name, href, description]) => (
                        <div key={href}>
                          <a
                            href={href}
                            className='text-sm font-medium text-teal-700 underline-offset-4 hover:underline'
                          >
                            {name}
                          </a>
                          <p className='text-xs leading-relaxed text-muted-foreground'>
                            {description}
                          </p>
                        </div>
                      ))}
                    </CardContent>
                  </Card>
                )
              })}
            </div>
          </section>

          <section id='run-flow' className='scroll-mt-24'>
            <SectionHeading
              eyebrow='End-to-end user flow'
              title='From configuration to a run with evidence'
              description='This is the target business flow: Admin prepares configuration; a user within scope selects environment, merchant, and case, then runs; results must be classified unambiguously. The backend portion is target design and is not connected in this demo.'
            />
            <ArchifyFrame
              title='From Configuration to a Test Case Run'
              description='Who configures what first, what is selected when creating a run, which guardrail blocks a request, and what evidence is produced.'
              src='/diagrams/02-business-workflow.html'
              height={1200}
            />
            <div className='mt-5 grid gap-4 md:grid-cols-3'>
              <Card>
                <CardHeader className='pb-2'>
                  <CardTitle className='flex items-center gap-2 text-base'>
                    <CheckCircle2 className='size-4 text-teal-700' />
                    Before running
                  </CardTitle>
                </CardHeader>
                <CardContent className='text-sm leading-relaxed text-muted-foreground'>
                  Check the environment, service, merchant account, and saved case.
                  If a choice is wrong, return to configuration instead of forcing a
                  run.
                </CardContent>
              </Card>
              <Card>
                <CardHeader className='pb-2'>
                  <CardTitle className='flex items-center gap-2 text-base'>
                    <Play className='size-4 text-teal-700' />
                    While running
                  </CardTitle>
                </CardHeader>
                <CardContent className='text-sm leading-relaxed text-muted-foreground'>
                  Pick a shared or custom suite template (or enter inputs directly),
                  check the run context in the confirmation dialog, then run the
                  simulation. View result opens the full result detail page with a
                  read-only workflow snapshot.
                </CardContent>
              </Card>
              <Card>
                <CardHeader className='pb-2'>
                  <CardTitle className='flex items-center gap-2 text-base'>
                    <ShieldCheck className='size-4 text-teal-700' />
                    After running
                  </CardTitle>
                </CardHeader>
                <CardContent className='text-sm leading-relaxed text-muted-foreground'>
                  Read the classification, expected/actual values, assertions,
                  evidence and the workflow snapshot. Each step is Passed, Failed,
                  Pending or Skipped. Only Passed is a real pass;
                  Pending/Incomplete/Unknown are not conclusive.
                </CardContent>
              </Card>
            </div>
          </section>

          <section id='legacy-flows' className='scroll-mt-24'>
            <SectionHeading
              eyebrow='Legacy service map'
              title='Four Ecom checkout flows: entry, hosted screen, service chain and partner actor'
              description='Use this shared reference when explaining a run, changing a workflow block or asking an AI to generate code. Ecom V1 has one hosted flow; only Ecom V2 has NONE, H2H and 3DS variants. The source references point to the read-only flocashwallet legacy repository.'
            />
            <LegacyFlowReferenceContent />
          </section>

          <section id='parameters' className='scroll-mt-24'>
            <SectionHeading
              eyebrow='Administration'
              title='One dictionary table, many consumers'
              description='Dynamic parameters manage flocash_category rows. One row can feed several screens; changing order or active state changes the order and availability of choices. Use the row actions to view, edit, clone or delete; delete always asks for confirmation.'
            />
            <div className='overflow-hidden rounded-2xl border'>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>table_name / field_name</TableHead>
                    <TableHead>Affects</TableHead>
                    <TableHead>Notes</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {parameters.map(([field, screen, note]) => (
                    <TableRow key={field}>
                      <TableCell className='font-mono text-xs'>{field}</TableCell>
                      <TableCell>
                        <Badge variant='outline'>{screen}</Badge>
                      </TableCell>
                      <TableCell className='text-sm text-muted-foreground'>
                        {note}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
            <Alert variant='warning' className='mt-4'>
              <SlidersHorizontal className='size-4' />
              <AlertTitle>Added a row but the dropdown did not change?</AlertTitle>
              <AlertDescription>
                Check the exact table_name/field_name pair, Active status, and order.
                Reopen the target screen after saving; if it is still missing, see
                the FAQ below.
              </AlertDescription>
            </Alert>
          </section>

          <section id='results' className='scroll-mt-24'>
            <SectionHeading
              eyebrow='Reading results'
              title='Do not infer a verdict from a colored dot'
              description='Every run has a result class, assertions, and evidence. Understand the states before reporting pass/fail to the team.'
            />
            <ArchifyFrame
              title='Run Lifecycle and Result States'
              description='The lifecycle of a run and the states Passed, Failed, Pending, Incomplete, Skipped, Unknown, and Tool error.'
              src='/diagrams/05-run-lifecycle.html'
              height={950}
            />
            <div className='mt-5'>
              <h3 className='mb-3 text-base font-semibold'>Result classification reference</h3>
              <ResultClassificationReference />
            </div>
            <p className='mt-4 text-sm text-muted-foreground'>
              Need detail? Open{' '}
              <Link to='/runs' className='font-medium text-teal-700 underline-offset-4 hover:underline'>
                Test results
              </Link>{' '}
              and choose a row, or use the query <code>?run=RUN-…</code>. See also{' '}
              <Link to='/about' className='font-medium text-teal-700 underline-offset-4 hover:underline'>
                About & architecture
              </Link>{' '}
              for the sequence and entity diagrams.
            </p>
          </section>

          <section id='session' className='scroll-mt-24'>
            <SectionHeading
              eyebrow='Session & safety'
              title='What to remember about data and sign-in'
              description='The demo simulates local OAuth2 and does not store long-lived tokens in localStorage. It is still synthetic data—never use real payment information.'
            />
            <div className='grid gap-4 md:grid-cols-3'>
              <Card>
                <CardHeader className='pb-2'>
                  <CardTitle className='text-base'>Tokens & session</CardTitle>
                </CardHeader>
                <CardContent className='text-sm leading-relaxed text-muted-foreground'>
                  Access token in memory; refresh session in sessionStorage. Access
                  30 minutes, session 8 hours, idle 15 minutes, proactive refresh 2
                  minutes before expiry.
                </CardContent>
              </Card>
              <Card>
                <CardHeader className='pb-2'>
                  <CardTitle className='text-base'>No SSO/Clerk</CardTitle>
                </CardHeader>
                <CardContent className='text-sm leading-relaxed text-muted-foreground'>
                  There is no Clerk, SSO, or third-party identity provider. OAuth2 is
                  simulated in the browser only.
                </CardContent>
              </Card>
              <Card>
                <CardHeader className='pb-2'>
                  <CardTitle className='text-base'>Do not enter real data</CardTitle>
                </CardHeader>
                <CardContent className='text-sm leading-relaxed text-muted-foreground'>
                  Do not enter card numbers, passwords, secrets, or customer data.
                  Demo data is in-memory and can reset at any time.
                </CardContent>
              </Card>
            </div>
          </section>

          <section id='faq' className='scroll-mt-24'>
            <SectionHeading
              eyebrow='Quick answers'
              title='Frequently asked questions'
              description='Common situations when reviewing the demo or onboarding new members.'
            />
            <div className='space-y-3'>
              {faqs.map(([question, answer]) => (
                <details
                  key={question}
                  className='group rounded-xl border bg-card px-4 py-3 open:bg-muted/30'
                >
                  <summary className='cursor-pointer list-none font-medium marker:hidden'>
                    <span className='flex items-start justify-between gap-4'>
                      <span>{question}</span>
                      <span className='text-lg leading-none text-muted-foreground transition-transform group-open:rotate-45'>
                        +
                      </span>
                    </span>
                  </summary>
                  <p className='mt-3 max-w-4xl text-sm leading-relaxed text-muted-foreground'>
                    {answer}
                  </p>
                </details>
              ))}
            </div>
          </section>
        </div>
      </div>
    </div>
  )
}
