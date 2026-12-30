import * as React from 'react'
import { format, isValid, parseISO } from 'date-fns'
import { Loader2, Plus, Save } from 'lucide-react'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { DatePicker } from '@/components/date-picker'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Textarea } from '@/components/ui/textarea'
import {
  PLAN_TASK_STATUSES,
  planTaskStatusLabel,
  type DeveloperId,
  type PlanDeveloper,
  type PlanTask,
  type PlanTaskStatus,
} from '../schemas'
import { countPlanWorkdays } from '../utils/plan-dates'
import {
  formatHours,
  loggedHoursForTask,
  plannedHoursForTask,
  pruneTimeLogs,
  timeLogWorkdays,
} from '../utils/time-logs'

function parseTaskDate(value: string) {
  const date = parseISO(value)
  return isValid(date) ? date : undefined
}

export function ReleaseTaskDialog({
  task,
  mode = 'edit',
  developers,
  pending,
  onClose,
  onSave,
}: {
  task: PlanTask
  mode?: 'create' | 'edit'
  developers: PlanDeveloper[]
  pending: boolean
  onClose: () => void
  onSave: (task: PlanTask) => Promise<void>
}) {
  const isNew = mode === 'create'
  const [draft, setDraft] = React.useState<PlanTask>(task)
  const [error, setError] = React.useState('')
  const update = (patch: Partial<PlanTask>) =>
    setDraft((current) => ({ ...current, ...patch }))
  const updateDates = (patch: Partial<Pick<PlanTask, 'startDate' | 'endDate'>>) =>
    setDraft((current) => {
      const next = { ...current, ...patch }
      if (next.startDate > next.endDate) return next
      return {
        ...next,
        timeLogs: pruneTimeLogs(
          current.timeLogs,
          next.startDate,
          next.endDate
        ),
      }
    })
  const updateTimeLog = (day: string, rawValue: string) =>
    setDraft((current) => {
      const nextLogs = { ...current.timeLogs }
      const hours = rawValue === '' ? 0 : Number(rawValue)
      if (!Number.isFinite(hours) || hours <= 0) {
        delete nextLogs[day]
      } else {
        nextLogs[day] = Math.min(8, Math.max(0, hours))
      }
      return { ...current, timeLogs: nextLogs }
    })
  const workdays = timeLogWorkdays(draft)
  const plannedHours = plannedHoursForTask(draft)
  const loggedHours = loggedHoursForTask(draft)

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setError('')
    if (!draft.title.trim()) {
      setError('Task title is required.')
      return
    }
    if (!draft.function.trim()) {
      setError('Story is required.')
      return
    }
    if (
      draft.startDate &&
      draft.endDate &&
      draft.startDate > draft.endDate
    ) {
      setError('End date must be on or after the start date.')
      return
    }
    if (loggedHours > plannedHours) {
      setError('Logged hours cannot exceed the planned hours for this task.')
      return
    }
    const taskToSave: PlanTask = {
      ...draft,
      timeLogs: pruneTimeLogs(draft.timeLogs, draft.startDate, draft.endDate),
    }
    try {
      await onSave(taskToSave)
    } catch (cause) {
      setError(
        cause instanceof Error ? cause.message : 'Unable to save this task.'
      )
    }
  }

  return (
    <Dialog
      open
      onOpenChange={(open) => {
        if (!open && !pending) onClose()
      }}
    >
      <DialogContent className='sm:max-w-xl max-h-[90vh] overflow-y-auto'>
        <DialogHeader>
          <div className='mb-2 flex flex-wrap items-center gap-2'>
            <Badge variant='outline'>
              {draft.function || (isNew ? 'New task' : 'Uncategorised')}
            </Badge>
            <Badge variant='secondary'>{draft.scope}</Badge>
          </div>
          <DialogTitle>
            {isNew ? 'Add release task' : 'Edit release task'}
          </DialogTitle>
          <DialogDescription>
            {isNew
              ? 'Create a new fullstack screen task. Saving adds it to the timeline and the task list.'
              : 'Adjust the owner, story, dates or status. Saving updates the timeline and task list.'}
          </DialogDescription>
        </DialogHeader>

        <form className='space-y-4' onSubmit={handleSubmit}>
          <div className='space-y-1.5'>
            <Label htmlFor='release-task-title'>Task title</Label>
            <Input
              id='release-task-title'
              value={draft.title}
              onChange={(event) => update({ title: event.target.value })}
            />
          </div>

          <div className='grid gap-4 sm:grid-cols-2'>
            <div className='space-y-1.5'>
              <Label htmlFor='release-task-function'>Story</Label>
              <Input
                id='release-task-function'
                value={draft.function}
                onChange={(event) => update({ function: event.target.value })}
              />
            </div>
            <div className='space-y-1.5'>
              <Label htmlFor='release-task-developer'>Developer</Label>
              <Select
                value={draft.developerId}
                onValueChange={(value) =>
                  update({ developerId: value as DeveloperId })
                }
              >
                <SelectTrigger id='release-task-developer'>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {developers.map((developer) => (
                    <SelectItem key={developer.id} value={developer.id}>
                      {developer.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className='grid gap-4 sm:grid-cols-2'>
            <div className='space-y-1.5'>
              <Label htmlFor='release-task-start'>Start date</Label>
              <DatePicker
                id='release-task-start'
                selected={parseTaskDate(draft.startDate)}
                defaultMonth={parseTaskDate(draft.startDate)}
                onSelect={(date) => {
                  if (date) {
                    updateDates({ startDate: format(date, 'yyyy-MM-dd') })
                  }
                }}
                placeholder='Pick a start date'
                className='w-full'
              />
            </div>
            <div className='space-y-1.5'>
              <Label htmlFor='release-task-end'>End date</Label>
              <DatePicker
                id='release-task-end'
                selected={parseTaskDate(draft.endDate)}
                defaultMonth={parseTaskDate(draft.endDate)}
                onSelect={(date) => {
                  if (date) updateDates({ endDate: format(date, 'yyyy-MM-dd') })
                }}
                placeholder='Pick an end date'
                className='w-full'
              />
            </div>
          </div>
          <p className='text-[11px] text-muted-foreground'>
            {countPlanWorkdays(draft.startDate, draft.endDate)} working days
            selected · weekends are excluded. Start and end are the planned
            task dates.
          </p>

          <div className='space-y-2 rounded-lg border bg-muted/20 p-3'>
            <div className='flex flex-wrap items-start justify-between gap-2'>
              <div>
                <span
                  id='release-task-time-log'
                  className='text-sm font-medium leading-none'
                >
                  Time log
                </span>
                <p className='mt-1 text-[11px] leading-relaxed text-muted-foreground'>
                  Log hours on each planned working day. Maximum 8h/day and{' '}
                  {formatHours(plannedHours)} total for this task.
                </p>
              </div>
              <Badge
                variant={
                  plannedHours > 0 && loggedHours === plannedHours
                    ? 'success'
                    : 'outline'
                }
                title='Logged hours / planned hours'
              >
                {formatHours(loggedHours)} / {formatHours(plannedHours)}
              </Badge>
            </div>
            {workdays.length === 0 ? (
              <p className='text-xs text-muted-foreground'>
                Choose valid planned dates to log time.
              </p>
            ) : (
              <div
                role='group'
                aria-labelledby='release-task-time-log'
                className='grid max-h-44 gap-2 overflow-y-auto pe-1 sm:grid-cols-2'
              >
                {workdays.map((day) => (
                  <div
                    key={day}
                    className='flex items-center gap-2 rounded-md border bg-white px-2 py-1.5'
                  >
                    <Label
                      htmlFor={`release-task-hours-${day}`}
                      className='min-w-0 flex-1 text-[11px] font-normal text-slate-600'
                    >
                      Hours · {format(parseISO(day), 'EEE dd MMM')}
                    </Label>
                    <Input
                      id={`release-task-hours-${day}`}
                      type='number'
                      min={0}
                      max={8}
                      step={0.5}
                      inputMode='decimal'
                      placeholder='0'
                      value={draft.timeLogs[day] ?? ''}
                      onChange={(event) =>
                        updateTimeLog(day, event.target.value)
                      }
                      className='no-spin h-7 w-16 px-2 text-right text-xs'
                    />
                    <span className='text-[10px] text-muted-foreground'>h</span>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className='space-y-1.5'>
            <Label htmlFor='release-task-status'>Status</Label>
            <Select
              value={draft.status}
              onValueChange={(value) =>
                update({ status: value as PlanTaskStatus })
              }
            >
              <SelectTrigger id='release-task-status' className='sm:max-w-xs'>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {PLAN_TASK_STATUSES.map((status) => (
                  <SelectItem key={status} value={status}>
                    {planTaskStatusLabel[status]}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className='space-y-1.5'>
            <Label htmlFor='release-task-description'>Description</Label>
            <Textarea
              id='release-task-description'
              value={draft.description}
              onChange={(event) => update({ description: event.target.value })}
              className='min-h-[84px]'
            />
          </div>

          {error && (
            <Alert variant='destructive'>
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}

          <DialogFooter>
            <Button
              type='button'
              variant='outline'
              disabled={pending}
              onClick={onClose}
            >
              Cancel
            </Button>
            <Button type='submit' disabled={pending}>
              {pending ? (
                <Loader2 className='size-4 animate-spin' />
              ) : isNew ? (
                <Plus className='size-4' />
              ) : (
                <Save className='size-4' />
              )}
              {isNew ? 'Add task' : 'Save changes'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
