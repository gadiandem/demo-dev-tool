import { Eye } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import {
  checkoutFlowLabel,
  type CheckoutOrder,
} from '@/services/demo/checkout-orders'
import type { CheckoutServiceFilter } from '../hooks/use-checkout-orders'
import { CheckoutStatusBadge } from './checkout-status-badge'

const displayDate = (value: string) =>
  new Date(value).toLocaleString('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  })

const flowFlags = (order: CheckoutOrder) => {
  if (order.flow === 'HOSTED') return `Hosted page: ${order.hostedPage ?? '—'}`
  if (order.flow === 'H2H') return 'isH2H=true'
  if (order.flow === '3DS') return 'isThreeDS=true'
  return 'isThreeDS=false · isH2H=false'
}

export function CheckoutOrdersTable({
  orders,
  serviceFilter,
  onView,
}: {
  orders: CheckoutOrder[]
  serviceFilter: CheckoutServiceFilter
  onView: (order: CheckoutOrder) => void
}) {
  const serviceColumns =
    serviceFilter === 'ecom-v1'
      ? ['Hosted page', 'Customer', 'Payment']
      : serviceFilter === 'ecom-v2'
        ? ['Option', 'Partner / flags', 'Partner ref']
        : ['Service / flow', 'Merchant', 'Source']

  return (
    <div className='overflow-x-auto rounded-lg border'>
      <Table className='min-w-[1000px] text-xs'>
        <TableHeader>
          <TableRow>
            <TableHead>Order</TableHead>
            {serviceColumns.map((label) => (
              <TableHead key={label}>{label}</TableHead>
            ))}
            <TableHead className='text-right'>Amount</TableHead>
            <TableHead>Status</TableHead>
            <TableHead>Created</TableHead>
            <TableHead className='text-right'>Action</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {orders.length === 0 ? (
            <TableRow>
              <TableCell
                colSpan={8}
                className='py-12 text-center text-sm text-muted-foreground'
              >
                No checkout orders match the current filters.
              </TableCell>
            </TableRow>
          ) : (
            orders.map((order) => (
              <TableRow
                key={order.id}
                className='cursor-pointer'
                onClick={() => onView(order)}
              >
                <TableCell className='whitespace-normal'>
                  <div className='font-medium text-slate-900'>
                    {order.merchantOrderId}
                  </div>
                  <div className='mt-0.5 font-mono text-[10px] text-muted-foreground'>
                    {order.id} · {order.traceNumber}
                  </div>
                </TableCell>

                {serviceFilter === 'ecom-v1' ? (
                  <>
                    <TableCell>
                      <Badge variant='outline'>
                        {order.hostedPage ?? 'review'}
                      </Badge>
                    </TableCell>
                    <TableCell className='whitespace-normal'>
                      <div className='font-medium text-slate-800'>
                        {order.payerName}
                      </div>
                      <div className='mt-0.5 text-[10px] text-muted-foreground'>
                        {order.payerEmail} · {order.country ?? '—'}
                      </div>
                    </TableCell>
                    <TableCell className='whitespace-normal'>
                      <div>{order.paymentType ?? '—'}</div>
                      <div className='mt-0.5 text-[10px] text-muted-foreground'>
                        {order.paymentOption ?? '—'}
                      </div>
                    </TableCell>
                  </>
                ) : serviceFilter === 'ecom-v2' ? (
                  <>
                    <TableCell>
                      <Badge
                        variant={
                          order.option === '3DS'
                            ? 'warning'
                            : order.option === 'H2H'
                              ? 'info'
                              : 'secondary'
                        }
                      >
                        {order.option ?? 'NONE'}
                      </Badge>
                    </TableCell>
                    <TableCell className='whitespace-normal'>
                      <div>{order.partner ?? '—'}</div>
                      <div className='mt-0.5 font-mono text-[10px] text-muted-foreground'>
                        {flowFlags(order)}
                      </div>
                    </TableCell>
                    <TableCell className='whitespace-normal'>
                      <div className='font-mono text-[11px]'>
                        {order.partnerRef ?? '—'}
                      </div>
                      <div className='mt-0.5 font-mono text-[10px] text-muted-foreground'>
                        {order.floCashPartnerRef ?? '—'}
                      </div>
                    </TableCell>
                  </>
                ) : (
                  <>
                    <TableCell>
                      <Badge variant='outline'>
                        {order.service === 'ecom-v1'
                          ? 'Ecom V1'
                          : 'Ecom V2'}
                      </Badge>
                      <div className='mt-0.5 text-[10px] text-muted-foreground'>
                        {checkoutFlowLabel[order.flow]}
                      </div>
                    </TableCell>
                    <TableCell className='whitespace-normal'>
                      <div>{order.merchantName}</div>
                      <div className='mt-0.5 font-mono text-[10px] text-muted-foreground'>
                        {order.merchantAccount}
                      </div>
                    </TableCell>
                    <TableCell className='whitespace-normal'>
                      {order.runId ? (
                        <>
                          <div className='font-mono text-[11px]'>
                            {order.runId}
                          </div>
                          <div className='mt-0.5 text-[10px] text-muted-foreground'>
                            {order.runResult ?? 'Manual order'}
                          </div>
                        </>
                      ) : (
                        <span className='text-muted-foreground'>Manual</span>
                      )}
                    </TableCell>
                  </>
                )}

                <TableCell className='text-right font-medium whitespace-nowrap'>
                  {order.currency} {order.amount.toFixed(2)}
                </TableCell>
                <TableCell className='whitespace-normal'>
                  <CheckoutStatusBadge status={order.status} />
                  <div
                    className='mt-1 line-clamp-2 max-w-[220px] text-[10px] leading-relaxed text-muted-foreground'
                    title={order.message}
                  >
                    {order.message}
                  </div>
                </TableCell>
                <TableCell className='text-[11px] whitespace-normal'>
                  {displayDate(order.createdAt)}
                </TableCell>
                <TableCell className='text-right'>
                  <Button
                    type='button'
                    variant='ghost'
                    size='sm'
                    className='h-8 px-2'
                    onClick={(event) => {
                      event.stopPropagation()
                      onView(order)
                    }}
                  >
                    <Eye className='size-3.5' />
                    View
                  </Button>
                </TableCell>
              </TableRow>
            ))
          )}
        </TableBody>
      </Table>
    </div>
  )
}
