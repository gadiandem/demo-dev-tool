import { flocashCategories, type FlocashCategory } from '@/services/demo/mock-db'

export const dynamicParamsQueryKey = ['dynamic-params', 'list'] as const

export type DynamicParameterInput = {
  id?: number
  tableName: string
  fieldName: string
  key: string
  value: string
  order: number
  active: boolean
}

export async function listDynamicParameters(): Promise<FlocashCategory[]> {
  return structuredClone(flocashCategories)
}

export async function deleteDynamicParameter(
  id: number
): Promise<FlocashCategory[]> {
  const index = flocashCategories.findIndex((item) => item.id === id)
  if (index === -1) throw new Error('Dynamic parameter no longer exists.')
  flocashCategories.splice(index, 1)
  return structuredClone(flocashCategories)
}

export async function saveDynamicParameter(
  input: DynamicParameterInput,
): Promise<FlocashCategory[]> {
  const now = 'Today'
  const actor = 'QA Admin'
  if (input.id !== undefined) {
    const existing = flocashCategories.find((item) => item.id === input.id)
    if (!existing) throw new Error('Dynamic parameter no longer exists.')
    Object.assign(existing, {
      tableName: input.tableName,
      fieldName: input.fieldName,
      key: input.key,
      value: input.value,
      order: input.order,
      active: input.active,
      lastModify: now,
      modifyBy: actor,
    })
  } else {
    flocashCategories.push({
      id: Math.max(0, ...flocashCategories.map((item) => item.id)) + 1,
      tableName: input.tableName,
      fieldName: input.fieldName,
      key: input.key,
      value: input.value,
      order: input.order,
      createdDate: now,
      createdBy: actor,
      lastModify: now,
      modifyBy: actor,
      active: input.active,
    })
  }
  return structuredClone(flocashCategories)
}
