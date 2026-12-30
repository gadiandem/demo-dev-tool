import * as React from 'react'
import {
  addMonths,
  eachDayOfInterval,
  endOfMonth,
  format,
  isWeekend,
  parseISO,
  startOfMonth,
} from 'date-fns'
import {
  CalendarRange,
  ChevronLeft,
  ChevronRight,
  PencilLine,
} from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { cn } from '@/lib/utils'
import { developerStyles } from '../data/developer-styles'
import type { PlanDeveloper, PlanTask } from '../schemas'
import {
  formatPlanDate,
  maxPlanDate,
  minPlanDate,
} from '../utils/plan-dates'

const DEVELOPER_COLUMN_WIDTH = 180
const MIN_DAY_COLUMN_WIDTH = 30
const LANE_HEIGHT = 36
const BAR_HEIGHT = 29

type PlacedTask = {
  task: PlanTask
  startIndex: number
  span: number
  lane: number
}

function placeTasks(
  tasks: PlanTask[],
  days: string[],
  developerId: PlanDeveloper['id']
) {
  const firstDay = days[0]
  const lastDay = days[days.length - 1]
  const laneEnds: number[] = []
  const placed: PlacedTask[] = []
  const eligible = tasks
    .filter((task) => task.developerId === developerId)
    .sort(
      (a, b) =>
        a.startDate.localeCompare(b.startDate) ||
        a.endDate.localeCompare(b.endDate) ||
        a.title.localeCompare(b.title)
    )

  for (const task of eligible) {
    const clippedStart = task.startDate < firstDay ? firstDay : task.startDate
    const clippedEnd = task.endDate > lastDay ? lastDay : task.endDate
    if (clippedStart > clippedEnd) continue
    const startIndex = days.indexOf(clippedStart)
    const endIndex = days.indexOf(clippedEnd)
    if (startIndex < 0 || endIndex < startIndex) continue

    let lane = laneEnds.findIndex((end) => startIndex > end)
    if (lane === -1) {
      lane = laneEnds.length
      laneEnds.push(endIndex)
    } else {
      laneEnds[lane] = endIndex
    }
    placed.push({
      task,
      startIndex,
      span: endIndex - startIndex + 1,
      lane,
    })
  }

  return {
    placed,
    laneCount: Math.max(1, laneEnds.length),
  }
}

function monthHasTasks(tasks: PlanTask[], monthKey: string) {
  return tasks.some(
    (task) =>
      task.startDate.slice(0, 7) <= monthKey &&
      task.endDate.slice(0, 7) >= monthKey
  )
}

function DeveloperRowLabel({
  developer,
  onRenameDeveloper,
}: {
  developer: PlanDeveloper
  onRenameDeveloper: (
    developerId: PlanDeveloper['id'],
    name: string
  ) => Promise<boolean>
}) {
  const [draftName, setDraftName] = React.useState(developer.name)
  const [savingName, setSavingName] = React.useState(false)
  const tone = developerStyles[developer.id]

  const commitName = async () => {
    if (savingName) return
    const normalized = draftName.trim().replace(/\s+/g, ' ')
    if (normalized === developer.name) {
      setDraftName(developer.name)
      return
    }
    setSavingName(true)
    try {
      const saved = await onRenameDeveloper(developer.id, normalized)
      setDraftName(saved ? normalized : developer.name)
    } finally {
      setSavingName(false)
    }
  }

  return (
    <th
      scope='row'
      className='sticky left-0 z-10 border-b bg-white px-3 py-2 text-left align-middle'
    >
      <span className='flex items-center gap-2'>
        <span
          className={cn(
            'flex size-7 shrink-0 items-center justify-center rounded-full text-[11px] font-bold',
            tone.avatar
          )}
          aria-hidden='true'
        >
          {developer.name.slice(0, 1).toUpperCase()}
        </span>
        <span className='relative min-w-0 flex-1'>
          <Input
            value={draftName}
            disabled={savingName}
            aria-label={`Edit developer name for ${developer.name}`}
            title='Edit developer name'
            onChange={(event) => setDraftName(event.target.value)}
            onBlur={() => void commitName()}
            onFocus={(event) => event.currentTarget.select()}
            onKeyDown={(event) => {
              if (event.key === 'Enter') {
                event.preventDefault()
                event.currentTarget.blur()
              }
              if (event.key === 'Escape') {
                setDraftName(developer.name)
              }
            }}
            className='h-7 w-full border-transparent bg-transparent px-1 pe-6 text-xs font-semibold text-slate-900 shadow-none hover:border-input hover:bg-background/70 focus-visible:border-input focus-visible:bg-background'
          />
          <PencilLine
            className='pointer-events-none absolute right-1.5 top-1/2 size-3 -translate-y-1/2 text-muted-foreground'
            aria-hidden='true'
          />
        </span>
      </span>
    </th>
  )
}

