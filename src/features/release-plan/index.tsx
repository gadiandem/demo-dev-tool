import * as React from 'react'
import { getRouteApi } from '@tanstack/react-router'
import { Link2, Plus, RotateCcw } from 'lucide-react'
import { toast } from 'sonner'
import { ConfirmDialog } from '@/components/confirm-dialog'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { PlanSummaryTable } from './components/plan-summary-table'
import { ReleaseTaskDialog } from './components/release-task-dialog'
import { TaskTimeline } from './components/task-timeline'
import {
  useCreateReleasePlanTask,
  useDeleteReleasePlanTask,
  useReleasePlan,
  useRenameReleaseDeveloper,
  useResetReleasePlan,
  useUpdateReleasePlanTask,
} from './hooks/use-release-plan'
import {
  DEFAULT_RELEASE_PLAN_ID,
  type DeveloperId,
  type PlanTask,
} from './schemas'
import { minPlanDate } from './utils/plan-dates'
import { timeLogWorkdays } from './utils/time-logs'

const route = getRouteApi('/_authenticated/release-plan')

type TaskEditor =
  | { mode: 'edit'; task: PlanTask; baseRevision: number }
  | { mode: 'create'; task: PlanTask; baseRevision: number }

export function ReleasePlanPage() {
  const { plan: planIdFromSearch } = route.useSearch()
  const planId = planIdFromSearch ?? DEFAULT_RELEASE_PLAN_ID
  const planQuery = useReleasePlan(planId)
  const updateTask = useUpdateReleasePlanTask(planId)
  const createTask = useCreateReleasePlanTask(planId)
  const deleteTask = useDeleteReleasePlanTask(planId)
  const renameDeveloper = useRenameReleaseDeveloper(planId)
  const resetPlan = useResetReleasePlan(planId)
  const [taskEditor, setTaskEditor] = React.useState<TaskEditor | null>(null)
  const [deletingTask, setDeletingTask] = React.useState<PlanTask | null>(null)
  const [resetOpen, setResetOpen] = React.useState(false)

  const planDocument = planQuery.data
  if (!planDocument) {
    if (planQuery.isError) {
      return (
        <div className='space-y-3'>
          <h1 className='text-2xl font-bold tracking-tight'>Task timeline</h1>
          <p role='alert' className='text-sm text-destructive'>
            {planQuery.error instanceof Error
              ? planQuery.error.message
              : 'Unable to load the shared release plan.'}
          </p>
          <Button
            type='button'
            variant='outline'
            onClick={() => void planQuery.refetch()}
            disabled={planQuery.isFetching}
          >
            Retry
          </Button>
        </div>
      )
    }
    return (
      <div className='space-y-3'>
        <h1 className='text-2xl font-bold tracking-tight'>Task timeline</h1>
        <p className='text-sm text-muted-foreground'>
          Loading the shared plan…
        </p>
      </div>
    )
  }
  const { plan, source, revision } = planDocument
  const isShared = source === 'shared'

  const openEditTask = (task: PlanTask) =>
    setTaskEditor({ mode: 'edit', task, baseRevision: revision })

  const openAddTask = () => {
    const implementationStart =
      minPlanDate(
        plan.tasks
          .filter((task) => !task.id.includes('research'))
          .map((task) => task.startDate)
      ) ??
      minPlanDate(plan.tasks.map((task) => task.startDate)) ??
      '2027-01-06'
    setTaskEditor({
      mode: 'create',
      baseRevision: revision,
      task: {
        id: `plan-task-${crypto.randomUUID()}`,
        title: '',
        function: '',
        description: '',
        scope: 'Fullstack',
        startDate: implementationStart,
        endDate: implementationStart,
        status: 'planned',
        developerId: plan.developers[0]?.id ?? 'huy',
        timeLogs: {},
      },
    })
  }

  const handleSaveTask = async (draft: PlanTask) => {
    if (!taskEditor) return
    if (taskEditor.mode === 'create') {
      await createTask.mutateAsync({
        task: draft,
        baseRevision: taskEditor.baseRevision,
      })
      toast.success('Release task added.')
    } else {
      await updateTask.mutateAsync({
        task: draft,
        baseRevision: taskEditor.baseRevision,
      })
      toast.success('Release task updated.')
    }
    setTaskEditor(null)
  }

  const handleDeleteTask = () => {
    if (!deletingTask) return
    deleteTask.mutate(deletingTask.id, {
      onSuccess: () => {
        setDeletingTask(null)
        toast.success('Release task deleted.')
      },
      onError: (cause) => {
        toast.error(
          cause instanceof Error
            ? cause.message
            : 'Unable to delete this task.'
        )
      },
    })
  }

  const handleRenameDeveloper = async (
    developerId: DeveloperId,
    name: string
  ) => {
    try {
      await renameDeveloper.mutateAsync({ developerId, name })
      toast.success('Developer name updated.')
      return true
    } catch (cause) {
      toast.error(
        cause instanceof Error
          ? cause.message
          : 'Unable to rename this developer.'
      )
      return false
    }
  }

  const handleLogTime = async (
    task: PlanTask,
    day: string,
    hours: number
  ) => {
    const currentTask = plan.tasks.find((item) => item.id === task.id)
    if (!currentTask) throw new Error('That release task no longer exists.')
    if (!timeLogWorkdays(currentTask).includes(day)) {
      throw new Error('Choose a planned working day for this task.')
    }
    if (!Number.isFinite(hours) || hours < 0 || hours > 8) {
      throw new Error('Enter a number from 0 to 8 hours.')
    }
    const nextTimeLogs = { ...currentTask.timeLogs }
    if (hours === 0) delete nextTimeLogs[day]
    else nextTimeLogs[day] = hours
    try {
      await updateTask.mutateAsync({
        task: { ...currentTask, timeLogs: nextTimeLogs },
        baseRevision: revision,
      })
    } catch (cause) {
      toast.error(
        cause instanceof Error ? cause.message : 'Unable to save time log.'
      )
      throw cause
    }
  }

  const handleReset = () => {
    resetPlan.mutate(undefined, {
      onSuccess: () => {
        setTaskEditor(null)
        setDeletingTask(null)
        setResetOpen(false)
        toast.success('Release plan reset to baseline.')
      },
      onError: (cause) => {
        toast.error(
          cause instanceof Error
            ? cause.message
            : 'Unable to reset the release plan.'
        )
      },
    })
  }

  const handleCopyShareLink = async () => {
    try {
      const url = new URL(window.location.href)
      url.searchParams.set('plan', planId)
      await navigator.clipboard.writeText(url.toString())
      toast.success('Share link copied.')
    } catch {
      toast.error('Unable to copy the share link.')
    }
  }

  const editorPending =
    taskEditor?.mode === 'create' ? createTask.isPending : updateTask.isPending

  return (
    <div className='space-y-7'>
      <TaskTimeline
        developers={plan.developers}
        tasks={plan.tasks}
        onEditTask={openEditTask}
        onRenameDeveloper={handleRenameDeveloper}
        onLogTime={handleLogTime}
      />

      <section aria-labelledby='task-summary-title' className='space-y-4'>
        <div className='flex flex-wrap items-end justify-between gap-3'>
          <div>
            <h2
              id='task-summary-title'
              className='text-lg font-semibold tracking-tight'
            >
              Task list
            </h2>
            <p className='mt-1 text-sm text-muted-foreground'>
              Developer, story, start/end date, workdays and status for
              every task. Add, edit or delete tasks here.
            </p>
            <div className='mt-2 flex flex-wrap items-center gap-2'>
              <Badge variant={isShared ? 'success' : 'warning'}>
                {isShared ? 'Shared autosave' : 'Local only'}
              </Badge>
              <span className='text-[11px] text-muted-foreground'>
                {isShared ? (
                  <>
                    Plan{' '}
                    <code className='rounded bg-muted px-1 py-0.5 text-[10px]'>
                      {planId}
                    </code>{' '}
                    saves to Upstash Redis and refreshes in other browsers
                    every 5 seconds.
                  </>
                ) : (
                  'Remote shared plan is off or unavailable; edits stay in this browser localStorage.'
                )}
              </span>
            </div>
          </div>
          <div className='flex flex-wrap items-center gap-2'>
            {isShared ? (
              <Button
                type='button'
                variant='outline'
                onClick={() => void handleCopyShareLink()}
              >
                <Link2 className='size-4' />
                Copy share link
              </Button>
            ) : null}
            <Button type='button' onClick={openAddTask}>
              <Plus className='size-4' />
              Add task
            </Button>
            <Button
              type='button'
              variant='outline'
              onClick={() => setResetOpen(true)}
              disabled={resetPlan.isPending}
            >
              <RotateCcw className='size-4' />
              Reset baseline
            </Button>
          </div>
        </div>
        <PlanSummaryTable
          developers={plan.developers}
          tasks={plan.tasks}
          onEditTask={openEditTask}
          onDeleteTask={setDeletingTask}
        />
      </section>

      {taskEditor && (
        <ReleaseTaskDialog
          key={`${taskEditor.mode}-${taskEditor.task.id}`}
          task={taskEditor.task}
          mode={taskEditor.mode}
          developers={plan.developers}
          pending={Boolean(editorPending)}
          onClose={() => setTaskEditor(null)}
          onSave={handleSaveTask}
        />
      )}

      <ConfirmDialog
        open={Boolean(deletingTask)}
        onOpenChange={(open) => {
          if (!open) setDeletingTask(null)
        }}
        title='Delete release task?'
        desc={
          deletingTask
            ? `"${deletingTask.title}" will be removed from the timeline and task list.`
            : ''
        }
        confirmText='Delete task'
        destructive
        isLoading={deleteTask.isPending}
        handleConfirm={handleDeleteTask}
      />

      <ConfirmDialog
        open={resetOpen}
        onOpenChange={setResetOpen}
        title='Reset release plan?'
        desc={
          isShared
            ? 'This restores the baseline for the shared plan. Everyone viewing this link will see the baseline after refresh. Current edits will be replaced.'
            : 'This restores the baseline for this browser. Current edits will be replaced.'
        }
        confirmText='Reset plan'
        destructive
        isLoading={resetPlan.isPending}
        handleConfirm={handleReset}
      />
    </div>
  )
}
