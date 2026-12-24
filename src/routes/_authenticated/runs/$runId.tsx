import { createFileRoute } from '@tanstack/react-router'
import { RunDetailPage } from '@/features/results/detail'

export const Route = createFileRoute('/_authenticated/runs/$runId')({
  component: RunDetailPage,
})
