import { PencilLine, Trash2 } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { cn } from '@/lib/utils'
import { developerStyles } from '../data/developer-styles'
import type { PlanDeveloper, PlanTask } from '../schemas'
import { countPlanWorkdays, formatPlanDate } from '../utils/plan-dates'
import {
  formatHours,
  loggedHoursForTask,
  plannedHoursForTask,
} from '../utils/time-logs'
import { PlanStatusBadge } from './plan-status-badge'

export function PlanSummaryTable({
  developers,
  tasks,
  onEditTask,
  onDeleteTask,
}: {
  developers: PlanDeveloper[]
  tasks: PlanTask[]
  onEditTask: (task: PlanTask) => void
  onDeleteTask: (task: PlanTask) => void
}) {
  const order = new Map(
    developers.map((developer, index) => [developer.id, index])
  )
  const rows = [...tasks].sort(
    (a, b) =>
      (order.get(a.developerId) ?? 999) - (order.get(b.developerId) ?? 999) ||
      a.startDate.localeCompare(b.startDate) ||
      a.endDate.localeCompare(b.endDate) ||
      a.title.localeCompare(b.title)
  )

  return (
    <div className='overflow-x-auto rounded-xl border'>
      <Table className='min-w-[1040px] text-xs'>
        <TableHeader>
          <TableRow>
            <TableHead>Developer</TableHead>
            <TableHead>Story</TableHead>
            <TableHead>Task</TableHead>
            <TableHead>Start date</TableHead>
            <TableHead>End date</TableHead>
            <TableHead className='text-center'>Workdays</TableHead>
            <TableHead className='text-center'>Log time</TableHead>
            <TableHead>Status</TableHead>
            <TableHead className='text-right'>Action</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {rows.map((task) => {
            const developer = developers.find(
              (item) => item.id === task.developerId
            )
            const tone = developerStyles[task.developerId]
            const plannedHours = plannedHoursForTask(task)
            const loggedHours = loggedHoursForTask(task)
            return (
              <TableRow key={task.id}>
                <TableCell className='whitespace-nowrap'>
                  <span className='inline-flex items-center gap-2 font-medium text-slate-800'>
                    <span
                      className={cn('size-2 rounded-full', tone.dot)}
                      aria-hidden='true'
                    />
                    {developer?.name ?? task.developerId}
                  </span>
                </TableCell>
                <TableCell className='whitespace-normal'>
                  <Badge variant='outline' className='text-[10px]'>
                    {task.function}
                  </Badge>
                </TableCell>
                <TableCell className='max-w-[310px] whitespace-normal font-medium text-slate-900'>
                  {task.title}
                </TableCell>
                <TableCell className='whitespace-nowrap'>
                  {formatPlanDate(task.startDate)}
                </TableCell>
                <TableCell className='whitespace-nowrap'>
                  {formatPlanDate(task.endDate)}
                </TableCell>
                <TableCell className='text-center font-medium text-slate-700'>
                  {countPlanWorkdays(task.startDate, task.endDate)}
                </TableCell>
                <TableCell className='whitespace-nowrap text-center'>
                  <span
                    className={cn(
                      'font-medium',
                      plannedHours > 0 && loggedHours === plannedHours
                        ? 'text-emerald-700'
                        : 'text-slate-700'
                    )}
                    title='Logged hours / planned hours'
                  >
                    {formatHours(loggedHours)}
                  </span>
                  <span className='text-muted-foreground'>
                    {' '}
                    / {formatHours(plannedHours)}
                  </span>
                </TableCell>
                <TableCell>
                  <PlanStatusBadge status={task.status} />
                </TableCell>
                <TableCell className='text-right'>
                  <div className='flex items-center justify-end gap-0.5'>
                    <Button
                      type='button'
                      variant='ghost'
                      size='sm'
                      className='h-7 px-2 text-[11px]'
                      aria-label={`Edit ${task.title}`}
                      onClick={() => onEditTask(task)}
                    >
                      <PencilLine className='size-3.5' />
                      Edit
                    </Button>
                    <Button
                      type='button'
                      variant='ghost'
                      size='sm'
                      className='h-7 px-2 text-[11px] text-destructive hover:bg-destructive/10 hover:text-destructive'
                      aria-label={`Delete ${task.title}`}
                      onClick={() => onDeleteTask(task)}
                    >
                      <Trash2 className='size-3.5' />
                      Delete
                    </Button>
                  </div>
                </TableCell>
              </TableRow>
            )
          })}
        </TableBody>
      </Table>
    </div>
  )
}
