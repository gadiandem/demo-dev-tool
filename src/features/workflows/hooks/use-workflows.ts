import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { workflows, type WorkflowOption, type WorkflowRecord } from '@/services/demo/workflows'
import {
  createWorkflow,
  listWorkflows,
  saveWorkflow,
  workflowsQueryKey,
} from '../api/workflows.api'

export function useWorkflows() {
  const queryClient = useQueryClient()

  const query = useQuery({
    queryKey: workflowsQueryKey,
    queryFn: listWorkflows,
    initialData: () => structuredClone(workflows),
    staleTime: 0,
  })

  const saveMutation = useMutation({
    mutationFn: (input: WorkflowRecord) => saveWorkflow(input),
    onSuccess: (rows) => queryClient.setQueryData(workflowsQueryKey, rows),
  })

  const createMutation = useMutation({
    mutationFn: (input: { name: string; productId: string; option?: WorkflowOption }) => createWorkflow(input),
    onSuccess: (record) => {
      const rows = queryClient.getQueryData<WorkflowRecord[]>(workflowsQueryKey) ?? []
      queryClient.setQueryData(workflowsQueryKey, [record, ...rows.filter((item) => item.id !== record.id)])
    },
  })

  return {
    workflows: query.data ?? [],
    save: saveMutation.mutateAsync,
    isSaving: saveMutation.isPending,
    create: createMutation.mutateAsync,
    isCreating: createMutation.isPending,
  }
}
