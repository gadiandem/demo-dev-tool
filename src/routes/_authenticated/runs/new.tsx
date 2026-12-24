import { createFileRoute } from '@tanstack/react-router'
import { NewRunPage } from '@/features/run-builder'
import { runBuilderSearchSchema } from '@/features/run-builder/schemas'

export const Route = createFileRoute('/_authenticated/runs/new')({
  validateSearch: runBuilderSearchSchema,
  component: NewRunPage,
})
