import { Link } from '@tanstack/react-router'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import {
  checkoutFlowLabel,
  checkoutOrderStatusMeta,
  type CheckoutOrder,
} from '@/services/demo/checkout-orders'
import { CheckoutStatusBadge } from './checkout-status-badge'

function Detail({
  label,
  value,
  mono,
}: {
  label: string
  value: React.ReactNode
  mono?: boolean
}) {
  return (
    <div className='rounded-lg border bg-white p-3'>
      <dt className='text-[10px] font-semibold uppercase tracking-wide text-muted-foreground'>
        {label}
      </dt>
      <dd
        className={
          mono
            ? 'mt-1 break-all font-mono text-[11px] text-slate-800'
            : 'mt-1 text-sm text-slate-800'
        }
      >
        {value}
      </dd>
    </div>
  )
}

export function CheckoutOrderDetailDialog({
  order,
  onOpenChange,
}: {
  order: CheckoutOrder | null
  onOpenChange: (open: boolean) => void
}) {
  if (!order) return null

  const shortDate = new Date(order.createdAt).toLocaleString('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false,
  })

  return (
    <Dialog open onOpenChange={onOpenChange}>
      <DialogContent className='scrollbar-thin max-h-[88vh] overflow-y-auto sm:max-w-3xl'>
        <DialogHeader>
          <div className='mb-2 flex flex-wrap items-center gap-2'>
            <CheckoutStatusBadge status={order.status} showCode />
            <Badge variant={order.service === 'ecom-v1' ? 'info' : 'secondary'}>
              {order.service === 'ecom-v1' ? 'Ecom V1' : 'Ecom V2'}
            </Badge>
            <Badge variant='outline'>{checkoutFlowLabel[order.flow]}</Badge>
            <Badge variant='outline'>{order.environment}</Badge>
          </div>
          <DialogTitle>Checkout order · {order.merchantOrderId}</DialogTitle>
          <DialogDescription>
            FloCash Ecom ID{' '}
            <span className='font-mono'>{order.id}</span> · trace{' '}
            <span className='font-mono'>{order.traceNumber}</span>
          </DialogDescription>
        </DialogHeader>

        <div className='rounded-lg border bg-slate-50 px-3 py-2 text-sm text-slate-700'>
          {order.message}
        </div>

        <section className='space-y-2'>
          <h3 className='text-xs font-semibold uppercase tracking-wide text-muted-foreground'>
            Order summary
          </h3>
          <dl className='grid gap-2 sm:grid-cols-2 lg:grid-cols-3'>
            <Detail
              label='Amount'
              value={`${order.currency} ${order.amount.toFixed(2)}`}
            />
            <Detail
              label='Status code'
              value={`${checkoutOrderStatusMeta[order.status].code} · ${order.status}`}
              mono
            />
            <Detail label='Environment' value={order.environment} />
            <Detail
              label='Merchant'
              value={`${order.merchantName} · ${order.merchantAccount}`}
            />
            <Detail label='Product' value={order.productName} />
            <Detail
              label='Quantity · custom'
              value={`${order.quantity} · ${order.custom}`}
            />
            <Detail label='Created at' value={shortDate} />
            <Detail label='Created by' value={order.createdBy} />
            <Detail
              label='Linked run'
              value={
                order.runId ? (
                  <Link
                    to='/runs/$runId'
                    params={{ runId: order.runId }}
                    className='font-mono text-xs font-medium text-teal-700 underline-offset-4 hover:underline'
                  >
                    {order.runId}
                  </Link>
                ) : (
                  'Manual order'
                )
              }
            />
          </dl>
        </section>

        <section className='space-y-2'>
          <h3 className='text-xs font-semibold uppercase tracking-wide text-muted-foreground'>
            Payer
          </h3>
          <dl className='grid gap-2 sm:grid-cols-2 lg:grid-cols-4'>
            <Detail label='Name' value={order.payerName} />
            <Detail label='Email' value={order.payerEmail} />
            <Detail label='Mobile' value={order.payerMobile} mono />
            <Detail label='Country' value={order.country ?? '—'} />
          </dl>
        </section>

        <section className='space-y-2'>
          <h3 className='text-xs font-semibold uppercase tracking-wide text-muted-foreground'>
            {order.service === 'ecom-v1'
              ? 'Hosted checkout fields (V1)'
              : 'REST checkout fields (V2)'}
          </h3>
          {order.service === 'ecom-v1' ? (
            <dl className='grid gap-2 sm:grid-cols-2 lg:grid-cols-3'>
              <Detail
                label='Hosted page'
                value={order.hostedPage ?? '—'}
              />
              <Detail label='Ecom type' value={order.ecomType ?? '—'} />
              <Detail label='Payment type' value={order.paymentType ?? '—'} />
              <Detail
                label='Payment option'
                value={order.paymentOption ?? '—'}
              />
              <Detail label='Partner actor' value={order.partner ?? '—'} />
              <Detail
                label='Partner ref'
                value={order.partnerRef ?? '—'}
                mono
              />
            </dl>
          ) : (
            <dl className='grid gap-2 sm:grid-cols-2 lg:grid-cols-3'>
              <Detail label='Option' value={order.option ?? 'NONE'} mono />
              <Detail
                label='Hosted screen'
                value={order.hostedPage ?? 'None'}
              />
              <Detail label='Deposit ID' value={order.depositId ?? '—'} mono />
              <Detail label='Partner actor' value={order.partner ?? '—'} />
              <Detail
                label='Partner ref'
                value={order.partnerRef ?? '—'}
                mono
              />
              <Detail
                label='FloCash partner ref'
                value={order.floCashPartnerRef ?? '—'}
                mono
              />
              <Detail
                label='Flags'
                value={`isThreeDS=${Boolean(order.isThreeDS)} · isH2H=${Boolean(order.isH2H)}`}
                mono
              />
            </dl>
          )}
        </section>

        <DialogFooter>
          <Button variant='outline' onClick={() => onOpenChange(false)}>
            Close
          </Button>
          {order.runId && (
            <Button asChild>
              <Link
                to='/runs/$runId'
                params={{ runId: order.runId }}
                onClick={() => onOpenChange(false)}
              >
                View linked run
              </Link>
            </Button>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
