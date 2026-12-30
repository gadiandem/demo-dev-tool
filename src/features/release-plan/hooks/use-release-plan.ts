import {
  useMutation,
  useQuery,
  useQueryClient,
  type QueryClient,
} from '@tanstack/react-query'
import {
  createReleasePlanTask,
  deleteReleasePlanTask,
  getReleasePlan,
  ReleasePlanConflictError,
  renameReleasePlanDeveloper,
  resetReleasePlan,
  updateReleasePlanTask,
  type ReleasePlanDocument,
} from '../api/release-plan.api'
import type { DeveloperId, PlanTask } from '../schemas'

export function releasePlanQueryKey(planId: string) {
  return ['release-plan', planId] as const
}

function getCurrentDocument(
  queryClient: QueryClient,
  planId: string
): ReleasePlanDocument {
  const current = queryClient.getQueryData<ReleasePlanDocument>(
    releasePlanQueryKey(planId)
  )
  if (!current) throw new Error('The release plan is not loaded yet.')
  return current
}

function showLatestConflict(
  queryClient: QueryClient,
  planId: string,
  error: Error
) {
  if (error instanceof ReleasePlanConflictError) {
    queryClient.setQueryData(
      releasePlanQueryKey(planId),
      error.latest
    )
  }
}

export function useReleasePlan(planId: string) {
  return useQuery({
    queryKey: releasePlanQueryKey(planId),
    queryFn: () => getReleasePlan(planId),
    staleTime: 0,
    refetchInterval: (query) =>
      query.state.data?.source === 'shared' ? 5000 : false,
    refetchIntervalInBackground: true,
    refetchOnWindowFocus: true,
  })
}

export function useUpdateReleasePlanTask(planId: string) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({
      task,
      baseRevision,
    }: {
      task: PlanTask
      baseRevision: number
    }) =>
      updateReleasePlanTask(
        planId,
        task,
        getCurrentDocument(queryClient, planId),
        baseRevision
      ),
    onSuccess: (document) =>
      queryClient.setQueryData(releasePlanQueryKey(planId), document),
    onError: (error) => showLatestConflict(queryClient, planId, error),
  })
}

export function useCreateReleasePlanTask(planId: string) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({
      task,
      baseRevision,
    }: {
      task: PlanTask
      baseRevision: number
    }) =>
      createReleasePlanTask(
        planId,
        task,
        getCurrentDocument(queryClient, planId),
        baseRevision
      ),
    onSuccess: (document) =>
      queryClient.setQueryData(releasePlanQueryKey(planId), document),
    onError: (error) => showLatestConflict(queryClient, planId, error),
  })
}

export function useDeleteReleasePlanTask(planId: string) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (id: string) =>
      deleteReleasePlanTask(
        planId,
        id,
        getCurrentDocument(queryClient, planId)
      ),
    onSuccess: (document) =>
      queryClient.setQueryData(releasePlanQueryKey(planId), document),
    onError: (error) => showLatestConflict(queryClient, planId, error),
  })
}

export function useRenameReleaseDeveloper(planId: string) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (input: { developerId: DeveloperId; name: string }) =>
      renameReleasePlanDeveloper(
        planId,
        input,
        getCurrentDocument(queryClient, planId)
      ),
    onSuccess: (document) =>
      queryClient.setQueryData(releasePlanQueryKey(planId), document),
    onError: (error) => showLatestConflict(queryClient, planId, error),
  })
}

export function useResetReleasePlan(planId: string) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: () =>
      resetReleasePlan(
        planId,
        getCurrentDocument(queryClient, planId)
      ),
    onSuccess: (document) =>
      queryClient.setQueryData(releasePlanQueryKey(planId), document),
    onError: (error) => showLatestConflict(queryClient, planId, error),
  })
}

export type { PlanTask }
