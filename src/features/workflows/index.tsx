import { Link } from '@tanstack/react-router'
import { GitBranch, Plus } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { workflowProducts } from '@/services/demo/workflows'
import { listLinkedCases } from './api/workflows.api'
import { useWorkflows } from './hooks/use-workflows'

const productLabel = (id: string) => workflowProducts.find((p) => p.id === id)?.label ?? id

export function WorkflowsPage() {
  const { workflows } = useWorkflows()

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div>
          <div className="mb-2 text-xs font-semibold uppercase tracking-[0.16em] text-teal-700">Workflow designer</div>
          <h1 className="text-3xl font-bold tracking-tight text-slate-950">Workflows</h1>
          <p className="mt-2 max-w-3xl text-sm leading-relaxed text-muted-foreground">
            Build reusable step graphs and attach them to test cases. Each workflow captures the step-by-step state of a run and can be replayed.
          </p>
        </div>
        <Button asChild>
          <Link to="/workflows/$workflowId" params={{ workflowId: 'new' }}>
            <Plus className="h-4 w-4" />
            New workflow
          </Link>
        </Button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Workflow library</CardTitle>
          <CardDescription>
            {workflows.length} workflows · linked case count is derived from the demo test cases.
          </CardDescription>
        </CardHeader>
        <CardContent className="px-0 pb-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="pl-6">Workflow</TableHead>
                <TableHead>Product</TableHead>
                <TableHead>Option</TableHead>
                <TableHead>Steps</TableHead>
                <TableHead>Linked cases</TableHead>
                <TableHead>Updated</TableHead>
                <TableHead className="pr-6 text-right">Action</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {workflows.map((workflow) => {
                const linked = listLinkedCases(workflow.id).length
                return (
                  <TableRow key={workflow.id}>
                    <TableCell className="pl-6">
                      <div className="font-medium text-slate-900">{workflow.name}</div>
                      <div className="font-mono text-[10px] text-muted-foreground">{workflow.id}</div>
                    </TableCell>
                    <TableCell>
                      <Badge variant="outline">{productLabel(workflow.productId)}</Badge>
                    </TableCell>
                    <TableCell className="text-xs text-slate-600">{workflow.option ?? 'Hosted web'}</TableCell>
                    <TableCell className="text-sm text-slate-700">{workflow.steps.length}</TableCell>
                    <TableCell>
                      <Badge variant={linked > 0 ? 'secondary' : 'muted'}>{linked}</Badge>
                    </TableCell>
                    <TableCell className="text-xs text-muted-foreground">{workflow.updatedAt}</TableCell>
                    <TableCell className="pr-6 text-right">
                      <Button variant="outline" size="sm" asChild>
                        <Link to="/workflows/$workflowId" params={{ workflowId: workflow.id }}>
                          <GitBranch className="mr-1 h-3.5 w-3.5" />
                          Open
                        </Link>
                      </Button>
                    </TableCell>
                  </TableRow>
                )
              })}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  )
}
