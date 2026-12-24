import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import {
  legacyFlowImplementationNotes,
  legacyFlowReferences,
} from '@/services/demo/legacy-flow-reference'
import { getWorkflow } from '@/services/demo/workflows'

/**
 * Shared About/Wiki documentation block. The same reference rows also travel
 * with each built-in workflow record so the designer and docs stay aligned.
 */
export function LegacyFlowReferenceContent() {
  return (
    <div className='space-y-4'>
      <div className='rounded-xl border'>
        <Table className='min-w-[820px] table-fixed text-[11px]'>
          <TableHeader>
            <TableRow>
              <TableHead className='w-[104px]'>Flow</TableHead>
              <TableHead className='w-[112px]'>Entry</TableHead>
              <TableHead className='w-[132px]'>Hosted screen</TableHead>
              <TableHead className='w-[190px]'>Main service</TableHead>
              <TableHead className='w-[170px]'>Partner actor</TableHead>
              <TableHead className='w-[124px]'>3DS / H2H</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {legacyFlowReferences.map((row) => (
              <TableRow key={row.workflowId} className='align-top'>
                <TableCell className='whitespace-normal font-medium'>
                  {row.flow}
                  <div className='mt-1 font-mono text-[10px] font-normal text-muted-foreground'>
                    {row.workflowId}
                  </div>
                </TableCell>
                <TableCell className='font-mono text-[10px] break-all whitespace-normal'>
                  {row.entry}
                </TableCell>
                <TableCell className='break-words whitespace-normal'>{row.hostedScreen}</TableCell>
                <TableCell className='break-words text-[10px] leading-relaxed whitespace-normal'>
                  {row.serviceChain}
                </TableCell>
                <TableCell className='break-words text-[10px] leading-relaxed whitespace-normal'>
                  {row.partnerActor}
                </TableCell>
                <TableCell className='whitespace-normal'>
                  <Badge
                    variant={row.workflowId === 'ecom-v1-checkout' ? 'outline' : 'secondary'}
                    className='h-auto max-w-full py-1 text-center leading-tight whitespace-normal'
                  >
                    {row.flags}
                  </Badge>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      <div className='grid gap-3 md:grid-cols-2'>
        {legacyFlowReferences.map((row) => {
          const workflow = getWorkflow(row.workflowId)
          const stepLabels =
            workflow?.order
              .map((id) => workflow.steps.find((step) => step.id === id)?.label)
              .filter(Boolean)
              .join(' → ') ?? 'Graph not found'
          return (
            <Card key={row.workflowId}>
              <CardHeader className='pb-2'>
                <CardTitle className='text-sm'>{row.flow} · demo workflow blocks</CardTitle>
              </CardHeader>
              <CardContent className='space-y-2'>
                <p className='text-xs leading-relaxed text-muted-foreground'>
                  {stepLabels}
                </p>
                <p className='text-[11px] leading-relaxed text-muted-foreground'>
                  <span className='font-medium text-foreground'>Actor path:</span>{' '}
                  {row.partnerActor} · <span className='font-mono'>{row.flags}</span>
                </p>
                <details className='text-[11px] text-muted-foreground'>
                  <summary className='cursor-pointer font-medium text-foreground'>
                    Source evidence (floecommerce / fcms / common)
                  </summary>
                  <ul className='mt-2 space-y-1.5'>
                    {row.sourceRefs.map((ref) => (
                      <li key={ref} className='break-all font-mono text-[10px] leading-relaxed'>
                        {ref}
                      </li>
                    ))}
                  </ul>
                </details>
              </CardContent>
            </Card>
          )
        })}
      </div>

      <Alert variant='warning'>
        <AlertTitle>Source notes for AI generation and porting</AlertTitle>
        <AlertDescription>
          <ul className='mt-1 space-y-1.5'>
            {legacyFlowImplementationNotes.map((note) => (
              <li key={note}>{note}</li>
            ))}
          </ul>
        </AlertDescription>
      </Alert>
    </div>
  )
}
