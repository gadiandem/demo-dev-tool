import { createFileRoute } from '@tanstack/react-router'
import { AccessPage } from '@/features/access'

export const Route = createFileRoute('/_authenticated/access')({
  component: AccessPage,
})
