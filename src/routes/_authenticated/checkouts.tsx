import { createFileRoute } from '@tanstack/react-router'
import { CheckoutOrdersPage } from '@/features/checkout-orders'

export const Route = createFileRoute('/_authenticated/checkouts')({
  component: CheckoutOrdersPage,
})
