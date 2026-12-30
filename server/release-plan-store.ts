import { Redis } from '@upstash/redis'
import { seedReleasePlan } from '../src/features/release-plan/data/seed-plan'
import {
  releasePlanSchema,
  type ReleasePlan,
} from '../src/features/release-plan/schemas'

export type SharedReleasePlanRecord = {
  plan: ReleasePlan
  revision: number
  updatedAt: string | null
}

type StoredSharedReleasePlan = {
  plan: unknown
  updatedAt?: unknown
}

const KEY_PREFIX = `flocash-demo:release-plan:v${seedReleasePlan.version}`

const COMPARE_AND_SET_SCRIPT = `-- release-plan-compare-and-set
local current = tonumber(redis.call('GET', KEYS[2]) or '0')
if current ~= tonumber(ARGV[1]) then
  return 0
end
redis.call('SET', KEYS[1], ARGV[2])
redis.call('SET', KEYS[2], tostring(current + 1))
return 1
`

export class SharedReleasePlanConflictError extends Error {
  readonly latest: SharedReleasePlanRecord

  constructor(latest: SharedReleasePlanRecord) {
    super('This release plan was changed by another user.')
    this.name = 'SharedReleasePlanConflictError'
    this.latest = latest
  }
}

function getRedisConfig() {
  const url = (
    process.env.UPSTASH_REDIS_REST_URL ??
    process.env.KV_REST_API_URL ??
    ''
  ).trim()
  const token = (
    process.env.UPSTASH_REDIS_REST_TOKEN ??
    process.env.KV_REST_API_TOKEN ??
    ''
  ).trim()
  return { url, token }
}

export function isSharedReleasePlanConfigured() {
  const { url, token } = getRedisConfig()
  return Boolean(url && token)
}

let cachedRedis: Redis | null = null
let cachedConfig = ''

function getRedisClient() {
  const { url, token } = getRedisConfig()
  if (!url || !token) {
    throw new Error('Shared release-plan storage is not configured.')
  }
  const nextConfig = `${url}|${token}`
  if (!cachedRedis || cachedConfig !== nextConfig) {
    cachedRedis = new Redis({ url, token })
    cachedConfig = nextConfig
  }
  return cachedRedis
}

export function sharedReleasePlanKeys(planId: string) {
  return {
    planKey: `${KEY_PREFIX}:${planId}:plan`,
    revisionKey: `${KEY_PREFIX}:${planId}:revision`,
  }
}

function parseRevision(value: unknown) {
  const revision = Number(value ?? 0)
  if (!Number.isInteger(revision) || revision < 0) {
    throw new Error('The shared release-plan revision is invalid.')
  }
  return revision
}

function decodeStoredPlan(value: unknown) {
  let decoded = value
  if (typeof decoded === 'string') {
    try {
      decoded = JSON.parse(decoded)
    } catch {
      throw new Error('The shared release plan is not valid JSON.')
    }
  }
  if (!decoded || typeof decoded !== 'object') {
    throw new Error('The shared release plan is empty or invalid.')
  }
  const stored = decoded as StoredSharedReleasePlan
  const parsed = releasePlanSchema.safeParse(stored.plan)
  if (!parsed.success) {
    throw new Error(
      'The shared release plan is invalid or uses an outdated schema. Reset it or clear the Redis key.'
    )
  }
  return {
    plan: parsed.data,
    updatedAt: typeof stored.updatedAt === 'string' ? stored.updatedAt : null,
  }
}

export async function readSharedReleasePlan(
  planId: string
): Promise<SharedReleasePlanRecord> {
  const redis = getRedisClient()
  const { planKey, revisionKey } = sharedReleasePlanKeys(planId)
  const [storedPlan, storedRevision] = await Promise.all([
    redis.get<unknown>(planKey),
    redis.get<unknown>(revisionKey),
  ])
  const revision = parseRevision(storedRevision)
  if (storedPlan === null || storedPlan === undefined) {
    return {
      plan: structuredClone(seedReleasePlan),
      revision,
      updatedAt: null,
    }
  }
  const { plan, updatedAt } = decodeStoredPlan(storedPlan)
  return { plan, revision, updatedAt }
}

export async function writeSharedReleasePlan(
  planId: string,
  input: unknown,
  baseRevision: number
): Promise<SharedReleasePlanRecord> {
  const parsed = releasePlanSchema.safeParse(input)
  if (!parsed.success) {
    throw new Error(
      parsed.error.issues[0]?.message ?? 'Check the release plan fields.'
    )
  }
  if (!Number.isInteger(baseRevision) || baseRevision < 0) {
    throw new Error('A valid base revision is required.')
  }

  const redis = getRedisClient()
  const { planKey, revisionKey } = sharedReleasePlanKeys(planId)
  const updatedAt = new Date().toISOString()
  const storedValue = JSON.stringify({
    plan: parsed.data,
    updatedAt,
  })
  const result = await redis.eval<[string, string], number>(
    COMPARE_AND_SET_SCRIPT,
    [planKey, revisionKey],
    [String(baseRevision), storedValue]
  )
  if (Number(result) !== 1) {
    throw new SharedReleasePlanConflictError(
      await readSharedReleasePlan(planId)
    )
  }
  return {
    plan: parsed.data,
    revision: baseRevision + 1,
    updatedAt,
  }
}
