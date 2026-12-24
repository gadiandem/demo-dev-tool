import * as React from 'react'

type UseTablePaginationOptions = {
  initialPageSize?: number
  resetKey?: string | number | boolean | null
}

export function useTablePagination<T>(
  items: T[],
  { initialPageSize = 10, resetKey }: UseTablePaginationOptions = {}
) {
  const [state, setState] = React.useState({
    page: 1,
    pageSize: initialPageSize,
    resetKey,
  })
  if (resetKey !== state.resetKey) {
    setState({ ...state, page: 1, resetKey })
  }
  const { page, pageSize } = state
  const totalItems = items.length
  const totalPages = Math.max(1, Math.ceil(totalItems / pageSize))
  const currentPage = Math.min(page, totalPages)

  const pageItems = React.useMemo(
    () =>
      items.slice((currentPage - 1) * pageSize, currentPage * pageSize),
    [currentPage, items, pageSize]
  )

  const setPageSize = React.useCallback((nextPageSize: number) => {
    setState((previous) => ({ ...previous, page: 1, pageSize: nextPageSize }))
  }, [])

  const setPage = React.useCallback((nextPage: number) => {
    setState((previous) => ({ ...previous, page: nextPage }))
  }, [])

  const resetPage = React.useCallback(() => {
    setState((previous) => ({ ...previous, page: 1 }))
  }, [])

  return {
    page: currentPage,
    pageSize,
    pageItems,
    totalItems,
    totalPages,
    setPage,
    setPageSize,
    resetPage,
  }
}
