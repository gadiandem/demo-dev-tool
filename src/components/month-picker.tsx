import * as React from 'react'
import { format, parseISO } from 'date-fns'
import { CalendarDays, ChevronLeft, ChevronRight } from 'lucide-react'
import { Button } from '@/components/ui/button'
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover'
import { cn } from '@/lib/utils'

type MonthPickerProps = {
  id?: string
  value: string
  onChange: (value: string) => void
  className?: string
}

export function MonthPicker({
  id,
  value,
  onChange,
  className,
}: MonthPickerProps) {
  const selectedDate = parseISO(`${value}-01`)
  const selectedYear = selectedDate.getFullYear()
  const [open, setOpen] = React.useState(false)
  const [viewYear, setViewYear] = React.useState(selectedYear)

  const handleOpenChange = (nextOpen: boolean) => {
    if (nextOpen) setViewYear(selectedYear)
    setOpen(nextOpen)
  }

  const months = Array.from(
    { length: 12 },
    (_, month) => new Date(viewYear, month, 1)
  )

  return (
    <Popover open={open} onOpenChange={handleOpenChange}>
      <PopoverTrigger asChild>
        <Button
          id={id}
          type='button'
          variant='outline'
          className={cn(
            'h-8 w-[158px] justify-start px-2.5 text-xs font-normal',
            className
          )}
        >
          <CalendarDays className='size-4 text-muted-foreground' />
          {format(selectedDate, 'MMMM yyyy')}
        </Button>
      </PopoverTrigger>
      <PopoverContent className='w-auto p-3' align='start'>
        <div className='flex items-center justify-between gap-2 pb-2'>
          <Button
            type='button'
            variant='ghost'
            size='icon'
            className='size-7'
            aria-label='Previous year'
            onClick={() => setViewYear((year) => year - 1)}
          >
            <ChevronLeft className='size-4' />
          </Button>
          <span className='text-sm font-semibold text-slate-900'>{viewYear}</span>
          <Button
            type='button'
            variant='ghost'
            size='icon'
            className='size-7'
            aria-label='Next year'
            onClick={() => setViewYear((year) => year + 1)}
          >
            <ChevronRight className='size-4' />
          </Button>
        </div>
        <div className='grid grid-cols-3 gap-1'>
          {months.map((month) => {
            const monthValue = format(month, 'yyyy-MM')
            const selected = monthValue === value
            return (
              <Button
                key={monthValue}
                type='button'
                variant={selected ? 'default' : 'ghost'}
                size='sm'
                className='h-8 text-xs'
                aria-label={format(month, 'MMMM yyyy')}
                aria-pressed={selected}
                onClick={() => {
                  onChange(monthValue)
                  setOpen(false)
                }}
              >
                {format(month, 'MMM')}
              </Button>
            )
          })}
        </div>
      </PopoverContent>
    </Popover>
  )
}
