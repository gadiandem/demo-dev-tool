import * as React from 'react'
import { Input } from '@/components/ui/input'
import type { PlanTask } from '../schemas'
import { formatPlanDate } from '../utils/plan-dates'

export function TimeLogInput({
  task,
  day,
  value,
  onLogTime,
}: {
  task: PlanTask
  day: string
  value: number
  onLogTime: (
    task: PlanTask,
    day: string,
    hours: number
  ) => Promise<void>
}) {
  const [draft, setDraft] = React.useState(value > 0 ? String(value) : '')
  const [saving, setSaving] = React.useState(false)
  const [invalid, setInvalid] = React.useState(false)

  const commit = async () => {
    if (saving) return
    const raw = draft.trim().replace(',', '.')
    const parsed = raw === '' ? 0 : Number(raw)
    if (!Number.isFinite(parsed) || parsed < 0 || parsed > 8) {
      setInvalid(true)
      return
    }
    const hours = Math.round(parsed * 100) / 100
    if (hours === value) {
      setDraft(value > 0 ? String(value) : '')
      setInvalid(false)
      return
    }
    setSaving(true)
    try {
      await onLogTime(task, day, hours)
      setDraft(hours > 0 ? String(hours) : '')
      setInvalid(false)
    } catch {
      setInvalid(true)
    } finally {
      setSaving(false)
    }
  }

  return (
    <Input
      type='number'
      min={0}
      max={8}
      step={0.5}
      inputMode='decimal'
      placeholder='0'
      value={draft}
      disabled={saving}
      aria-label={`Log hours for ${task.title} on ${formatPlanDate(day)}`}
      aria-invalid={invalid || undefined}
      title={
        invalid
          ? 'Enter a number from 0 to 8 hours.'
          : `${task.title} · ${formatPlanDate(day)} · hours 0–8`
      }
      onChange={(event) => {
        setDraft(event.target.value)
        setInvalid(false)
      }}
      onBlur={() => void commit()}
      onFocus={(event) => event.currentTarget.select()}
      onKeyDown={(event) => {
        if (event.key === 'Enter') {
          event.preventDefault()
          event.currentTarget.blur()
        }
        if (event.key === 'Escape') {
          setDraft(value > 0 ? String(value) : '')
          setInvalid(false)
          event.currentTarget.blur()
        }
      }}
      className='no-spin h-7 w-full min-w-0 rounded-md bg-white px-1 text-center text-[11px] shadow-xs aria-invalid:border-destructive'
    />
  )
}
