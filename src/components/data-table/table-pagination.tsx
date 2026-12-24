import {
  ChevronLeftIcon,
  ChevronRightIcon,
  DoubleArrowLeftIcon,
  DoubleArrowRightIcon,
} from '@radix-ui/react-icons'
import { cn, getPageNumbers } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'

type TablePaginationProps = {
  page: number
  pageSize: number
  totalItems: number
  totalPages?: number
  onPageChange: (page: number) => void
  onPageSizeChange?: (pageSize: number) => void
  pageSizeOptions?: number[]
  itemLabel?: string
  className?: string
}

export function TablePagination({
  page,
  pageSize,
  totalItems,
  totalPages,
  onPageChange,
  onPageSizeChange,
  pageSizeOptions = [5, 10, 20, 50],
  itemLabel = 'rows',
  className,
}: TablePaginationProps) {
  const pageCount = totalPages ?? Math.max(1, Math.ceil(totalItems / pageSize))
  const currentPage = Math.min(Math.max(1, page), pageCount)
  const firstItem = totalItems === 0 ? 0 : (currentPage - 1) * pageSize + 1
  const lastItem = Math.min(totalItems, currentPage * pageSize)
  const pageNumbers = getPageNumbers(currentPage, pageCount)

  return (
    <div
      className={cn(
        'flex flex-col gap-3 border-t pt-4 sm:flex-row sm:items-center sm:justify-between',
        className
      )}
    >
      <div className='text-xs text-muted-foreground'>
        Showing{' '}
        <span className='font-medium text-foreground'>
          {firstItem}–{lastItem}
        </span>{' '}
        of <span className='font-medium text-foreground'>{totalItems}</span>{' '}
        {itemLabel}
      </div>

      <div className='flex flex-wrap items-center gap-3'>
        {onPageSizeChange && (
          <div className='flex items-center gap-2 text-xs text-muted-foreground'>
            <span className='hidden sm:inline'>Rows per page</span>
            <Select
              value={String(pageSize)}
              onValueChange={(value) => onPageSizeChange(Number(value))}
            >
              <SelectTrigger
                className='h-8 w-[68px]'
                aria-label='Rows per page'
              >
                <SelectValue />
              </SelectTrigger>
              <SelectContent side='top'>
                {pageSizeOptions.map((option) => (
                  <SelectItem key={option} value={String(option)}>
                    {option}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        )}

        <div className='flex items-center gap-1'>
          <Button
            type='button'
            variant='outline'
            size='icon'
            className='size-8'
            onClick={() => onPageChange(1)}
            disabled={currentPage <= 1}
            aria-label='Go to first page'
          >
            <DoubleArrowLeftIcon className='size-4' />
          </Button>
          <Button
            type='button'
            variant='outline'
            size='icon'
            className='size-8'
            onClick={() => onPageChange(currentPage - 1)}
            disabled={currentPage <= 1}
            aria-label='Go to previous page'
          >
            <ChevronLeftIcon className='size-4' />
          </Button>

          {pageNumbers.map((pageNumber, index) =>
            pageNumber === '...' ? (
              <span
                key={`${pageNumber}-${index}`}
                className='px-1 text-xs text-muted-foreground'
              >
                …
              </span>
            ) : (
              <Button
                key={`${pageNumber}-${index}`}
                type='button'
                variant={currentPage === pageNumber ? 'default' : 'outline'}
                size='sm'
                className='h-8 min-w-8 px-2'
                onClick={() => onPageChange(Number(pageNumber))}
                aria-label={`Go to page ${pageNumber}`}
                aria-current={currentPage === pageNumber ? 'page' : undefined}
              >
                {pageNumber}
              </Button>
            )
          )}

          <Button
            type='button'
            variant='outline'
            size='icon'
            className='size-8'
            onClick={() => onPageChange(currentPage + 1)}
            disabled={currentPage >= pageCount}
            aria-label='Go to next page'
          >
            <ChevronRightIcon className='size-4' />
          </Button>
          <Button
            type='button'
            variant='outline'
            size='icon'
            className='size-8'
            onClick={() => onPageChange(pageCount)}
            disabled={currentPage >= pageCount}
            aria-label='Go to last page'
          >
            <DoubleArrowRightIcon className='size-4' />
          </Button>
        </div>
      </div>
    </div>
  )
}
