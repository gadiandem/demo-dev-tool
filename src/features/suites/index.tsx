import * as React from 'react'
import { Link } from '@tanstack/react-router'
import {
  Bookmark,
  Copy,
  Layers3,
  LockKeyhole,
  Play,
  Plus,
  Search,
  Trash2,
  Users,
} from 'lucide-react'
import { toast } from 'sonner'
import { ConfirmDialog } from '@/components/confirm-dialog'
import { TablePagination } from '@/components/data-table/table-pagination'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { useAuth } from '@/features/auth/hooks/use-auth'
import {
  useCloneSuiteTemplate,
  useDeleteSuiteTemplate,
  useSuiteTemplates,
} from '@/features/suite-templates/hooks/use-suite-templates'
import type { SuiteTemplate } from '@/features/suite-templates/types'
import { useTablePagination } from '@/hooks/use-table-pagination'
import { getSuiteCaseName, getSuiteProductName } from './api/suites.api'

type ScopeFilter = 'all' | 'shared' | 'custom'
type ServiceFilter = 'all' | 'ecom-v1' | 'ecom-v2'
type OptionFilter = 'all' | 'NONE' | 'H2H' | '3DS'

const optionVariant: Record<
  string,
  'secondary' | 'info' | 'warning' | 'outline'
> = {
  NONE: 'secondary',
  H2H: 'info',
  '3DS': 'warning',
}