export function TaskTimeline({
  developers,
  tasks,
  onEditTask,
  onRenameDeveloper,
}: {
  developers: PlanDeveloper[]
  tasks: PlanTask[]
  onEditTask: (task: PlanTask) => void
  onRenameDeveloper: (
    developerId: PlanDeveloper['id'],
    name: string
  ) => Promise<boolean>
}) {
  const planStart = minPlanDate(tasks.map((task) => task.startDate))
  const planEnd = maxPlanDate(tasks.map((task) => task.endDate))
  const [monthKey, setMonthKey] = React.useState(() => {
    const todayMonth = format(new Date(), 'yyyy-MM')
    if (tasks.length > 0 && monthHasTasks(tasks, todayMonth)) return todayMonth
    return planStart?.slice(0, 7) ?? todayMonth
  })

  if (!planStart || !planEnd || tasks.length === 0) {
    return (
      <section aria-labelledby='task-timeline-title' className='space-y-4'>
        <div>
          <h1
            id='task-timeline-title'
            className='text-2xl font-bold tracking-tight text-slate-950'
          >
            Task timeline
          </h1>
          <p className='mt-1 text-sm text-muted-foreground'>
            Add a task in the task list below to start the calendar.
          </p>
        </div>
        <Card className='gap-0 py-0'>
          <div className='p-6 text-sm text-muted-foreground'>
            No tasks are scheduled yet.
          </div>
        </Card>
      </section>
    )
  }

  const monthDate = parseISO(`${monthKey}-01`)
  const monthStart = startOfMonth(monthDate)
  const monthEnd = endOfMonth(monthDate)
  const monthLabel = format(monthDate, 'MMMM yyyy')
  const days = eachDayOfInterval({ start: monthStart, end: monthEnd }).map(
    (date) => format(date, 'yyyy-MM-dd')
  )
  const workingDaysInMonth = days.filter(
    (day) => !isWeekend(parseISO(day))
  ).length
  const previousMonth = format(addMonths(monthDate, -1), 'yyyy-MM')
  const nextMonth = format(addMonths(monthDate, 1), 'yyyy-MM')
  const planMonth = planStart.slice(0, 7)
  const hasTasksThisMonth = monthHasTasks(tasks, monthKey)
  const tableWidth = Math.max(
    0,
    DEVELOPER_COLUMN_WIDTH + days.length * MIN_DAY_COLUMN_WIDTH
  )

  return (
    <section aria-labelledby='task-timeline-title' className='space-y-4'>
      <div>
        <h1
          id='task-timeline-title'
          className='text-2xl font-bold tracking-tight text-slate-950'
        >
          Task timeline
        </h1>
        <p className='mt-1 max-w-4xl text-sm leading-relaxed text-muted-foreground'>
          Choose a month to see each day in the columns and each developer in
          the rows. Task bars span their dates; weekends stay visible but are
          disabled. Click any bar to edit the task, or manage the task list
          below.
        </p>
      </div>

      <Card className='gap-0 overflow-hidden py-0'>
        <div className='flex flex-col gap-3 border-b px-3 py-3 xl:flex-row xl:items-end xl:justify-between'>
          <div className='flex flex-wrap items-center gap-2 text-xs'>
            <span className='inline-flex items-center gap-1.5 text-sm font-semibold text-slate-900'>
              <CalendarRange
                className='size-4 text-teal-700'
                aria-hidden='true'
              />
              {monthLabel}
            </span>
            <Badge variant='secondary'>{days.length} days shown</Badge>
            <Badge variant='outline'>
              {workingDaysInMonth} working days
            </Badge>
            <span className='text-[11px] text-muted-foreground'>
              Plan range: {formatPlanDate(planStart)} – {formatPlanDate(planEnd)}
            </span>
          </div>

          <div className='flex flex-wrap items-end gap-2'>
            <Button
              type='button'
              variant='outline'
              size='icon'
              aria-label='Previous month'
              onClick={() => setMonthKey(previousMonth)}
            >
              <ChevronLeft className='size-4' />
            </Button>
            <div className='space-y-1'>
              <Label htmlFor='timeline-month' className='text-[10px]'>
                Timeline month
              </Label>
              <Input
                id='timeline-month'
                type='month'
                value={monthKey}
                onChange={(event) =>
                  event.target.value && setMonthKey(event.target.value)
                }
                className='h-8 w-[150px] text-xs'
              />
            </div>
            <Button
              type='button'
              variant='outline'
              size='icon'
              aria-label='Next month'
              onClick={() => setMonthKey(nextMonth)}
            >
              <ChevronRight className='size-4' />
            </Button>
            <Button
              type='button'
              variant='ghost'
              size='sm'
              className='h-8 text-xs'
              onClick={() => setMonthKey(planMonth)}
            >
              Plan month
            </Button>
          </div>
        </div>

        <div className='overflow-x-auto'>
          <table
            aria-label='Task timeline by developer and calendar day'
            className='w-full table-fixed border-separate border-spacing-0 text-left'
            style={{ minWidth: tableWidth }}
          >
            <caption className='sr-only'>
              Fullstack tasks plotted from their start date to end date across
              the selected month. Columns are calendar days and rows are
              developers; weekend columns are disabled.
            </caption>
            <colgroup>
              <col style={{ width: DEVELOPER_COLUMN_WIDTH }} />
              {days.map((day) => (
                <col key={day} />
              ))}
            </colgroup>
            <thead>
              <tr>
                <th
                  scope='col'
                  className='sticky left-0 z-20 border-b bg-white px-3 py-2 text-[10px] font-semibold uppercase tracking-wide text-muted-foreground'
                >
                  Developer
                </th>
                {days.map((day, index) => {
                  const date = parseISO(day)
                  const weekend = isWeekend(date)
                  const isMonthStart = index === 0
                  return (
                    <th
                      key={day}
                      scope='col'
                      aria-disabled={weekend ? 'true' : undefined}
                      title={weekend ? 'Weekend · disabled' : day}
                      className={cn(
                        'border-b border-l px-0.5 py-1.5 text-center align-bottom font-normal',
                        weekend
                          ? 'border-slate-200 bg-slate-100 text-slate-400'
                          : 'border-slate-200 bg-white',
                        isMonthStart && 'border-l-0'
                      )}
                    >
                      <div
                        className={cn(
                          'text-[8px] font-medium uppercase tracking-wide',
                          weekend ? 'text-slate-400' : 'text-muted-foreground'
                        )}
                      >
                        {format(date, 'EEE')}
                      </div>
                      <div
                        className={cn(
                          'text-[10px] font-semibold',
                          weekend ? 'text-slate-400' : 'text-slate-700'
                        )}
                      >
                        {format(date, 'dd')}
                      </div>
                    </th>
                  )
                })}
              </tr>
            </thead>
            <tbody>
              {developers.map((developer) => {
                const tone = developerStyles[developer.id]
                const { placed, laneCount } = placeTasks(
                  tasks,
                  days,
                  developer.id
                )
                const rowHeight = Math.max(46, laneCount * LANE_HEIGHT + 10)
                return (
                  <tr key={developer.id}>
                    <DeveloperRowLabel
                      key={`${developer.id}-${developer.name}`}
                      developer={developer}
                      onRenameDeveloper={onRenameDeveloper}
                    />
                    <td colSpan={days.length} className='border-b p-0 align-top'>
                      <div className='relative' style={{ height: rowHeight }}>
                        {days.map((day, index) => {
                          const weekend = isWeekend(parseISO(day))
                          return (
                            <div
                              key={day}
                              aria-hidden='true'
                              className={cn(
                                'absolute inset-y-0 border-l border-slate-100',
                                weekend && 'bg-slate-100/80',
                                index === 0 && 'border-l-0'
                              )}
                              style={{
                                left: `${(index / days.length) * 100}%`,
                                width: `${100 / days.length}%`,
                              }}
                            />
                          )
                        })}
                        {placed.map(({ task, startIndex, span, lane }) => (
                          <button
                            key={task.id}
                            type='button'
                            aria-label={`Timeline task: ${task.title}`}
                            title={`${task.title}\n${formatPlanDate(task.startDate)} – ${formatPlanDate(task.endDate)}`}
                            onClick={() => onEditTask(task)}
                            className={cn(
                              'absolute z-[1] flex items-center overflow-hidden rounded-md border px-1.5 text-left text-[10px] font-medium leading-tight shadow-xs transition-shadow hover:shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-1',
                              tone.badge
                            )}
                            style={{
                              left: `calc(${(startIndex / days.length) * 100}% + 2px)`,
                              top: lane * LANE_HEIGHT + 5,
                              width: `calc(${(span / days.length) * 100}% - 4px)`,
                              height: BAR_HEIGHT,
                            }}
                          >
                            <span className='truncate'>{task.title}</span>
                          </button>
                        ))}
                      </div>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>

        <div className='border-t bg-slate-50/60 px-3 py-2 text-[11px] leading-relaxed text-muted-foreground'>
          {hasTasksThisMonth
            ? 'Weekend columns remain visible but disabled; task bars span calendar dates while workdays exclude weekends. Overlapping tasks stack in extra lanes.'
            : `No tasks intersect ${monthLabel}. Use the month controls or Plan month to jump back to the scheduled work.`}
        </div>
      </Card>
    </section>
  )
}
