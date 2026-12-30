import { createFileRoute } from '@tanstack/react-router'
import { ReleasePlanPage } from '@/features/release-plan'

export const Route = createFileRoute('/_authenticated/release-plan')({
  component: ReleasePlanPage,
})
