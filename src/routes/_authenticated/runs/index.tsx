import { createFileRoute } from '@tanstack/react-router'
import { RunsPage } from '@/features/results'
import { resultsSearchSchema } from '@/features/results/schemas'

export const Route = createFileRoute('/_authenticated/runs/')({
  validateSearch: resultsSearchSchema,
  component: RunsPage,
})
