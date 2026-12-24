import { createFileRoute } from '@tanstack/react-router'
import { DynamicParametersPage } from '@/features/dynamic-params'

export const Route = createFileRoute('/_authenticated/admin/dynamic-params')({
  component: DynamicParametersPage,
})
