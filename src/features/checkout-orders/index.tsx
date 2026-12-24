import * as React from 'react'
import { Link } from '@tanstack/react-router'
import {
  Braces,
  CircleAlert,
  Globe,
  Plus,
  RotateCcw,
  Search,
  ShoppingCart,
} from 'lucide-react'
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
import { Label } from '@/components/ui/label'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs'
import type {
  CheckoutOrder,
  CheckoutOrderStatus,
} from '@/services/demo/checkout-orders'
import { useTablePagination } from '@/hooks/use-table-pagination'
import { CheckoutOrderDetailDialog } from './components/checkout-order-detail-dialog'
import { CheckoutOrdersTable } from './components/checkout-orders-table'
import {
  useCheckoutOrders,
  type CheckoutFlowFilter,
  type CheckoutServiceFilter,
} from './hooks/use-checkout-orders'

export function CheckoutOrdersPage() {
  const {
    orders,
    filtered,
    search,
    setSearch,
    serviceFilter,
    changeService,
    environmentFilter,
    setEnvironmentFilter,
    environmentOptions,
    statusFilter,
    setStatusFilter,
    statusOptions,
    flowFilter,
    setFlowFilter,
    flowOptions,
    fromDate,
    setFromDate,
    toDate,
    setToDate,
    filtersActive,
    resetFilters,
    flowLabel,
  } = useCheckoutOrders()
  const [selectedOrder, setSelectedOrder] =
    React.useState<CheckoutOrder | null>(null)
  const pagination = useTablePagination(filtered, {
    initialPageSize: 10,
    resetKey: [
      search,
      serviceFilter,
      environmentFilter,
      statusFilter,
      flowFilter,
      fromDate,
      toDate,
    ].join('|'),
  })

  const v1Count = orders.filter((order) => order.service === 'ecom-v1').length
  const v2Count = orders.length - v1Count
  const attentionCount = orders.filter(
    (order) => order.status !== 'SUCCESS'
  ).length

  return (
    <div className='space-y-6'>
      <div className='flex flex-col gap-4 md:flex-row md:items-end md:justify-between'>
        <div>
          <div className='mb-2 text-xs font-semibold uppercase tracking-[0.16em] text-teal-700'>
            Ecommerce orders
          </div>
          <h1 className='text-3xl font-bold tracking-tight text-slate-950'>
            Checkout orders
          </h1>
          <p className='mt-2 max-w-3xl text-sm leading-relaxed text-muted-foreground'>
            Ecommerce orders created by checkout runs: Ecom V1 hosted web and
            Ecom V2 NONE, H2H and 3DS. Use the service tabs to switch the
            service-specific columns; shared filters stay in one place.
          </p>
        </div>
        <div className='flex flex-wrap gap-2'>
          <Button asChild>
            <Link to='/runs/new'>
              <Plus className='size-4' />
              New checkout run
            </Link>
          </Button>
          <Button asChild variant='outline'>
            <Link to='/workflows'>View workflows</Link>
          </Button>
        </div>
      </div>

      <div className='grid gap-4 sm:grid-cols-2 xl:grid-cols-4'>
        <Metric
          icon={ShoppingCart}
          label='Checkout orders'
          value={String(orders.length)}
          detail='In this demo store'
          tone='bg-teal-50 text-teal-700'
        />
        <Metric
          icon={Globe}
          label='Ecom V1'
          value={String(v1Count)}
          detail='Hosted web flow'
          tone='bg-sky-50 text-sky-700'
        />
        <Metric
          icon={Braces}
          label='Ecom V2'
          value={String(v2Count)}
          detail='NONE · H2H · 3DS'
          tone='bg-emerald-50 text-emerald-700'
        />
        <Metric
          icon={CircleAlert}
          label='Needs attention'
          value={String(attentionCount)}
          detail='Not SUCCESS yet'
          tone='bg-amber-50 text-amber-700'
        />
      </div>

      <Card>
        <CardHeader>
          <div className='flex flex-wrap items-start justify-between gap-3'>
            <div>
              <CardTitle className='text-base'>Checkout order list</CardTitle>
              <CardDescription>
                Search and filter by service, environment, status, flow or
                creation date. Open a row for the full ecommerce-order record.
              </CardDescription>
            </div>
            <Badge variant='outline'>
              {filtered.length} of {orders.length} orders
            </Badge>
          </div>
        </CardHeader>
        <CardContent className='space-y-4'>
          <Tabs
            value={serviceFilter}
            onValueChange={(value) =>
              changeService(value as CheckoutServiceFilter)
            }
          >
            <TabsList>
              <TabsTrigger value='all'>All services</TabsTrigger>
              <TabsTrigger value='ecom-v1'>Ecom V1 · Hosted</TabsTrigger>
              <TabsTrigger value='ecom-v2'>
                Ecom V2 · NONE / H2H / 3DS
              </TabsTrigger>
            </TabsList>
          </Tabs>

          <div className='grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-[minmax(260px,1.7fr)_repeat(3,minmax(130px,1fr))]'>
            <div className='space-y-1.5'>
              <Label htmlFor='checkout-search' className='text-[11px]'>
                Search
              </Label>
              <div className='relative'>
                <Search className='pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground' />
                <Input
                  id='checkout-search'
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                  placeholder='Order, trace, merchant, payer, partner ref...'
                  className='pl-9'
                />
              </div>
            </div>
            <div className='space-y-1.5'>
              <Label className='text-[11px]'>Environment</Label>
              <Select
                value={environmentFilter}
                onValueChange={setEnvironmentFilter}
              >
                <SelectTrigger aria-label='Environment'>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value='all'>All environments</SelectItem>
                  {environmentOptions.map((environment) => (
                    <SelectItem key={environment} value={environment}>
                      {environment}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className='space-y-1.5'>
              <Label className='text-[11px]'>Status</Label>
              <Select
                value={statusFilter}
                onValueChange={(value) =>
                  setStatusFilter(value as CheckoutOrderStatus | 'all')
                }
              >
                <SelectTrigger aria-label='Order status'>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value='all'>All statuses</SelectItem>
                  {statusOptions.map((status) => (
                    <SelectItem key={status} value={status}>
                      {status}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className='space-y-1.5'>
              <Label className='text-[11px]'>Flow / option</Label>
              <Select
                value={flowFilter}
                onValueChange={(value) =>
                  setFlowFilter(value as CheckoutFlowFilter)
                }
              >
                <SelectTrigger aria-label='Flow option'>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value='all'>All flows</SelectItem>
                  {flowOptions.map((flow) => (
                    <SelectItem key={flow} value={flow}>
                      {flowLabel(flow)}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className='flex flex-col gap-3 border-t pt-4 sm:flex-row sm:flex-wrap sm:items-end'>
            <div className='w-full space-y-1.5 sm:w-[180px]'>
              <Label htmlFor='checkout-from-date' className='text-[11px]'>
                Created from
              </Label>
              <Input
                id='checkout-from-date'
                type='date'
                value={fromDate}
                onChange={(event) => setFromDate(event.target.value)}
              />
            </div>
            <div className='w-full space-y-1.5 sm:w-[180px]'>
              <Label htmlFor='checkout-to-date' className='text-[11px]'>
                Created to
              </Label>
              <Input
                id='checkout-to-date'
                type='date'
                value={toDate}
                onChange={(event) => setToDate(event.target.value)}
              />
            </div>
            <Button
              type='button'
              variant='ghost'
              size='sm'
              onClick={resetFilters}
              disabled={!filtersActive}
              className='sm:mb-0.5'
            >
              <RotateCcw className='size-3.5' />
              Clear filters
            </Button>
            <div className='text-xs text-muted-foreground sm:ml-auto sm:mb-1.5'>
              {filtersActive
                ? 'Showing a filtered view.'
                : 'Showing every order in the demo store.'}
            </div>
          </div>

          <CheckoutOrdersTable
            orders={pagination.pageItems}
            serviceFilter={serviceFilter}
            onView={setSelectedOrder}
          />

          <TablePagination
            page={pagination.page}
            pageSize={pagination.pageSize}
            totalItems={pagination.totalItems}
            totalPages={pagination.totalPages}
            onPageChange={pagination.setPage}
            onPageSizeChange={pagination.setPageSize}
            itemLabel='checkout orders'
          />
        </CardContent>
      </Card>

      <div className='rounded-lg border border-dashed bg-white px-4 py-3 text-xs leading-relaxed text-muted-foreground'>
        In-memory demo: newly simulated checkout orders stay here until the page
        is reloaded. Customer fields and secrets stay masked; only business
        order data is stored. Service-specific columns change with the selected
        service tab.
      </div>

      <CheckoutOrderDetailDialog
        order={selectedOrder}
        onOpenChange={(open) => {
          if (!open) setSelectedOrder(null)
        }}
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
