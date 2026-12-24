import { ResultBadge } from '@/features/results/components/result-badge'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { resultClassificationGuide } from '@/services/demo/result-classification'

/** Reference table shared by About and Wiki, moved out of the Test results screen. */
export function ResultClassificationReference() {
  return (
    <div className='rounded-xl border'>
      <Table className='w-full text-sm'>
        <TableHeader>
          <TableRow>
            <TableHead className='w-[140px]'>Result</TableHead>
            <TableHead>Meaning</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {resultClassificationGuide.map((item) => (
            <TableRow key={item.result}>
              <TableCell className='whitespace-normal align-top'>
                <ResultBadge result={item.result} />
              </TableCell>
              <TableCell className='whitespace-normal text-muted-foreground'>
                {item.description}
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  )
}
