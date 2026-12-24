import { createFileRoute } from '@tanstack/react-router'
import { EnvironmentsPage } from '@/features/environments'

export const Route = createFileRoute('/_authenticated/admin/environments')({
  component: EnvironmentsPage,
})
