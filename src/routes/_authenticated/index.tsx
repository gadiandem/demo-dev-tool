import { createFileRoute } from '@tanstack/react-router'
import { DashboardPage } from '@/features/overview'

export const Route = createFileRoute('/_authenticated/')({
  component: DashboardPage,
})
