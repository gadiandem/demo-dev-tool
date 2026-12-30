import type { PlanTask } from '../schemas'
import { countPlanWorkdays, listPlanWorkdays } from './plan-dates'

export const HOURS_PER_WORKDAY = 8
export const MAX_DAILY_LOG_HOURS = 8

export function plannedHoursForTask(
  task: Pick<PlanTask, 'startDate' | 'endDate'>
) {
  return countPlanWorkdays(task.startDate, task.endDate) * HOURS_PER_WORKDAY
}

export function loggedHoursForTask(task: Pick<PlanTask, 'timeLogs'>) {
  return Object.values(task.timeLogs).reduce(
    (total, hours) => total + hours,
    0
  )
}

export function timeLogWorkdays(
  task: Pick<PlanTask, 'startDate' | 'endDate'>
) {
  return listPlanWorkdays(task.startDate, task.endDate)
}

export function pruneTimeLogs(
  timeLogs: Record<string, number>,
  startDate: string,
  endDate: string
) {
  const validDates = new Set(listPlanWorkdays(startDate, endDate))
  const next: Record<string, number> = {}
  for (const [date, hours] of Object.entries(timeLogs)) {
    if (
      validDates.has(date) &&
      Number.isFinite(hours) &&
      hours > 0 &&
      hours <= MAX_DAILY_LOG_HOURS
    ) {
      next[date] = Math.round(hours * 100) / 100
    }
  }
  return next
}

export function formatHours(hours: number) {
  return `${Number.isInteger(hours) ? hours : Number(hours.toFixed(1))}h`
}
