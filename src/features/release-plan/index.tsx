import * as React from 'react'
import { Plus, RotateCcw } from 'lucide-react'
import { toast } from 'sonner'
import { ConfirmDialog } from '@/components/confirm-dialog'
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
import type { DeveloperId, PlanTask } from './schemas'
import { minPlanDate } from './utils/plan-dates'

type TaskEditor =
  | { mode: 'edit'; task: PlanTask }
  | { mode: 'create'; task: PlanTask }

export function ReleasePlanPage() {
  const planQuery = useReleasePlan()
  const updateTask = useUpdateReleasePlanTask()
  const createTask = useCreateReleasePlanTask()
  const deleteTask = useDeleteReleasePlanTask()
  const renameDeveloper = useRenameReleaseDeveloper()
  const resetPlan = useResetReleasePlan()
  const [taskEditor, setTaskEditor] = React.useState<TaskEditor | null>(null)
  const [deletingTask, setDeletingTask] = React.useState<PlanTask | null>(null)
  const [resetOpen, setResetOpen] = React.useState(false)

  const plan = planQuery.data
  if (!plan) {
    return (
      <div className='space-y-3'>
        <h1 className='text-2xl font-bold tracking-tight'>Task timeline</h1>
        <p className='text-sm text-muted-foreground'>Loading the plan…</p>
      </div>
    )
  }

  const openEditTask = (task: PlanTask) =>
    setTaskEditor({ mode: 'edit', task })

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
      },
    })
  }

  const handleSaveTask = async (draft: PlanTask) => {
    if (!taskEditor) return
    if (taskEditor.mode === 'create') {
      await createTask.mutateAsync(draft)
      toast.success('Release task added.')
    } else {
      await updateTask.mutateAsync(draft)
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

  const editorPending =
    taskEditor?.mode === 'create' ? createTask.isPending : updateTask.isPending

  return (
    <div className='space-y-7'>
      <TaskTimeline
        developers={plan.developers}
        tasks={plan.tasks}
        onEditTask={openEditTask}
        onRenameDeveloper={handleRenameDeveloper}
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
              Developer, function, start/end date, workdays and status for
              every task. Add, edit or delete tasks here; changes save in this
              browser.
            </p>
          </div>
          <div className='flex flex-wrap items-center gap-2'>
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
        desc='This restores the baseline developer names, dates, statuses and screen packages. Your current edits in this browser will be replaced.'
        confirmText='Reset plan'
        destructive
        isLoading={resetPlan.isPending}
        handleConfirm={handleReset}
      />
    </div>
  )
}
