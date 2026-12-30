import { createFileRoute } from '@tanstack/react-router'
import { ReleasePlanPage } from '@/features/release-plan'
import { releasePlanSearchSchema } from '@/features/release-plan/schemas'

export const Route = createFileRoute('/_authenticated/release-plan')({
  validateSearch: releasePlanSearchSchema,
  component: ReleasePlanPage,
})
