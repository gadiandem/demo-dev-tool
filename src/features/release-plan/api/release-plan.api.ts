import type { z } from 'zod'
import { seedReleasePlan } from '../data/seed-plan'
import {
  planTaskSchema,
  releasePlanSchema,
  renameDeveloperSchema,
  type PlanTask,
  type ReleasePlan,
} from '../schemas'

export const RELEASE_PLAN_STORAGE_KEY = 'flocash-demo.release-plan.v5'

function firstIssue(error: z.ZodError) {
  return error.issues[0]?.message ?? 'Check the plan fields and try again.'
}

function readReleasePlan(): ReleasePlan {
  try {
    const raw = window.localStorage.getItem(RELEASE_PLAN_STORAGE_KEY)
    if (raw) {
      const parsed = releasePlanSchema.safeParse(JSON.parse(raw))
      if (parsed.success) return parsed.data
    }
  } catch {
    // Fall back to the baseline when storage is blocked or contains stale data.
  }
  return structuredClone(seedReleasePlan)
}

function writeReleasePlan(plan: ReleasePlan) {
  const parsed = releasePlanSchema.safeParse(plan)
  if (!parsed.success) throw new Error(firstIssue(parsed.error))
  try {
    window.localStorage.setItem(
      RELEASE_PLAN_STORAGE_KEY,
      JSON.stringify(parsed.data)
    )
  } catch {
    throw new Error('Could not save the release plan in this browser storage.')
  }
  return structuredClone(parsed.data)
}

export function getReleasePlanSnapshot() {
  return readReleasePlan()
}

export async function getReleasePlan() {
  return readReleasePlan()
}

export async function updateReleasePlanTask(input: PlanTask) {
  const parsed = planTaskSchema.safeParse(input)
  if (!parsed.success) throw new Error(firstIssue(parsed.error))
  const plan = readReleasePlan()
  if (!plan.tasks.some((task) => task.id === parsed.data.id)) {
    throw new Error('That release task no longer exists.')
  }
  const next: ReleasePlan = {
    ...plan,
    tasks: plan.tasks.map((task) =>
      task.id === parsed.data.id ? parsed.data : task
    ),
  }
  return writeReleasePlan(next)
}

export async function createReleasePlanTask(input: PlanTask) {
  const parsed = planTaskSchema.safeParse(input)
  if (!parsed.success) throw new Error(firstIssue(parsed.error))
  const plan = readReleasePlan()
  if (plan.tasks.some((task) => task.id === parsed.data.id)) {
    throw new Error('A task with this id already exists.')
  }
  return writeReleasePlan({
    ...plan,
    tasks: [...plan.tasks, parsed.data],
  })
}

export async function deleteReleasePlanTask(id: string) {
  const plan = readReleasePlan()
  if (!plan.tasks.some((task) => task.id === id)) {
    throw new Error('That release task no longer exists.')
  }
  return writeReleasePlan({
    ...plan,
    tasks: plan.tasks.filter((task) => task.id !== id),
  })
}

export async function renameReleasePlanDeveloper(input: {
  developerId: PlanTask['developerId']
  name: string
}) {
  const parsed = renameDeveloperSchema.safeParse(input)
  if (!parsed.success) throw new Error(firstIssue(parsed.error))
  const plan = readReleasePlan()
  const developer = plan.developers.find(
    (item) => item.id === parsed.data.developerId
  )
  if (!developer) throw new Error('That developer no longer exists.')
  const duplicate = plan.developers.some(
    (item) =>
      item.id !== developer.id &&
      item.name.toLowerCase() === parsed.data.name.toLowerCase()
  )
  if (duplicate) throw new Error('Developer names must be unique.')
  return writeReleasePlan({
    ...plan,
    developers: plan.developers.map((item) =>
      item.id === developer.id ? { ...item, name: parsed.data.name } : item
    ),
  })
}

export async function resetReleasePlan() {
  try {
    window.localStorage.removeItem(RELEASE_PLAN_STORAGE_KEY)
  } catch {
    throw new Error('Could not reset the release plan in this browser storage.')
  }
  return structuredClone(seedReleasePlan)
}
