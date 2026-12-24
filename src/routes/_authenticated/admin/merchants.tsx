import { createFileRoute } from '@tanstack/react-router'
import { MerchantsPage } from '@/features/merchants'

export const Route = createFileRoute('/_authenticated/admin/merchants')({
  component: MerchantsPage,
})
