import { Badge } from '@/components/ui/badge'
import {
  checkoutOrderStatusMeta,
  type CheckoutOrderStatus,
} from '@/services/demo/checkout-orders'

const statusVariant: Record<
  CheckoutOrderStatus,
  'secondary' | 'info' | 'warning' | 'success' | 'destructive' | 'muted'
> = {
  REQUEST: 'secondary',
  REDIRECT: 'info',
  PENDING: 'warning',
  AUTHORIZED: 'info',
  SUCCESS: 'success',
  ERROR: 'destructive',
  EXPIRED: 'muted',
  CANCELLED: 'muted',
}

export function CheckoutStatusBadge({
  status,
  showCode = false,
}: {
  status: CheckoutOrderStatus
  showCode?: boolean
}) {
  const meta = checkoutOrderStatusMeta[status]
  return (
    <Badge
      variant={statusVariant[status]}
      title={`${meta.label} · ${meta.code}`}
    >
      {meta.label}
      {showCode ? ` · ${meta.code}` : ''}
    </Badge>
  )
}
