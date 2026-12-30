import type { z } from 'zod'
import { seedReleasePlan } from '../data/seed-plan'
import {
  DEFAULT_RELEASE_PLAN_ID,
  planTaskSchema,
  releasePlanSchema,
  renameDeveloperSchema,
  type PlanTask,
  type ReleasePlan,
} from '../schemas'

export const RELEASE_PLAN_STORAGE_KEY = 'flocash-demo.release-plan.v6'

const RELEASE_PLAN_API_URL = (
  import.meta.env.VITE_RELEASE_PLAN_API_URL || '/api/release-plan'
).replace(/\/$/, '')

const REMOTE_PLAN_ENABLED =
  import.meta.env.VITE_RELEASE_PLAN_REMOTE_ENABLED === 'true'
const SHARED_REQUEST_TIMEOUT_MS = 5000
const REMOTE_FAILURE_STORAGE_KEY =
  'flocash-demo.release-plan.remote-failure'
const REMOTE_FAILURE_RETRY_MS = 5 * 60 * 1000

export type ReleasePlanSource = 'shared' | 'local'

export type ReleasePlanDocument = {
  plan: ReleasePlan
  revision: number
  updatedAt: string | null
  source: ReleasePlanSource
}

export class ReleasePlanConflictError extends Error {
  readonly latest: ReleasePlanDocument

  constructor(latest: ReleasePlanDocument, message?: string) {
    super(
      message ??
        'This plan was updated by another user. The latest version is now loaded; close this dialog, review it and try again.'
    )
    this.name = 'ReleasePlanConflictError'
    this.latest = latest
  }
}

function hasRecentRemoteFailure() {
  try {
    const raw = window.sessionStorage.getItem(REMOTE_FAILURE_STORAGE_KEY)
    if (!raw) return false
    const failedAt = Number(raw)
    if (
      !Number.isFinite(failedAt) ||
      Date.now() - failedAt > REMOTE_FAILURE_RETRY_MS
    ) {
      window.sessionStorage.removeItem(REMOTE_FAILURE_STORAGE_KEY)
      return false
    }
    return true
  } catch {
    return false
  }
}

let remotePlanCallsDisabled = !REMOTE_PLAN_ENABLED || hasRecentRemoteFailure()

function disableRemotePlanCalls() {
  remotePlanCallsDisabled = true
  try {
    window.sessionStorage.setItem(
      REMOTE_FAILURE_STORAGE_KEY,
      String(Date.now())
    )
  } catch {
    // The in-memory circuit breaker still protects this page.
  }
}

function firstIssue(error: z.ZodError) {
  return error.issues[0]?.message ?? 'Check the plan fields and try again.'
}

function localStorageKey(planId: string) {
  return planId === DEFAULT_RELEASE_PLAN_ID
    ? RELEASE_PLAN_STORAGE_KEY
    : `${RELEASE_PLAN_STORAGE_KEY}:${planId}`
}

function readLocalPlan(planId: string): ReleasePlan {
  try {
    const raw = window.localStorage.getItem(localStorageKey(planId))
    if (raw) {
      const parsed = releasePlanSchema.safeParse(JSON.parse(raw))
      if (parsed.success) return parsed.data
    }
  } catch {
    // Fall back to the baseline when storage is blocked or contains stale data.
  }
  return structuredClone(seedReleasePlan)
}

function readLocalDocument(planId: string): ReleasePlanDocument {
  return {
    plan: readLocalPlan(planId),
    revision: 0,
    updatedAt: null,
    source: 'local',
  }
}

function writeLocalPlan(planId: string, plan: ReleasePlan) {
  const parsed = releasePlanSchema.safeParse(plan)
  if (!parsed.success) throw new Error(firstIssue(parsed.error))
  try {
    window.localStorage.setItem(
      localStorageKey(planId),
      JSON.stringify(parsed.data)
    )
  } catch {
    throw new Error('Could not save the release plan in this browser storage.')
  }
  return structuredClone(parsed.data)
}

function sharedPlanUrl(planId: string) {
  return `${RELEASE_PLAN_API_URL}?planId=${encodeURIComponent(planId)}`
}

function apiMessage(value: unknown, fallback: string) {
  if (
    value &&
    typeof value === 'object' &&
    'message' in value &&
    typeof value.message === 'string'
  ) {
    return value.message
  }
  return fallback
}

function parseSharedDocument(value: unknown): ReleasePlanDocument {
  if (!value || typeof value !== 'object') {
    throw new Error('The shared release plan returned an invalid response.')
  }
  const record = value as {
    plan?: unknown
    revision?: unknown
    updatedAt?: unknown
  }
  const parsed = releasePlanSchema.safeParse(record.plan)
  if (
    !parsed.success ||
    typeof record.revision !== 'number' ||
    !Number.isInteger(record.revision) ||
    record.revision < 0
  ) {
    throw new Error('The shared release plan returned invalid data.')
  }
  return {
    plan: parsed.data,
    revision: record.revision,
    updatedAt:
      typeof record.updatedAt === 'string' ? record.updatedAt : null,
    source: 'shared',
  }
}

async function getSharedReleasePlan(
  planId: string
): Promise<ReleasePlanDocument> {
  let response: Response
  try {
    response = await fetch(sharedPlanUrl(planId), {
      method: 'GET',
      headers: { Accept: 'application/json' },
      cache: 'no-store',
      signal: AbortSignal.timeout(SHARED_REQUEST_TIMEOUT_MS),
    })
  } catch {
    throw new Error(
      'Unable to reach the shared release-plan API. Check your connection and try again.'
    )
  }

  const contentType = response.headers.get('content-type') ?? ''
  const isJson = contentType.includes('application/json')
  const payload: unknown = isJson
    ? await response.json().catch(() => null)
    : null

  if (!response.ok) {
    throw new Error(
      apiMessage(payload, 'Unable to load the shared release plan.')
    )
  }
  if (!isJson) {
    throw new Error('The shared release-plan API returned a non-JSON response.')
  }
  return parseSharedDocument(payload)
}

