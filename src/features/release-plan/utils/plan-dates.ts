import { eachDayOfInterval, format, isWeekend, isValid, parseISO } from 'date-fns'

export function formatPlanDate(value: string) {
  const date = parseISO(value)
  return isValid(date) ? format(date, 'dd MMM yyyy') : value
}

export function countPlanWorkdays(startDate: string, endDate: string) {
  if (!startDate || !endDate || startDate > endDate) return 0
  try {
    return eachDayOfInterval({
      start: parseISO(startDate),
      end: parseISO(endDate),
    }).filter((date) => !isWeekend(date)).length
  } catch {
    return 0
  }
}

export function listPlanWorkdays(startDate: string, endDate: string) {
  if (!startDate || !endDate || startDate > endDate) return []
  try {
    return eachDayOfInterval({
      start: parseISO(startDate),
      end: parseISO(endDate),
    })
      .filter((date) => !isWeekend(date))
      .map((date) => format(date, 'yyyy-MM-dd'))
  } catch {
    return []
  }
}

export function minPlanDate(values: string[]) {
  return [...values].filter(Boolean).sort()[0]
}

export function maxPlanDate(values: string[]) {
  const sorted = [...values].filter(Boolean).sort()
  return sorted[sorted.length - 1]
}
