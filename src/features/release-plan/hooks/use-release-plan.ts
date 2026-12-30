import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import {
  createReleasePlanTask,
  deleteReleasePlanTask,
  getReleasePlan,
  getReleasePlanSnapshot,
  renameReleasePlanDeveloper,
  resetReleasePlan,
  updateReleasePlanTask,
} from '../api/release-plan.api'
import type { PlanTask } from '../schemas'

export const releasePlanQueryKey = ['release-plan'] as const

export function useReleasePlan() {
  return useQuery({
    queryKey: releasePlanQueryKey,
    queryFn: getReleasePlan,
    initialData: getReleasePlanSnapshot,
    staleTime: 0,
  })
}

export function useUpdateReleasePlanTask() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: updateReleasePlanTask,
    onSuccess: (plan) => queryClient.setQueryData(releasePlanQueryKey, plan),
  })
}

export function useCreateReleasePlanTask() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: createReleasePlanTask,
    onSuccess: (plan) => queryClient.setQueryData(releasePlanQueryKey, plan),
  })
}

export function useDeleteReleasePlanTask() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: deleteReleasePlanTask,
    onSuccess: (plan) => queryClient.setQueryData(releasePlanQueryKey, plan),
  })
}

export function useRenameReleaseDeveloper() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: renameReleasePlanDeveloper,
    onSuccess: (plan) => queryClient.setQueryData(releasePlanQueryKey, plan),
  })
}

export function useResetReleasePlan() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: resetReleasePlan,
    onSuccess: (plan) => queryClient.setQueryData(releasePlanQueryKey, plan),
  })
}

export type { PlanTask }
