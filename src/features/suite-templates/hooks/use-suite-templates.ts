import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useAuth } from '@/features/auth/hooks/use-auth'
import {
  cloneSuiteTemplate,
  createSuiteTemplate,
  deleteSuiteTemplate,
  listVisibleSuiteTemplates,
} from '../api/suite-templates.api'
import type { CreateSuiteTemplateInput } from '../types'

const suiteTemplatesQueryKey = ['suite-templates'] as const

function userTemplatesQueryKey(email?: string) {
  return [...suiteTemplatesQueryKey, email?.toLowerCase() ?? 'anonymous'] as const
}

export function useSuiteTemplates() {
  const email = useAuth().user?.email
  return useQuery({
    queryKey: userTemplatesQueryKey(email),
    queryFn: () => listVisibleSuiteTemplates(email),
    enabled: Boolean(email),
    initialData: email ? listVisibleSuiteTemplates(email) : undefined,
    staleTime: 0,
  })
}

export function useCreateSuiteTemplate() {
  const queryClient = useQueryClient()
  const user = useAuth().user
  return useMutation({
    mutationFn: (input: CreateSuiteTemplateInput) =>
      createSuiteTemplate(input, user?.email ?? '', user?.name ?? ''),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: suiteTemplatesQueryKey })
    },
  })
}

export function useCloneSuiteTemplate() {
  const queryClient = useQueryClient()
  const user = useAuth().user
  return useMutation({
    mutationFn: (sourceId: string) =>
      cloneSuiteTemplate(sourceId, user?.email ?? '', user?.name ?? ''),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: suiteTemplatesQueryKey })
    },
  })
}

export function useDeleteSuiteTemplate() {
  const queryClient = useQueryClient()
  const user = useAuth().user
  return useMutation({
    mutationFn: (id: string) =>
      deleteSuiteTemplate(id, user?.email ?? ''),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: suiteTemplatesQueryKey })
    },
  })
}
