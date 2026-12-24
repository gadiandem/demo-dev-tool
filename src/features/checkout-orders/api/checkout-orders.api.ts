import { checkoutOrders, type CheckoutOrder } from '@/services/demo/checkout-orders'

export const checkoutOrdersQueryKey = ['checkout-orders', 'list'] as const

export function getCheckoutOrdersSnapshot(): CheckoutOrder[] {
  return structuredClone(checkoutOrders)
}

export async function listCheckoutOrders(): Promise<CheckoutOrder[]> {
  return getCheckoutOrdersSnapshot()
}
