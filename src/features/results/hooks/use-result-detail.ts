import { useQuery } from '@tanstack/react-query'
import { getResultById, resultsQueryKey } from '../api/results.api'

export function useResultDetail(runId: string) {
  return useQuery({
    queryKey: [...resultsQueryKey, 'detail', runId],
    queryFn: () => getResultById(runId),
    // New simulated runs are mutated in-memory; fetch on mount rather than relying on stale cache.
    staleTime: 0,
  })
}
