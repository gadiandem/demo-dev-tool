import { createFileRoute } from '@tanstack/react-router'
import { RolesPage } from '@/features/roles'

export const Route = createFileRoute('/_authenticated/admin/roles')({
  component: RolesPage,
})
