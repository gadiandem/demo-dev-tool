import * as React from 'react'
import { Loader2, Plus, Save } from 'lucide-react'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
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

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setError('')
    if (!draft.title.trim()) {
      setError('Task title is required.')
      return
    }
    if (!draft.function.trim()) {
      setError('Function is required.')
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
    try {
      await onSave(draft)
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
      <DialogContent className='sm:max-w-xl'>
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
              : 'Adjust the owner, function, dates or status. Saving updates the timeline and task list.'}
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
              <Label htmlFor='release-task-function'>Function</Label>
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
              <Input
                id='release-task-start'
                type='date'
                value={draft.startDate}
                onChange={(event) => update({ startDate: event.target.value })}
              />
            </div>
            <div className='space-y-1.5'>
              <Label htmlFor='release-task-end'>End date</Label>
              <Input
                id='release-task-end'
                type='date'
                value={draft.endDate}
                onChange={(event) => update({ endDate: event.target.value })}
              />
            </div>
          </div>
          <p className='text-[11px] text-muted-foreground'>
            {countPlanWorkdays(draft.startDate, draft.endDate)} working days
            selected · weekends are excluded. Dates use the plan calendar.
          </p>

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
