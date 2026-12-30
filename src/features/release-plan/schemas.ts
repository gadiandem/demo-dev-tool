import { isWeekend, isValid, parseISO } from 'date-fns'
import { z } from 'zod'

export const DEVELOPER_IDS = ['huy', 'quan', 'kamoza'] as const
export type DeveloperId = (typeof DEVELOPER_IDS)[number]

export const DEFAULT_RELEASE_PLAN_ID = 'main'

export const releasePlanIdSchema = z
  .string()
  .trim()
  .min(1, 'Plan id is required.')
  .max(64, 'Plan id must be 64 characters or fewer.')
  .regex(
    /^[A-Za-z0-9_-]+$/,
    'Plan id can only contain letters, numbers, underscores and hyphens.'
  )

export const releasePlanSearchSchema = z.object({
  plan: releasePlanIdSchema.optional().catch(undefined),
})

export const PLAN_TASK_STATUSES = [
  'planned',
  'in_progress',
  'in_review',
  'blocked',
  'done',
] as const
export type PlanTaskStatus = (typeof PLAN_TASK_STATUSES)[number]

export const planTaskStatusLabel: Record<PlanTaskStatus, string> = {
  planned: 'Not started',
  in_progress: 'In progress',
  in_review: 'In review',
  blocked: 'Blocked',
  done: 'Done',
}

const isoDatePattern = /^\d{4}-\d{2}-\d{2}$/

const planDateSchema = z
  .string()
  .regex(isoDatePattern, 'Use YYYY-MM-DD format.')
  .refine(
    (value) => isoDatePattern.test(value) && isValid(parseISO(value)),
    'Enter a valid date.'
  )

export const developerSchema = z.object({
  id: z.enum(DEVELOPER_IDS),
  name: z
    .string()
    .trim()
    .min(2, 'Developer name must be at least 2 characters.')
    .max(40, 'Developer name must be 40 characters or fewer.'),
  role: z.string().trim().min(2).max(140),
})
export type PlanDeveloper = z.infer<typeof developerSchema>

export const planTaskSchema = z
  .object({
    id: z.string().min(1),
    title: z
      .string()
      .trim()
      .min(3, 'Task title must be at least 3 characters.')
      .max(100, 'Task title must be 100 characters or fewer.'),
    function: z
      .string()
      .trim()
      .min(2, 'Story must be at least 2 characters.')
      .max(40, 'Story must be 40 characters or fewer.'),
    description: z
      .string()
      .trim()
      .max(400, 'Description must be 400 characters or fewer.'),
    scope: z.literal('Fullstack'),
    startDate: planDateSchema,
    endDate: planDateSchema,
    status: z.enum(PLAN_TASK_STATUSES),
    developerId: z.enum(DEVELOPER_IDS),
    timeLogs: z
      .record(
        z.string(),
        z
          .number()
          .min(0, 'Logged hours cannot be negative.')
          .max(8, 'You can log at most 8 hours per working day.')
      )
      .default({}),
  })
  .superRefine((task, context) => {
    if (task.startDate > task.endDate) {
      context.addIssue({
        code: 'custom',
        path: ['endDate'],
        message: 'End date must be on or after the start date.',
      })
    }
    for (const [date, hours] of Object.entries(task.timeLogs)) {
      if (
        !isValid(parseISO(date)) ||
        isWeekend(parseISO(date)) ||
        date < task.startDate ||
        date > task.endDate
      ) {
        context.addIssue({
          code: 'custom',
          path: ['timeLogs', date],
          message: `${hours}h is not on a working day inside the task dates.`,
        })
      }
    }
  })
export type PlanTask = z.infer<typeof planTaskSchema>

export const releasePlanSchema = z
  .object({
    version: z.literal(6),
    developers: z.array(developerSchema).length(3),
    tasks: z.array(planTaskSchema),
  })
  .superRefine((plan, context) => {
    const ids = new Set(plan.developers.map((developer) => developer.id))
    for (const task of plan.tasks) {
      if (!ids.has(task.developerId)) {
        context.addIssue({
          code: 'custom',
          path: ['tasks'],
          message: `Task ${task.id} references an unknown developer.`,
        })
      }
    }
  })
export type ReleasePlan = z.infer<typeof releasePlanSchema>

export const renameDeveloperSchema = z.object({
  developerId: z.enum(DEVELOPER_IDS),
  name: z
    .string()
    .trim()
    .min(2, 'Developer name must be at least 2 characters.')
    .max(40, 'Developer name must be 40 characters or fewer.'),
})
