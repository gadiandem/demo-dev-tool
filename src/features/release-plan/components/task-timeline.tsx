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
import { Checkbox } from '@/components/ui/checkbox'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { MonthPicker } from '@/components/month-picker'
import { cn } from '@/lib/utils'
import { developerStyles } from '../data/developer-styles'
import type { PlanDeveloper, PlanTask } from '../schemas'
import {
  formatPlanDate,
  maxPlanDate,
  minPlanDate,
} from '../utils/plan-dates'
import { TimeLogInput } from './time-log-input'

const DEVELOPER_COLUMN_WIDTH = 180
const DAY_COLUMN_WIDTH = 78
const HOURS_DAY_COLUMN_WIDTH = 52
const TITLE_CHAR_WIDTH = 5.4
const TITLE_LINE_HEIGHT = 11
const TITLE_MAX_LINES = 5
const BAR_MIN_HEIGHT = 29

type PlacedTask = {
  task: PlanTask
  startIndex: number
  span: number
  lane: number
  top: number
  height: number
}

function estimateTaskTitleLines(title: string, width: number) {
  const charsPerLine = Math.max(4, Math.floor(width / TITLE_CHAR_WIDTH))
  let lines = 1
  let current = 0
  for (const word of title.split(/\s+/)) {
    if (current === 0) {
      current = word.length
      while (current > charsPerLine) {
        lines += 1
        current -= charsPerLine
      }
    } else if (current + 1 + word.length <= charsPerLine) {
      current += 1 + word.length
    } else {
      lines += 1
      current = word.length
      while (current > charsPerLine) {
        lines += 1
        current -= charsPerLine
      }
    }
  }
  return lines
}