export function SuitesPage() {
  const { user } = useAuth()
  const templates = useSuiteTemplates().data ?? []
  const cloneTemplate = useCloneSuiteTemplate()
  const deleteTemplate = useDeleteSuiteTemplate()
  const [search, setSearch] = React.useState('')
  const [scopeFilter, setScopeFilter] = React.useState<ScopeFilter>('all')
  const [serviceFilter, setServiceFilter] =
    React.useState<ServiceFilter>('all')
  const [optionFilter, setOptionFilter] = React.useState<OptionFilter>('all')
  const [deleteTarget, setDeleteTarget] = React.useState<SuiteTemplate | null>(
    null
  )

  const sharedCount = templates.filter(
    (template) => template.scope === 'shared'
  ).length
  const customCount = templates.filter(
    (template) => template.scope === 'custom'
  ).length
  const ecomV2OptionCount = new Set(
    templates
      .filter((template) => template.option)
      .map((template) => template.option)
  ).size

  const normalizedSearch = search.trim().toLowerCase()
  const filtered = templates.filter((template) => {
    const matchesSearch =
      !normalizedSearch ||
      [
        template.name,
        template.description,
        template.caseId,
        template.ownerName,
        template.tags.join(' '),
        template.option ?? '',
      ].some((value) => value.toLowerCase().includes(normalizedSearch))
    const matchesScope =
      scopeFilter === 'all' || template.scope === scopeFilter
    const matchesService =
      serviceFilter === 'all' || template.service === serviceFilter
    const matchesOption =
      optionFilter === 'all' || template.option === optionFilter
    return (
      matchesSearch &&
      matchesScope &&
      matchesService &&
      matchesOption
    )
  })
  const pagination = useTablePagination(filtered, {
    initialPageSize: 5,
    resetKey: `${normalizedSearch}|${scopeFilter}|${serviceFilter}|${optionFilter}`,
  })

  const handleClone = (template: SuiteTemplate) => {
    void cloneTemplate
      .mutateAsync(template.id)
      .then((copy) => {
        toast.success(`Copied to My templates: ${copy.name}.`)
      })
      .catch((error: unknown) => {
        toast.error(
          error instanceof Error ? error.message : 'Unable to clone template.'
        )
      })
  }

  const handleDelete = () => {
    if (!deleteTarget) return
    void deleteTemplate
      .mutateAsync(deleteTarget.id)
      .then(() => {
        toast.success(`Deleted template: ${deleteTarget.name}.`)
        setDeleteTarget(null)
      })
      .catch((error: unknown) => {
        toast.error(
          error instanceof Error ? error.message : 'Unable to delete template.'
        )
      })
  }

  return (
    <div className='space-y-6'>
      <div className='flex flex-col gap-4 md:flex-row md:items-end md:justify-between'>
        <div>
          <div className='mb-2 text-xs font-semibold uppercase tracking-[0.16em] text-teal-700'>
            Reusable test setups
          </div>
          <h1 className='text-3xl font-bold tracking-tight text-slate-950'>
            Test suites &amp; templates
          </h1>
          <p className='mt-2 max-w-3xl text-sm leading-relaxed text-muted-foreground'>
            Choose a ready suite for Ecom V1 or an Ecom V2 payment option, load
            its inputs into New run, then edit any field before testing. Save
            your own setup as a private template and reuse it later.
          </p>
        </div>
        <Button asChild>
          <Link to='/runs/new'>
            <Plus className='size-4' />
            Create from New run
          </Link>
        </Button>
      </div>

      <div className='grid gap-4 sm:grid-cols-3'>
        <Metric
          icon={Users}
          label='Shared library'
          value={String(sharedCount)}
          detail='Available to every signed-in member'
          tone='bg-teal-50 text-teal-700'
        />
        <Metric
          icon={Bookmark}
          label='My templates'
          value={String(customCount)}
          detail={user?.email ?? 'Signed-in account'}
          tone='bg-violet-50 text-violet-700'
        />
        <Metric
          icon={Layers3}
          label='Ecom V2 variants'
          value={String(ecomV2OptionCount)}
          detail='NONE · H2H · 3DS'
          tone='bg-sky-50 text-sky-700'
        />
      </div>

      <Card>
        <CardHeader>
          <CardTitle className='text-base'>Template library</CardTitle>
          <CardDescription>
            Shared templates are managed by the demo team. My templates are
            filtered to the signed-in member and stored in this browser.
          </CardDescription>
        </CardHeader>
        <CardContent className='space-y-4'>
          <div className='flex flex-col gap-3 xl:flex-row xl:items-center xl:justify-between'>
            <Tabs
              value={scopeFilter}
              onValueChange={(value) => setScopeFilter(value as ScopeFilter)}
            >
              <TabsList>
                <TabsTrigger value='all'>All templates</TabsTrigger>
                <TabsTrigger value='shared'>Shared library</TabsTrigger>
                <TabsTrigger value='custom'>My templates</TabsTrigger>
              </TabsList>
            </Tabs>
            <div className='flex flex-col gap-2 sm:flex-row sm:flex-wrap'>
              <div className='relative min-w-[210px] flex-1'>
                <Search className='pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground' />
                <Input
                  aria-label='Search suite templates'
                  placeholder='Search name, tag or case...'
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                  className='pl-9'
                />
              </div>
              <Select
                value={serviceFilter}
                onValueChange={(value) =>
                  setServiceFilter(value as ServiceFilter)
                }
              >
                <SelectTrigger
                  aria-label='Filter templates by service'
                  className='w-full sm:w-[150px]'
                >
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value='all'>All services</SelectItem>
                  <SelectItem value='ecom-v1'>Ecom V1</SelectItem>
                  <SelectItem value='ecom-v2'>Ecom V2</SelectItem>
                </SelectContent>
              </Select>
              <Select
                value={optionFilter}
                onValueChange={(value) =>
                  setOptionFilter(value as OptionFilter)
                }
              >
                <SelectTrigger
                  aria-label='Filter templates by option'
                  className='w-full sm:w-[150px]'
                >
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value='all'>All options</SelectItem>
                  <SelectItem value='NONE'>NONE</SelectItem>
                  <SelectItem value='H2H'>H2H</SelectItem>
                  <SelectItem value='3DS'>3DS</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className='overflow-x-auto rounded-lg border'>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Template</TableHead>
                  <TableHead>Service</TableHead>
                  <TableHead>Option</TableHead>
                  <TableHead className='hidden 2xl:table-cell'>Environment</TableHead>
                  <TableHead>Default case</TableHead>
                  <TableHead>Access</TableHead>
                  <TableHead className='text-right'>Action</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {pagination.pageItems.length === 0 ? (
                  <TableRow>
                    <TableCell
                      colSpan={7}
                      className='py-12 text-center text-sm text-muted-foreground'
                    >
                      {scopeFilter === 'custom' && customCount === 0
                        ? 'No private templates yet. Open New run, set the inputs, then choose Save as template.'
                        : 'No templates match the current filters.'}
                    </TableCell>
                  </TableRow>
                ) : (
                  pagination.pageItems.map((template) => {
                    return (
                      <TableRow key={template.id}>
                        <TableCell className='min-w-[240px]'>
                          <div className='font-medium text-slate-900'>
                            {template.name}
                          </div>
                          <div
                            className='mt-0.5 line-clamp-2 max-w-[340px] text-xs leading-relaxed text-muted-foreground'
                            title={template.description}
                          >
                            {template.description}
                          </div>
                          <div className='mt-1.5 flex flex-wrap gap-1'>
                            {template.tags.slice(0, 3).map((tag) => (
                              <span
                                key={tag}
                                className='rounded bg-muted px-1.5 py-0.5 font-mono text-[10px] text-muted-foreground'
                              >
                                {tag}
                              </span>
                            ))}
                          </div>
                        </TableCell>
                        <TableCell>
                          <Badge
                            variant={
                              template.service === 'ecom-v1'
                                ? 'outline'
                                : 'secondary'
                            }
                          >
                            {getSuiteProductName(template.service)}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          {template.option ? (
                            <Badge
                              variant={
                                optionVariant[template.option] ?? 'outline'
                              }
                            >
                              {template.option}
                            </Badge>
                          ) : (
                            <span className='text-xs text-muted-foreground'>
                              Hosted web
                            </span>
                          )}
                        </TableCell>
                        <TableCell className='hidden 2xl:table-cell'>
                          <Badge variant='outline'>{template.environment}</Badge>
                        </TableCell>
                        <TableCell className='min-w-[210px]'>
                          <div className='font-mono text-[11px] text-slate-700'>
                            {template.caseId}
                          </div>
                          <div
                            className='mt-0.5 max-w-[220px] truncate text-[11px] text-muted-foreground'
                            title={getSuiteCaseName(template.caseId)}
                          >
                            {getSuiteCaseName(template.caseId)}
                          </div>
                        </TableCell>
                        <TableCell>
                          {template.scope === 'shared' ? (
                            <div className='flex flex-col gap-1'>
                              <Badge variant='secondary'>
                                <Users />
                                Shared
                              </Badge>
                              <span className='text-[10px] text-muted-foreground'>
                                Everyone
                              </span>
                            </div>
                          ) : (
                            <div className='flex flex-col gap-1'>
                              <Badge variant='outline'>
                                <LockKeyhole />
                                Private
                              </Badge>
                              <span className='text-[10px] text-muted-foreground'>
                                {template.ownerName}
                              </span>
                            </div>
                          )}
                        </TableCell>
                        <TableCell className='text-right'>
                          <div className='flex items-center justify-end gap-1'>
                            <Button asChild size='sm'>
                              <Link
                                to='/runs/new'
                                search={{
                                  product: template.service,
                                  template: template.id,
                                  case: template.caseId,
                                }}
                              >
                                <Play />
                                Use
                              </Link>
                            </Button>
                            <Button
                              type='button'
                              variant='outline'
                              size='icon'
                              className='size-8'
                              onClick={() => handleClone(template)}
                              disabled={cloneTemplate.isPending}
                              aria-label={`Clone ${template.name}`}
                              title='Clone to My templates'
                            >
                              <Copy className='size-4' />
                            </Button>
                            {template.scope === 'custom' && (
                              <Button
                                type='button'
                                variant='ghost'
                                size='icon'
                                className='size-8 text-destructive hover:text-destructive'
                                aria-label={`Delete ${template.name}`}
                                title='Delete template'
                                onClick={() => setDeleteTarget(template)}
                              >
                                <Trash2 className='size-4' />
                              </Button>
                            )}
                          </div>
                        </TableCell>
                      </TableRow>
                    )
                  })
                )}
              </TableBody>
            </Table>
          </div>

          <TablePagination
            page={pagination.page}
            pageSize={pagination.pageSize}
            totalItems={pagination.totalItems}
            totalPages={pagination.totalPages}
            onPageChange={pagination.setPage}
            onPageSizeChange={pagination.setPageSize}
            itemLabel='suite templates'
          />
        </CardContent>
      </Card>

      <div className='rounded-lg border border-dashed bg-white px-4 py-3 text-xs leading-relaxed text-muted-foreground'>
        Template input preview: Ecom V2 has three distinct option suites —
        NONE, H2H and 3DS. Choosing a template pre-fills New run only; it does
        not start a run by itself. Custom templates are visible only to their
        owner.
      </div>

      <ConfirmDialog
        open={deleteTarget !== null}
        onOpenChange={(open) => {
          if (!open && !deleteTemplate.isPending) setDeleteTarget(null)
        }}
        title='Delete your template?'
        desc={
          deleteTarget
            ? `Delete "${deleteTarget.name}" from your private templates? This cannot be undone.`
            : ''
        }
        confirmText='Delete template'
        destructive
        isLoading={deleteTemplate.isPending}
        handleConfirm={handleDelete}
      />
    </div>
  )
}

function Metric({
  icon: Icon,
  label,
  value,
  detail,
  tone,
}: {
  icon: React.ComponentType<{ className?: string }>
  label: string
  value: string
  detail: string
  tone: string
}) {
  return (
    <Card className='gap-0 py-0'>
      <CardContent className='flex items-start gap-3 p-5'>
        <div
          className={`flex size-10 shrink-0 items-center justify-center rounded-lg ${tone}`}
        >
          <Icon className='size-4' />
        </div>
        <div className='min-w-0'>
          <div className='text-xs font-medium uppercase tracking-wide text-muted-foreground'>
            {label}
          </div>
          <div className='mt-1 text-2xl font-bold tracking-tight text-slate-950'>
            {value}
          </div>
          <div className='mt-0.5 truncate text-[11px] text-muted-foreground'>
            {detail}
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