export async function getReleasePlan(
  planId = DEFAULT_RELEASE_PLAN_ID
): Promise<ReleasePlanDocument> {
  if (remotePlanCallsDisabled) return readLocalDocument(planId)
  try {
    return await getSharedReleasePlan(planId)
  } catch {
    // Temporary circuit breaker: one failed remote attempt switches this
    // browser session to the local plan instead of blocking the task list.
    disableRemotePlanCalls()
    return readLocalDocument(planId)
  }
}

async function saveSharedReleasePlan(
  planId: string,
  plan: ReleasePlan,
  baseRevision: number
): Promise<ReleasePlanDocument> {
  let response: Response
  try {
    response = await fetch(sharedPlanUrl(planId), {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify({ plan, baseRevision }),
      cache: 'no-store',
      signal: AbortSignal.timeout(SHARED_REQUEST_TIMEOUT_MS),
    })
  } catch {
    throw new Error(
      'Unable to reach the shared release-plan API. Your changes were not saved.'
    )
  }

  const contentType = response.headers.get('content-type') ?? ''
  const payload: unknown = contentType.includes('application/json')
    ? await response.json().catch(() => null)
    : null

  if (response.status === 409) {
    if (
      payload &&
      typeof payload === 'object' &&
      'latest' in payload
    ) {
      const latest = parseSharedDocument(payload.latest)
      throw new ReleasePlanConflictError(
        latest,
        'This plan was updated by another user. Your change was not saved; the latest version is now loaded. Close this dialog, review it and try again.'
      )
    }
    throw new Error(
      'This plan was updated by another user. Reload the page and try again.'
    )
  }
  if (!response.ok) {
    throw new Error(
      apiMessage(payload, 'Unable to save the shared release plan.')
    )
  }
  return parseSharedDocument(payload)
}

async function persistPlan(
  planId: string,
  current: ReleasePlanDocument,
  nextPlan: ReleasePlan,
  baseRevision: number
) {
  if (current.source === 'shared') {
    return saveSharedReleasePlan(planId, nextPlan, baseRevision)
  }
  const saved = writeLocalPlan(planId, nextPlan)
  return {
    plan: saved,
    revision: current.revision + 1,
    updatedAt: new Date().toISOString(),
    source: 'local' as const,
  }
}

export async function updateReleasePlanTask(
  planId: string,
  input: PlanTask,
  current: ReleasePlanDocument,
  baseRevision = current.revision
) {
  const parsed = planTaskSchema.safeParse(input)
  if (!parsed.success) throw new Error(firstIssue(parsed.error))
  if (!current.plan.tasks.some((task) => task.id === parsed.data.id)) {
    throw new Error('That release task no longer exists.')
  }
  const next: ReleasePlan = {
    ...current.plan,
    tasks: current.plan.tasks.map((task) =>
      task.id === parsed.data.id ? parsed.data : task
    ),
  }
  return persistPlan(planId, current, next, baseRevision)
}

export async function createReleasePlanTask(
  planId: string,
  input: PlanTask,
  current: ReleasePlanDocument,
  baseRevision = current.revision
) {
  const parsed = planTaskSchema.safeParse(input)
  if (!parsed.success) throw new Error(firstIssue(parsed.error))
  if (current.plan.tasks.some((task) => task.id === parsed.data.id)) {
    throw new Error('A task with this id already exists.')
  }
  return persistPlan(
    planId,
    current,
    { ...current.plan, tasks: [...current.plan.tasks, parsed.data] },
    baseRevision
  )
}

export async function deleteReleasePlanTask(
  planId: string,
  id: string,
  current: ReleasePlanDocument,
  baseRevision = current.revision
) {
  if (!current.plan.tasks.some((task) => task.id === id)) {
    throw new Error('That release task no longer exists.')
  }
  return persistPlan(
    planId,
    current,
    {
      ...current.plan,
      tasks: current.plan.tasks.filter((task) => task.id !== id),
    },
    baseRevision
  )
}

export async function renameReleasePlanDeveloper(
  planId: string,
  input: {
    developerId: PlanTask['developerId']
    name: string
  },
  current: ReleasePlanDocument,
  baseRevision = current.revision
) {
  const parsed = renameDeveloperSchema.safeParse(input)
  if (!parsed.success) throw new Error(firstIssue(parsed.error))
  const developer = current.plan.developers.find(
    (item) => item.id === parsed.data.developerId
  )
  if (!developer) throw new Error('That developer no longer exists.')
  const duplicate = current.plan.developers.some(
    (item) =>
      item.id !== developer.id &&
      item.name.toLowerCase() === parsed.data.name.toLowerCase()
  )
  if (duplicate) throw new Error('Developer names must be unique.')
  return persistPlan(
    planId,
    current,
    {
      ...current.plan,
      developers: current.plan.developers.map((item) =>
        item.id === developer.id ? { ...item, name: parsed.data.name } : item
      ),
    },
    baseRevision
  )
}

export async function resetReleasePlan(
  planId: string,
  current: ReleasePlanDocument,
  baseRevision = current.revision
) {
  if (current.source === 'local') {
    try {
      window.localStorage.removeItem(localStorageKey(planId))
    } catch {
      throw new Error(
        'Could not reset the release plan in this browser storage.'
      )
    }
    return readLocalDocument(planId)
  }
  return persistPlan(
    planId,
    current,
    structuredClone(seedReleasePlan),
    baseRevision
  )
}
