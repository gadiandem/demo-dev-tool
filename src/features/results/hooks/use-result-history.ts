import * as React from 'react'
import { getRouteApi } from '@tanstack/react-router'
import { useQuery } from '@tanstack/react-query'
import {
  getCategoryOptions,
  type Run,
  type RunResultClass,
} from '@/services/demo/mock-db'
import { listResults, resultsQueryKey } from '../api/results.api'

const route = getRouteApi('/_authenticated/runs/')

export function useResultHistory() {
  const navigate = route.useNavigate()
  const { case: caseFromUrl, run: runFromUrl } = route.useSearch()
  const [search, setSearch] = React.useState('')
  const [serviceFilter, setServiceFilter] = React.useState('all')
  const [environmentFilter, setEnvironmentFilter] = React.useState('all')
  const [resultFilter, setResultFilter] = React.useState<'all' | RunResultClass>('all')
  const [caseFilter, setCaseFilter] = React.useState(caseFromUrl ?? 'all')

  const resultsQuery = useQuery({
    queryKey: resultsQueryKey,
    queryFn: listResults,
    // Demo repository is mutable in memory; always fetch a fresh snapshot on mount.
    staleTime: 0,
  })
  const runs = React.useMemo(() => resultsQuery.data ?? [], [resultsQuery.data])

  const serviceOptions = React.useMemo(
    () => getCategoryOptions('service', 'service_code'),
    [],
  )
  const environmentOptions = React.useMemo(
    () => Array.from(new Set(runs.map((run) => run.environment))).sort(),
    [runs],
  )
  const caseOptions = React.useMemo(
    () =>
      Array.from(
        new Map(runs.map((run) => [run.testCaseId, run.caseName])).entries(),
      ),
    [runs],
  )

  const selectedRun = React.useMemo(
    () => (runFromUrl ? runs.find((run) => run.id === runFromUrl) ?? null : null),
    [runFromUrl, runs],
  )

  const filtered = React.useMemo(() => {
    const query = search.trim().toLowerCase()
    return runs.filter((run) => {
      const matchesQuery =
        !query ||
        [run.id, run.testCaseId, run.caseName, run.reference, run.user, run.trigger].some(
          (value) => value.toLowerCase().includes(query),
        )
      const matchesService = serviceFilter === 'all' || run.productId === serviceFilter
      const matchesEnvironment =
        environmentFilter === 'all' || run.environment === environmentFilter
      const matchesResult =
        resultFilter === 'all' || run.resultClass === resultFilter
      const matchesCase = caseFilter === 'all' || run.testCaseId === caseFilter
      return (
        matchesQuery &&
        matchesService &&
        matchesEnvironment &&
        matchesResult &&
        matchesCase
      )
    })
  }, [caseFilter, environmentFilter, resultFilter, runs, search, serviceFilter])

  const passedCount = runs.filter((run) => run.resultClass === 'Passed').length
  const failedCount = runs.filter((run) => run.resultClass === 'Failed').length
  const notPassedCount = runs.length - passedCount
  const filtersActive =
    search.trim().length > 0 ||
    serviceFilter !== 'all' ||
    environmentFilter !== 'all' ||
    resultFilter !== 'all' ||
    caseFilter !== 'all'

  const openRun = React.useCallback(
    (run: Run) => {
      navigate({
        search: (previous) => ({ ...previous, run: run.id }),
        replace: true,
      })
    },
    [navigate],
  )

  const closeRun = React.useCallback(
    (open: boolean) => {
      if (!open) {
        navigate({
          search: (previous) => ({ ...previous, run: undefined }),
          replace: true,
        })
      }
    },
    [navigate],
  )

  const resetFilters = React.useCallback(() => {
    setSearch('')
    setServiceFilter('all')
    setEnvironmentFilter('all')
    setResultFilter('all')
    setCaseFilter('all')
    navigate({
      search: (previous) => ({ ...previous, case: undefined }),
      replace: true,
    })
  }, [navigate])

  return {
    runs,
    filtered,
    isLoading: resultsQuery.isLoading,
    serviceOptions,
    environmentOptions,
    caseOptions,
    search,
    setSearch,
    serviceFilter,
    setServiceFilter,
    environmentFilter,
    setEnvironmentFilter,
    resultFilter,
    setResultFilter,
    caseFilter,
    setCaseFilter,
    passedCount,
    failedCount,
    notPassedCount,
    filtersActive,
    selectedRun,
    sheetOpen: Boolean(selectedRun),
    openRun,
    closeRun,
    resetFilters,
  }
}
