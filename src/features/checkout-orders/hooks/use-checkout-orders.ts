import * as React from 'react'
import { useQuery } from '@tanstack/react-query'
import {
  checkoutFlowLabel,
  checkoutOrderStatusMeta,
  type CheckoutFlow,
  type CheckoutOrderStatus,
  type CheckoutService,
} from '@/services/demo/checkout-orders'
import {
  checkoutOrdersQueryKey,
  getCheckoutOrdersSnapshot,
  listCheckoutOrders,
} from '../api/checkout-orders.api'

export type CheckoutServiceFilter = 'all' | CheckoutService
export type CheckoutFlowFilter = 'all' | CheckoutFlow
export type CheckoutStatusFilter = 'all' | CheckoutOrderStatus

export function useCheckoutOrders() {
  const query = useQuery({
    queryKey: checkoutOrdersQueryKey,
    queryFn: listCheckoutOrders,
    initialData: getCheckoutOrdersSnapshot,
    // New simulated runs append orders to the in-memory store; read a fresh snapshot on mount.
    staleTime: 0,
  })

  const orders = React.useMemo(
    () =>
      [...(query.data ?? [])].sort(
        (a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt)
      ),
    [query.data]
  )
  const [search, setSearch] = React.useState('')
  const [serviceFilter, setServiceFilter] =
    React.useState<CheckoutServiceFilter>('all')
  const [environmentFilter, setEnvironmentFilter] = React.useState('all')
  const [statusFilter, setStatusFilter] =
    React.useState<CheckoutStatusFilter>('all')
  const [flowFilter, setFlowFilter] =
    React.useState<CheckoutFlowFilter>('all')
  const [fromDate, setFromDate] = React.useState('')
  const [toDate, setToDate] = React.useState('')

  const environmentOptions = React.useMemo(
    () => Array.from(new Set(orders.map((order) => order.environment))).sort(),
    [orders]
  )
  const statusOptions = React.useMemo(() => {
    const present = new Set(orders.map((order) => order.status))
    return (Object.keys(checkoutOrderStatusMeta) as CheckoutOrderStatus[]).filter(
      (status) => present.has(status)
    )
  }, [orders])
  const flowOptions = React.useMemo<CheckoutFlow[]>(() => {
    if (serviceFilter === 'ecom-v1') return ['HOSTED']
    if (serviceFilter === 'ecom-v2') return ['NONE', 'H2H', '3DS']
    return ['HOSTED', 'NONE', 'H2H', '3DS']
  }, [serviceFilter])

  const changeService = React.useCallback((value: CheckoutServiceFilter) => {
    setServiceFilter(value)
    setFlowFilter('all')
  }, [])

  const resetFilters = React.useCallback(() => {
    setSearch('')
    setServiceFilter('all')
    setEnvironmentFilter('all')
    setStatusFilter('all')
    setFlowFilter('all')
    setFromDate('')
    setToDate('')
  }, [])

  const normalizedSearch = search.trim().toLowerCase()
  const filtered = React.useMemo(
    () =>
      orders.filter((order) => {
        const searchable = [
          order.id,
          order.traceNumber,
          order.merchantOrderId,
          order.merchantName,
          order.merchantAccount,
          order.productName,
          order.custom,
          order.payerName,
          order.payerEmail,
          order.status,
          order.environment,
          order.partner ?? '',
          order.partnerRef ?? '',
          order.floCashPartnerRef ?? '',
          order.reference ?? '',
          order.depositId ?? '',
          order.paymentOption ?? '',
          order.runId ?? '',
          order.message,
        ]
          .join(' ')
          .toLowerCase()
        const date = order.createdAt.slice(0, 10)
        return (
          (!normalizedSearch || searchable.includes(normalizedSearch)) &&
          (serviceFilter === 'all' || order.service === serviceFilter) &&
          (environmentFilter === 'all' ||
            order.environment === environmentFilter) &&
          (statusFilter === 'all' || order.status === statusFilter) &&
          (flowFilter === 'all' || order.flow === flowFilter) &&
          (!fromDate || date >= fromDate) &&
          (!toDate || date <= toDate)
        )
      }),
    [
      environmentFilter,
      flowFilter,
      fromDate,
      normalizedSearch,
      orders,
      serviceFilter,
      statusFilter,
      toDate,
    ]
  )

  const filtersActive =
    normalizedSearch.length > 0 ||
    serviceFilter !== 'all' ||
    environmentFilter !== 'all' ||
    statusFilter !== 'all' ||
    flowFilter !== 'all' ||
    Boolean(fromDate) ||
    Boolean(toDate)

  return {
    orders,
    filtered,
    isLoading: query.isLoading,
    search,
    setSearch,
    serviceFilter,
    changeService,
    environmentFilter,
    setEnvironmentFilter,
    environmentOptions,
    statusFilter,
    setStatusFilter,
    statusOptions,
    flowFilter,
    setFlowFilter,
    flowOptions,
    fromDate,
    setFromDate,
    toDate,
    setToDate,
    filtersActive,
    resetFilters,
    statusLabel: (status: CheckoutOrderStatus) =>
      `${checkoutOrderStatusMeta[status].label} · ${checkoutOrderStatusMeta[status].code}`,
    flowLabel: (flow: CheckoutFlow) => checkoutFlowLabel[flow],
  }
}
