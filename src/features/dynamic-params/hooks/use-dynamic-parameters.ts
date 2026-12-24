import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { flocashCategories } from '@/services/demo/mock-db'
import {
  dynamicParamsQueryKey,
  deleteDynamicParameter,
  listDynamicParameters,
  saveDynamicParameter,
  type DynamicParameterInput,
} from '../api/dynamic-params.api'

export function useDynamicParameters() {
  const queryClient = useQueryClient()
  const query = useQuery({
    queryKey: dynamicParamsQueryKey,
    queryFn: listDynamicParameters,
    initialData: () => structuredClone(flocashCategories),
    staleTime: 0,
  })
  const saveMutation = useMutation({
    mutationFn: (input: DynamicParameterInput) => saveDynamicParameter(input),
    onSuccess: (rows) => {
      queryClient.setQueryData(dynamicParamsQueryKey, rows)
    },
  })
  const deleteMutation = useMutation({
    mutationFn: (id: number) => deleteDynamicParameter(id),
    onSuccess: (rows) => {
      queryClient.setQueryData(dynamicParamsQueryKey, rows)
    },
  })

  return {
    rows: query.data ?? [],
    save: saveMutation.mutateAsync,
    isSaving: saveMutation.isPending,
    remove: deleteMutation.mutateAsync,
    isDeleting: deleteMutation.isPending,
  }
}
