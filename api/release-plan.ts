import {
  isSharedReleasePlanConfigured,
  readSharedReleasePlan,
  SharedReleasePlanConflictError,
  writeSharedReleasePlan,
} from '../server/release-plan-store'
import {
  DEFAULT_RELEASE_PLAN_ID,
  releasePlanIdSchema,
  releasePlanSchema,
} from '../src/features/release-plan/schemas'

const MAX_BODY_LENGTH = 100_000

function jsonResponse(data: unknown, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store',
    },
  })
}

function errorMessage(error: unknown, fallback: string) {
  return error instanceof Error && error.message ? error.message : fallback
}

function parsePlanId(request: Request) {
  const rawPlanId =
    new URL(request.url).searchParams.get('planId') ?? DEFAULT_RELEASE_PLAN_ID
  const parsed = releasePlanIdSchema.safeParse(rawPlanId)
  if (!parsed.success) {
    return {
      error: jsonResponse(
        {
          code: 'INVALID_RELEASE_PLAN_ID',
          message:
            parsed.error.issues[0]?.message ?? 'The release plan id is invalid.',
        },
        400
      ),
    }
  }
  return { planId: parsed.data }
}

function storageNotConfiguredResponse() {
  return jsonResponse(
    {
      code: 'SHARED_RELEASE_PLAN_NOT_CONFIGURED',
      message:
        'Shared Redis storage is not configured. Add Upstash Redis REST URL and token environment variables to Vercel.',
    },
    503
  )
}

export async function GET(request: Request) {
  const idResult = parsePlanId(request)
  if ('error' in idResult) return idResult.error
  if (!isSharedReleasePlanConfigured()) return storageNotConfiguredResponse()

  try {
    return jsonResponse(await readSharedReleasePlan(idResult.planId))
  } catch (error) {
    return jsonResponse(
      {
        code: 'SHARED_RELEASE_PLAN_READ_FAILED',
        message: errorMessage(error, 'Unable to read the shared release plan.'),
      },
      500
    )
  }
}

export async function PUT(request: Request) {
  const idResult = parsePlanId(request)
  if ('error' in idResult) return idResult.error
  if (!isSharedReleasePlanConfigured()) return storageNotConfiguredResponse()

  let body: unknown
  try {
    const raw = await request.text()
    if (raw.length > MAX_BODY_LENGTH) {
      return jsonResponse(
        {
          code: 'RELEASE_PLAN_TOO_LARGE',
          message: 'The release plan payload is too large.',
        },
        413
      )
    }
    body = JSON.parse(raw)
  } catch {
    return jsonResponse(
      {
        code: 'INVALID_RELEASE_PLAN_BODY',
        message: 'Send a JSON body with the plan and baseRevision.',
      },
      400
    )
  }

  if (!body || typeof body !== 'object') {
    return jsonResponse(
      {
        code: 'INVALID_RELEASE_PLAN_BODY',
        message: 'Send a JSON body with the plan and baseRevision.',
      },
      400
    )
  }
  const { plan: rawPlan, baseRevision } = body as {
    plan?: unknown
    baseRevision?: unknown
  }
  if (
    typeof baseRevision !== 'number' ||
    !Number.isInteger(baseRevision) ||
    baseRevision < 0
  ) {
    return jsonResponse(
      {
        code: 'INVALID_BASE_REVISION',
        message: 'A valid baseRevision number is required.',
      },
      400
    )
  }
  const parsedPlan = releasePlanSchema.safeParse(rawPlan)
  if (!parsedPlan.success) {
    return jsonResponse(
      {
        code: 'INVALID_RELEASE_PLAN',
        message:
          parsedPlan.error.issues[0]?.message ??
          'Check the release plan fields.',
      },
      400
    )
  }

  try {
    return jsonResponse(
      await writeSharedReleasePlan(
        idResult.planId,
        parsedPlan.data,
        baseRevision
      )
    )
  } catch (error) {
    if (error instanceof SharedReleasePlanConflictError) {
      return jsonResponse(
        {
          code: 'RELEASE_PLAN_CONFLICT',
          message: error.message,
          latest: error.latest,
        },
        409
      )
    }
    return jsonResponse(
      {
        code: 'SHARED_RELEASE_PLAN_WRITE_FAILED',
        message: errorMessage(
          error,
          'Unable to save the shared release plan.'
        ),
      },
      500
    )
  }
}
