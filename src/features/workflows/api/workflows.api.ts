import { testCases, type TestCase } from '@/services/demo/mock-db'
import {
  createBlankWorkflow,
  workflows,
  type WorkflowRecord,
  type WorkflowOption,
} from '@/services/demo/workflows'

export const workflowsQueryKey = ['workflows', 'list'] as const

export async function listWorkflows(): Promise<WorkflowRecord[]> {
  return structuredClone(workflows)
}

export async function getWorkflowRecord(id: string): Promise<WorkflowRecord | undefined> {
  const found = workflows.find((workflow) => workflow.id === id)
  return found ? structuredClone(found) : undefined
}

export async function saveWorkflow(input: WorkflowRecord): Promise<WorkflowRecord[]> {
  const index = workflows.findIndex((workflow) => workflow.id === input.id)
  if (index === -1) {
    workflows.unshift(structuredClone(input))
  } else {
    workflows[index] = structuredClone(input)
  }
  return structuredClone(workflows)
}

export async function createWorkflow(input: { name: string; productId: string; option?: WorkflowOption }): Promise<WorkflowRecord> {
  const record = createBlankWorkflow(input.name, input.productId, input.option)
  workflows.unshift(record)
  return structuredClone(record)
}

export function listLinkedCases(workflowId: string): TestCase[] {
  return testCases.filter((testCase) => testCase.workflowId === workflowId)
}
