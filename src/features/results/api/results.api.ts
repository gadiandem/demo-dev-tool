import { runs, type Run } from '@/services/demo/mock-db'

export const resultsQueryKey = ['results', 'list'] as const

/**
 * Demo boundary: returns a snapshot so consumers cannot mutate the mock repository by reference.
 * Replace this function with the HTTP implementation when the backend endpoint is available.
 */
export async function listResults(): Promise<Run[]> {
  return structuredClone(runs)
}

export async function getResultById(runId: string): Promise<Run | undefined> {
  const run = runs.find((item) => item.id === runId)
  return run ? structuredClone(run) : undefined
}
