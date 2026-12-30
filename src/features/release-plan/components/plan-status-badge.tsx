import { Badge } from '@/components/ui/badge'
import {
  planTaskStatusLabel,
  type PlanTaskStatus,
} from '../schemas'

const variant: Record<
  PlanTaskStatus,
  'secondary' | 'warning' | 'info' | 'destructive' | 'success'
> = {
  planned: 'secondary',
  in_progress: 'warning',
  in_review: 'info',
  blocked: 'destructive',
  done: 'success',
}

export function PlanStatusBadge({ status }: { status: PlanTaskStatus }) {
  return <Badge variant={variant[status]}>{planTaskStatusLabel[status]}</Badge>
}
