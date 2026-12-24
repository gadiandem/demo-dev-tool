import { createFileRoute } from '@tanstack/react-router'
import { SuitesPage } from '@/features/suites'

export const Route = createFileRoute('/_authenticated/suites')({
  component: SuitesPage,
})