function placeTasks(
  tasks: PlanTask[],
  days: string[],
  developerId: PlanDeveloper['id'],
  dayColumnWidth: number
) {
  const firstDay = days[0]
  const lastDay = days[days.length - 1]
  const laneEnds: number[] = []
  const laneHeights: number[] = []
  const placed: Omit<PlacedTask, 'top'>[] = []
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
    const span = endIndex - startIndex + 1
    const textWidth = Math.max(16, span * dayColumnWidth - 12)
    const lines = Math.min(
      TITLE_MAX_LINES,
      estimateTaskTitleLines(task.title, textWidth)
    )
    const height = Math.max(
      BAR_MIN_HEIGHT,
      lines * TITLE_LINE_HEIGHT + 13
    )
    laneHeights[lane] = Math.max(laneHeights[lane] ?? 0, height)
    placed.push({
      task,
      startIndex,
      span,
      lane,
      height,
    })
  }

  let top = 5
  let rowHeight = 46
  const laneTops = laneHeights.map((height) => {
    const laneTop = top
    top += height + 4
    rowHeight = Math.max(rowHeight, laneTop + height + 5)
    return laneTop
  })

  return {
    placed: placed.map((item) => ({
      ...item,
      top: laneTops[item.lane],
    })),
    laneCount: Math.max(1, laneEnds.length),
    rowHeight,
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
  onLogTime,
}: {
  developers: PlanDeveloper[]
  tasks: PlanTask[]
  onEditTask: (task: PlanTask) => void
  onRenameDeveloper: (
    developerId: PlanDeveloper['id'],
    name: string
  ) => Promise<boolean>
  onLogTime: (
    task: PlanTask,
    day: string,
    hours: number
  ) => Promise<void>
}) {
  const planStart = minPlanDate(tasks.map((task) => task.startDate))
  const planEnd = maxPlanDate(tasks.map((task) => task.endDate))
  const [monthKey, setMonthKey] = React.useState(() => {
    const todayMonth = format(new Date(), 'yyyy-MM')
    if (tasks.length > 0 && monthHasTasks(tasks, todayMonth)) return todayMonth
    return planStart?.slice(0, 7) ?? todayMonth
  })
  const [showDailyHours, setShowDailyHours] = React.useState(false)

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
  const dayColumnWidth = showDailyHours
    ? HOURS_DAY_COLUMN_WIDTH
    : DAY_COLUMN_WIDTH
  const tableWidth =
    DEVELOPER_COLUMN_WIDTH + days.length * dayColumnWidth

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
              <MonthPicker
                id='timeline-month'
                value={monthKey}
                onChange={setMonthKey}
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

        <div className='flex flex-wrap items-center gap-x-5 gap-y-2 border-b px-3 py-2 text-xs'>
          <label
            htmlFor='timeline-show-hours'
            className='flex cursor-pointer items-center gap-2 font-medium text-slate-700'
          >
            <Checkbox
              id='timeline-show-hours'
              checked={showDailyHours}
              onCheckedChange={(checked) =>
                setShowDailyHours(checked === true)
              }
            />
            Show daily hours
          </label>
          <span className='text-[11px] text-muted-foreground'>
            {showDailyHours
              ? 'Task bars are hidden while hours are shown. Enter hours in each developer/day cell; 8h = 1 full workday.'
              : 'Task titles wrap inside their bars. Only labels that exceed five lines are shortened with an ellipsis.'}
          </span>
        </div>

        <div data-slot='timeline-scroll' className='overflow-x-auto'>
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
                const {
                  placed,
                  laneCount,
                  rowHeight: barRowHeight,
                } = placeTasks(
                  tasks,
                  days,
                  developer.id,
                  dayColumnWidth
                )
                const rowHeight = showDailyHours
                  ? Math.max(46, laneCount * 32 + 10)
                  : barRowHeight
                return (
                  <tr key={developer.id}>
                    <DeveloperRowLabel
                      key={`${developer.id}-${developer.name}`}
                      developer={developer}
                      onRenameDeveloper={onRenameDeveloper}
                    />
                    {showDailyHours ? (
                      days.map((day) => {
                        const weekend = isWeekend(parseISO(day))
                        const dayTasks = weekend
                          ? []
                          : tasks
                              .filter(
                                (task) =>
                                  task.developerId === developer.id &&
                                  task.startDate <= day &&
                                  task.endDate >= day
                              )
                              .sort(
                                (a, b) =>
                                  a.startDate.localeCompare(b.startDate) ||
                                  a.endDate.localeCompare(b.endDate) ||
                                  a.title.localeCompare(b.title)
                              )
                        return (
                          <td
                            key={day}
                            className={cn(
                              'border-b border-l border-slate-100 p-1 align-top',
                              weekend && 'bg-slate-100/80',
                              !weekend &&
                                dayTasks.length === 0 &&
                                'bg-slate-50/40'
                            )}
                          >
                            {dayTasks.length > 0 ? (
                              <div className='flex flex-col gap-1'>
                                {dayTasks.map((task) => (
                                  <TimeLogInput
                                    key={`${task.id}-${day}-${task.timeLogs[day] ?? 0}`}
                                    task={task}
                                    day={day}
                                    value={task.timeLogs[day] ?? 0}
                                    onLogTime={onLogTime}
                                  />
                                ))}
                              </div>
                            ) : null}
                          </td>
                        )
                      })
                    ) : (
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
                        {placed.map(
                          ({ task, startIndex, span, top, height }) => (
                          <button
                            key={task.id}
                            type='button'
                            aria-label={`Timeline task: ${task.title}`}
                            title={`${task.title}\n${formatPlanDate(task.startDate)} – ${formatPlanDate(task.endDate)}`}
                            onClick={() => onEditTask(task)}
                            className={cn(
                              'absolute z-[1] flex flex-col justify-center overflow-hidden rounded-md border px-1 py-1 text-left text-[10px] font-medium leading-[11px] shadow-xs transition-shadow hover:shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-1',
                              tone.badge
                            )}
                            style={{
                              left: `calc(${(startIndex / days.length) * 100}% + 2px)`,
                              top,
                              width: `calc(${(span / days.length) * 100}% - 4px)`,
                              height,
                            }}
                          >
                            <span className='line-clamp-5 w-full whitespace-normal break-words'>
                              {task.title}
                            </span>
                          </button>
                          )
                        )}
                      </div>
                    </td>
                    )}
                  </tr>
                )
              })}
            </tbody>
          </table>

        </div>

        <div className='border-t bg-slate-50/60 px-3 py-2 text-[11px] leading-relaxed text-muted-foreground'>
          {hasTasksThisMonth
            ? showDailyHours
              ? 'Task bars are hidden. Enter hours directly in each developer/day cell; weekends and non-working days are disabled and 8h equals 1 full workday.'
              : 'Weekend columns remain visible but disabled; task titles wrap inside their date bars and are shortened only after five lines. Toggle daily hours to replace task bars with editable hour cells.'
            : `No tasks intersect ${monthLabel}. Use the month controls or Plan month to jump back to the scheduled work.`}
        </div>
      </Card>
    </section>
  )
}
