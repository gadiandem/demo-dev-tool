import * as React from 'react'
import { format } from 'date-fns'
import { Calendar as CalendarIcon } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Calendar } from '@/components/ui/calendar'
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover'
import { cn } from '@/lib/utils'

type DatePickerProps = {
  selected: Date | undefined
  onSelect: (date: Date | undefined) => void
  placeholder?: string
  id?: string
  className?: string
  disabled?: (date: Date) => boolean
  defaultMonth?: Date
}

export function DatePicker({
  selected,
  onSelect,
  placeholder = 'Pick a date',
  id,
  className,
  disabled,
  defaultMonth,
}: DatePickerProps) {
  const [open, setOpen] = React.useState(false)
  const [month, setMonth] = React.useState(
    selected ?? defaultMonth ?? new Date()
  )

  const handleOpenChange = (nextOpen: boolean) => {
    if (nextOpen) setMonth(selected ?? defaultMonth ?? new Date())
    setOpen(nextOpen)
  }

  return (
    <Popover open={open} onOpenChange={handleOpenChange}>
      <PopoverTrigger asChild>
        <Button
          id={id}
          type='button'
          variant='outline'
          data-empty={!selected}
          className={cn(
            'w-60 justify-start text-start font-normal data-[empty=true]:text-muted-foreground',
            className
          )}
        >
          {selected ? (
            format(selected, 'MMM d, yyyy')
          ) : (
            <span>{placeholder}</span>
          )}
          <CalendarIcon className='ms-auto h-4 w-4 opacity-50' />
        </Button>
      </PopoverTrigger>
      <PopoverContent className='w-auto p-0'>
        <Calendar
          mode='single'
          captionLayout='dropdown'
          startMonth={new Date(1900, 0, 1)}
          endMonth={new Date(2100, 11, 31)}
          selected={selected}
          month={month}
          onMonthChange={setMonth}
          onSelect={(date) => {
            onSelect(date)
            setOpen(false)
          }}
          disabled={disabled}
        />
      </PopoverContent>
    </Popover>
  )
}
