import * as React from 'react'
import { getRouteApi, useNavigate } from '@tanstack/react-router'
import { addEdge, MarkerType, useEdgesState, useNodesState, type Connection, type Edge } from '@xyflow/react'
import {
  ArrowLeft,
  ChevronDown,
  ChevronUp,
  CircleDot,
  Play,
  Plus,
  RotateCcw,
  Save,
  StepForward,
  Trash2,
} from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Textarea } from '@/components/ui/textarea'
import { cn } from '@/lib/utils'
import {
  createBlankWorkflow,
  workflowOptions,
  workflowProducts,
  type StepKind,
  type StepStatus,
  type WorkflowEdgeDef,
  type WorkflowOption,
  type WorkflowRecord,
  type WorkflowStep,
} from '@/services/demo/workflows'
import { listLinkedCases } from './api/workflows.api'
import {
  kindIcon,
  kindOptions,
  toEdges,
  toNodes,
  WorkflowCanvas,
  type StepNodeData,
  type StepNodeType,
} from './components/workflow-canvas'
import { useWorkflows } from './hooks/use-workflows'

const route = getRouteApi('/_authenticated/workflows/$workflowId')

type LogEvent = { ts: string; nodeId: string; label: string; status: StepStatus; message: string }

const defaultForm = {
  orderId: 'ORD-20261224-001',
  merchant: 'DEMO-MER-001',
  currency: 'USD',
  price: '25.00',
  quantity: '1',
  custom: 'workflow-demo',
}

const legacyV1WorkflowIds = new Set(['ecom-v1-none', 'ecom-v1-h2h', 'ecom-v1-3ds'])

export function WorkflowDesignerPage() {
  const { workflowId } = route.useParams()
  const navigate = useNavigate()

  React.useEffect(() => {
    if (legacyV1WorkflowIds.has(workflowId)) {
      void navigate({ to: '/workflows/$workflowId', params: { workflowId: 'ecom-v1-checkout' }, replace: true })
    }
  }, [navigate, workflowId])

  if (legacyV1WorkflowIds.has(workflowId)) return null
  return <WorkflowDesigner key={workflowId} workflowId={workflowId} />
}

function WorkflowDesigner({ workflowId }: { workflowId: string }) {
  const navigate = useNavigate()
  const { workflows, save, isSaving } = useWorkflows()

  const record = React.useMemo<WorkflowRecord>(() => {
    if (workflowId === 'new') {
      return { ...createBlankWorkflow('Untitled workflow', 'ecom-v2', 'NONE'), id: 'new' }
    }
    return workflows.find((workflow) => workflow.id === workflowId) ?? { ...createBlankWorkflow('Untitled workflow', 'ecom-v2', 'NONE'), id: 'new' }
  }, [workflowId, workflows])

  const [nodes, setNodes, onNodesChange] = useNodesState<StepNodeType>(toNodes(record))
  const [edges, setEdges, onEdgesChange] = useEdgesState<Edge>(toEdges(record))
  const [order, setOrder] = React.useState<string[]>(record.order)
  const [forceFail, setForceFail] = React.useState(false)
  const [form, setForm] = React.useState(defaultForm)
  const [selectedId, setSelectedId] = React.useState<string | null>(null)
  const [log, setLog] = React.useState<LogEvent[]>([])
  const [phase, setPhase] = React.useState<'idle' | 'running' | 'done'>('idle')
  const [paletteOpen, setPaletteOpen] = React.useState(true)
  const [editorOpen, setEditorOpen] = React.useState(false)
  const runToken = React.useRef(0)
  const nodeSeq = React.useRef(record.steps.length + 1)

  const setStatus = React.useCallback(
    (nodeId: string, status: StepStatus) => {
      setNodes((nds) => nds.map((n) => (n.id === nodeId ? { ...n, data: { ...n.data, status } } : n)))
    },
    [setNodes],
  )

  const stepById = React.useCallback(
    (nodeId: string) => nodes.find((n) => n.id === nodeId)?.data as StepNodeData | undefined,
    [nodes],
  )

  const appendLog = React.useCallback(
    (nodeId: string, status: StepStatus, message: string) => {
      setLog((prev) => [...prev, { ts: new Date().toLocaleTimeString('en-GB'), nodeId, label: stepById(nodeId)?.label ?? nodeId, status, message }])
    },
    [stepById],
  )

  const reset = React.useCallback(() => {
    runToken.current += 1
    setPhase('idle')
    setLog([])
    setNodes((nds) => nds.map((n) => ({ ...n, data: { ...n.data, status: 'pending' } })))
  }, [setNodes])

  const skipAfter = React.useCallback(
    (fromIndex: number) => {
      for (let j = fromIndex; j < order.length; j++) setStatus(order[j], 'skipped')
    },
    [order, setStatus],
  )

  const runAll = React.useCallback(async () => {
    reset()
    const token = runToken.current
    setPhase('running')
    for (let i = 0; i < order.length; i++) {
      if (token !== runToken.current) return
      const nodeId = order[i]
      const step = stepById(nodeId)
      if (!step) continue
      setStatus(nodeId, 'running')
      appendLog(nodeId, 'running', step.runLog)
      await new Promise((r) => setTimeout(r, 560))
      if (token !== runToken.current) return
      if (forceFail && nodeId === record.branch.decision) {
        setStatus(nodeId, 'failed')
        appendLog(nodeId, 'failed', step.failLog ?? step.runLog)
        const failure = stepById(record.branch.failure)
        if (failure) {
          setStatus(failure.id, 'failed')
          appendLog(failure.id, 'failed', failure.runLog)
        }
        skipAfter(i + 1)
        break
      }
      setStatus(nodeId, 'passed')
      appendLog(nodeId, 'passed', step.runLog)
    }
    setPhase('done')
  }, [appendLog, forceFail, order, record.branch, reset, setStatus, skipAfter, stepById])

  const stepForward = React.useCallback(() => {
    const done = log.filter((l) => l.status === 'passed' || l.status === 'failed').length
    if (done >= order.length) return
    const nodeId = order[done]
    const step = stepById(nodeId)
    if (!step) return
    setPhase('running')
    setStatus(nodeId, 'running')
    appendLog(nodeId, 'running', step.runLog)
    if (forceFail && nodeId === record.branch.decision) {
      setStatus(nodeId, 'failed')
      appendLog(nodeId, 'failed', step.failLog ?? step.runLog)
      const failure = stepById(record.branch.failure)
      if (failure) {
        setStatus(failure.id, 'failed')
        appendLog(failure.id, 'failed', failure.runLog)
      }
      skipAfter(done + 1)
    } else {
      setStatus(nodeId, 'passed')
      appendLog(nodeId, 'passed', step.runLog)
    }
    if (done + 1 >= order.length) setPhase('done')
  }, [appendLog, forceFail, log, order, record.branch, setStatus, skipAfter, stepById])

  const addStep = React.useCallback(
    (kind: StepKind) => {
      const stepId = `step-${nodeSeq.current++}`
      const label = kindOptions.find((k) => k.value === kind)?.label ?? 'Step'
      const position = { x: (nodes.length % 5) * 210, y: Math.floor(nodes.length / 5) * 150 }
      const data: StepNodeData = { id: stepId, label, sublabel: kind, kind, description: '', runLog: `Executed ${label.toLowerCase()}.`, status: 'pending', x: position.x, y: position.y }
      setNodes((nds) => [...nds, { id: stepId, type: 'step', position, data }])
      setOrder((prev) => [...prev, stepId])
      setSelectedId(stepId)
      setEditorOpen(true)
      setPaletteOpen(false)
    },
    [nodes.length, setNodes],
  )

  const onConnect = React.useCallback(
    (connection: Connection) => {
      setEdges((eds) => addEdge({ ...connection, markerEnd: { type: MarkerType.ArrowClosed }, style: { stroke: '#94a3b8', strokeWidth: 1.4 }, data: { variant: 'main' } }, eds))
    },
    [setEdges],
  )

  const deleteSelected = React.useCallback(() => {
    if (!selectedId) return
    setNodes((nds) => nds.filter((n) => n.id !== selectedId))
    setEdges((eds) => eds.filter((e) => e.source !== selectedId && e.target !== selectedId))
    setOrder((prev) => prev.filter((n) => n !== selectedId))
    setSelectedId(null)
    setEditorOpen(false)
  }, [selectedId, setNodes, setEdges])

  const updateSelected = React.useCallback(
    (patch: Partial<StepNodeData>) => {
      if (!selectedId) return
      setNodes((nds) => nds.map((n) => (n.id === selectedId ? { ...n, data: { ...n.data, ...patch } } : n)))
    },
    [selectedId, setNodes],
  )

  const [name, setName] = React.useState(record.name)
  const [productId, setProductId] = React.useState(record.productId)
  const [option, setOption] = React.useState<WorkflowOption | undefined>(record.option)

  const changeProduct = (value: string) => {
    setProductId(value)
    setOption(value === 'ecom-v2' ? (option ?? 'NONE') : undefined)
  }

  const saveFlow = async () => {
    const finalId = record.id === 'new' ? `wf-${Date.now()}` : record.id
    const steps: WorkflowStep[] = nodes.map((n) => {
      const d = n.data as unknown as StepNodeData
      return { id: d.id, label: d.label, sublabel: d.sublabel, kind: d.kind, description: d.description, runLog: d.runLog, failLog: d.failLog, x: n.position.x, y: n.position.y }
    })
    const edgeDefs: WorkflowEdgeDef[] = edges.map((e) => ({
      id: e.id,
      source: e.source,
      target: e.target,
      label: typeof e.label === 'string' ? e.label : undefined,
      variant: ((e.data as { variant?: string } | undefined)?.variant as WorkflowEdgeDef['variant']) ?? 'main',
    }))
    await save({
      ...record,
      id: finalId,
      name,
      productId,
      option: productId === 'ecom-v2' ? (option ?? 'NONE') : undefined,
      steps,
      edges: edgeDefs,
      order,
      updatedAt: 'Just now',
    })
    navigate({ to: '/workflows' })
  }

  const selected = selectedId ? (nodes.find((n) => n.id === selectedId)?.data as StepNodeData | undefined) : undefined
  const linked = listLinkedCases(record.id)
  const amount = (Number(form.price) || 0) * (Number(form.quantity) || 0)
  const maxNodeY = Math.max(0, ...nodes.map((node) => node.position.y))
  const canvasHeight = `max(${Math.max(460, maxNodeY + 230)}px, clamp(460px, 56vh, 720px))`
  const decisionLabel = record.branch.decision ? stepById(record.branch.decision)?.label ?? 'decision' : ''
  const selectNode = (nodeId: string) => {
    setSelectedId(nodeId)
    setEditorOpen(true)
    setPaletteOpen(false)
  }
  const openPalette = () => {
    setPaletteOpen(true)
    setEditorOpen(false)
  }
  const openEditor = () => {
    setEditorOpen(true)
    setPaletteOpen(false)
  }
  const closeCanvasPanels = () => {
    setPaletteOpen(false)
    setEditorOpen(false)
  }

  const palettePanel = paletteOpen ? (
    <Card className="w-fit max-w-full gap-0 border-slate-200 bg-background/95 py-0 shadow-lg backdrop-blur">
      <CardContent className="flex flex-wrap items-center gap-1 p-1.5">
        <div className="mr-0.5 border-r pr-2">
          <div className="text-[11px] font-semibold">Palette</div>
          <div className="text-[9px] text-muted-foreground">Add steps</div>
        </div>
        {kindOptions.map((kind) => {
          const Icon = kindIcon[kind.value]
          return (
            <Button
              key={kind.value}
              type="button"
              variant="outline"
              size="sm"
              className="h-7 gap-1 px-1.5 text-[11px]"
              onClick={() => addStep(kind.value)}
            >
              <Icon className="size-3" />
              {kind.label}
              <Plus className="size-3 text-muted-foreground" />
            </Button>
          )
        })}
        <Button
          type="button"
          variant="ghost"
          size="icon"
          className="size-7 shrink-0"
          aria-label="Collapse palette"
          title="Collapse palette"
          onClick={() => setPaletteOpen(false)}
        >
          <ChevronUp className="size-3.5" />
        </Button>
      </CardContent>
    </Card>
  ) : (
    <Button
      type="button"
      variant="secondary"
      size="sm"
      className="h-7 bg-background/95 px-2 text-xs shadow-lg backdrop-blur"
      onClick={openPalette}
    >
      <Plus className="size-3" />
      Palette · Add steps
      <ChevronDown className="size-3" />
    </Button>
  )

  const editorPanel = (
    <Card
      className="scrollbar-thin w-[300px] max-w-[calc(100vw-2rem)] gap-0 overflow-y-auto overscroll-contain border-slate-200 bg-background/95 py-0 shadow-xl backdrop-blur"
      style={{ maxHeight: '420px' }}
    >
      <CardHeader className="px-3 py-2.5">
        <div className="flex items-start justify-between gap-2">
          <div>
            <CardTitle className="text-xs font-semibold">Step editor</CardTitle>
          </div>
          <Button
            type="button"
            variant="ghost"
            size="icon"
            className="size-6 shrink-0"
            aria-label="Collapse step editor"
            title="Collapse step editor"
            onClick={() => setEditorOpen(false)}
          >
            <ChevronUp className="size-3.5" />
          </Button>
        </div>
      </CardHeader>
      <CardContent className="px-3 pb-3 pt-0">
        {selected ? (
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <Badge variant="outline" className="text-[10px]">{selected.kind}</Badge>
              <Button variant="destructive" size="sm" className="h-7 px-2 text-[11px]" onClick={deleteSelected}>
                <Trash2 className="mr-1 h-3.5 w-3.5" />
                Delete
              </Button>
            </div>
            <div className="space-y-1">
              <Label className="text-[10px]">Label</Label>
              <Input value={selected.label} onChange={(e) => updateSelected({ label: e.target.value })} className="h-7 text-[11px]" />
            </div>
            <div className="space-y-1">
              <Label className="text-[10px]">Sublabel</Label>
              <Input value={selected.sublabel ?? ''} onChange={(e) => updateSelected({ sublabel: e.target.value })} className="h-7 text-[11px]" />
            </div>
            <div className="space-y-1">
              <Label className="text-[10px]">Kind</Label>
              <Select value={selected.kind} onValueChange={(v) => updateSelected({ kind: v as StepKind })}>
                <SelectTrigger className="h-7 text-[11px]">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {kindOptions.map((k) => (
                    <SelectItem key={k.value} value={k.value}>{k.label}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1">
              <Label className="text-[10px]">Description</Label>
              <Textarea value={selected.description} onChange={(e) => updateSelected({ description: e.target.value })} className="min-h-[54px] text-[11px]" />
            </div>
          </div>
        ) : (
          <p className="text-xs text-muted-foreground">Select a node on the canvas, or add one from the palette.</p>
        )}
      </CardContent>
    </Card>
  )

  const editorCollapsedButton = (
    <Button
      type="button"
      variant="secondary"
      size="sm"
      className="h-7 bg-background/95 px-2 text-xs shadow-lg backdrop-blur"
      onClick={openEditor}
      title={selected ? `Edit ${selected.label}` : 'Open step editor'}
    >
      <CircleDot className="size-3" />
      Step editor
      {selected ? (
        <>
          {' '}
          <span className="max-w-[120px] truncate font-normal text-muted-foreground">
            · {selected.label}
          </span>
        </>
      ) : null}
      <ChevronDown className="size-3" />
    </Button>
  )

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 xl:flex-row xl:items-center xl:justify-between">
        <div className="flex min-w-0 items-center gap-3">
          <Button variant="outline" size="icon" onClick={() => navigate({ to: '/workflows' })} aria-label="Back to workflows">
            <ArrowLeft className="h-4 w-4" />
          </Button>
          <div className="min-w-0">
            <div className="mb-1 text-xs font-semibold uppercase tracking-[0.16em] text-teal-700">Workflow designer</div>
            <Input value={name} onChange={(e) => setName(e.target.value)} className="h-10 max-w-sm text-lg font-bold" />
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Select value={productId} onValueChange={changeProduct}>
            <SelectTrigger className="w-[190px]">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {workflowProducts.map((p) => (
                <SelectItem key={p.id} value={p.id}>{p.label}</SelectItem>
              ))}
            </SelectContent>
          </Select>
          {productId === 'ecom-v2' ? (
            <Select value={option ?? 'NONE'} onValueChange={(v) => setOption(v as WorkflowOption)}>
              <SelectTrigger className="w-[130px]">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {workflowOptions.map((o) => (
                  <SelectItem key={o} value={o}>{o}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          ) : (
            <Badge variant="outline" className="h-9 px-3">Single hosted flow</Badge>
          )}
          <Button variant="outline" onClick={reset}>
            <RotateCcw className="h-4 w-4" />
            Reset
          </Button>
          <Button variant="outline" onClick={stepForward}>
            <StepForward className="h-4 w-4" />
            Step
          </Button>
          <Button onClick={runAll} disabled={phase === 'running'}>
            <Play className="h-4 w-4" />
            {phase === 'running' ? 'Running…' : 'Run'}
          </Button>
          <Button variant="secondary" onClick={saveFlow} disabled={isSaving}>
            <Save className="h-4 w-4" />
            Save
          </Button>
        </div>
      </div>

      {record.legacy && (
        <div className="grid gap-x-5 gap-y-2 rounded-lg border bg-card px-3 py-2 text-[11px] leading-relaxed text-muted-foreground md:grid-cols-2 xl:grid-cols-5">
          <div className="flex items-center gap-2 md:col-span-2 xl:col-span-5">
            <span className="text-[10px] font-semibold uppercase tracking-wide text-muted-foreground">Legacy flow</span>
            <Badge variant="outline">{record.legacy.flow}</Badge>
          </div>
          <div>
            <div className="font-semibold uppercase tracking-wide text-foreground">Entry</div>
            <code className="mt-0.5 block text-[10px] text-slate-700">{record.legacy.entry}</code>
          </div>
          <div>
            <div className="font-semibold uppercase tracking-wide text-foreground">Hosted screen</div>
            <div className="mt-0.5">{record.legacy.hostedScreen}</div>
          </div>
          <div>
            <div className="font-semibold uppercase tracking-wide text-foreground">Main service</div>
            <div className="mt-0.5 text-[10px]">{record.legacy.serviceChain}</div>
          </div>
          <div>
            <div className="font-semibold uppercase tracking-wide text-foreground">Partner actor</div>
            <div className="mt-0.5 text-[10px]">{record.legacy.partnerActor}</div>
          </div>
          <div>
            <div className="font-semibold uppercase tracking-wide text-foreground">3DS / H2H</div>
            <div className="mt-0.5 font-mono text-[10px] text-slate-700">{record.legacy.flags}</div>
          </div>
        </div>
      )}

      {record.branch.decision ? (
        <label className="flex items-center gap-2 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-xs font-medium text-amber-800">
          <input type="checkbox" checked={forceFail} onChange={(e) => setForceFail(e.target.checked)} className="h-4 w-4 rounded border-amber-300 text-amber-600" />
          Simulate branch failure at {decisionLabel}
        </label>
      ) : null}

      <div className="space-y-4">
        <Card className="overflow-hidden">
          <CardHeader className="pb-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <CardTitle className="text-base">{name}</CardTitle>
                <CardDescription>{nodes.length} nodes · {edges.length} connections · drag nodes, connect handles</CardDescription>
              </div>
              <Badge variant={phase === 'done' ? 'success' : phase === 'running' ? 'warning' : 'secondary'}>
                {phase === 'done' ? 'Completed' : phase === 'running' ? 'Executing' : 'Ready'}
              </Badge>
            </div>
          </CardHeader>
          <CardContent className="relative p-0">
            <WorkflowCanvas
              key={editorOpen ? 'with-editor' : 'full-width'}
              nodes={nodes}
              edges={edges}
              onNodesChange={onNodesChange}
              onEdgesChange={onEdgesChange}
              onConnect={onConnect}
              onNodeClick={selectNode}
              onPaneClick={closeCanvasPanels}
              reserveRight={editorOpen ? 304 : 0}
              height={canvasHeight}
            />
            <div className="pointer-events-none absolute inset-0 z-20 hidden xl:block">
              <div className="pointer-events-auto absolute left-2 top-2">{palettePanel}</div>
              <div className="pointer-events-auto absolute right-2 top-2">
                {editorOpen ? editorPanel : editorCollapsedButton}
              </div>
            </div>
            <div className="space-y-2 border-t p-2 xl:hidden">
              {palettePanel}
              {editorOpen ? editorPanel : editorCollapsedButton}
            </div>
          </CardContent>
        </Card>

        <div className="grid gap-4 lg:grid-cols-3">
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm">Linked test cases</CardTitle>
              <CardDescription>{linked.length} case(s) use this workflow</CardDescription>
            </CardHeader>
            <CardContent>
              {linked.length === 0 ? (
                <p className="text-xs text-muted-foreground">No test case is attached yet.</p>
              ) : (
                <div className="space-y-2">
                  {linked.map((tc) => (
                    <div key={tc.id} className="rounded-md border bg-slate-50 px-3 py-2">
                      <div className="text-xs font-medium text-slate-800">{tc.name}</div>
                      <div className="font-mono text-[10px] text-muted-foreground">{tc.id} · {tc.environment}</div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm">Scenario inputs</CardTitle>
              <CardDescription>Fake data used by the run log</CardDescription>
            </CardHeader>
            <CardContent className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <Field label="Order ID" value={form.orderId} onChange={(v) => setForm({ ...form, orderId: v })} />
              <Field label="Merchant" value={form.merchant} onChange={(v) => setForm({ ...form, merchant: v })} />
              <Field label="Currency" value={form.currency} onChange={(v) => setForm({ ...form, currency: v })} />
              <Field label="Price" value={form.price} onChange={(v) => setForm({ ...form, price: v })} />
              <Field label="Quantity" value={form.quantity} onChange={(v) => setForm({ ...form, quantity: v })} />
              <Field label="Custom" value={form.custom} onChange={(v) => setForm({ ...form, custom: v })} />
              <div className="col-span-2 rounded-md bg-slate-50 px-3 py-2 text-xs text-muted-foreground">
                Amount (derived) = <span className="font-semibold text-slate-800">{form.currency} {amount.toFixed(2)}</span>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="flex items-center gap-2 text-sm">
                <CircleDot className="h-4 w-4 text-teal-600" /> Run log
                <span className="ml-auto font-normal text-muted-foreground">{log.length} events</span>
              </CardTitle>
            </CardHeader>
            <CardContent className="scrollbar-thin max-h-[280px] space-y-1.5 overflow-y-auto">
              {log.length === 0 ? (
                <p className="text-xs text-muted-foreground">Press Run or Step to start the workflow.</p>
              ) : (
                log.map((event, index) => (
                  <div key={index} className="flex items-start gap-2 text-[11px]">
                    <span className="mt-0.5 font-mono text-slate-400">{event.ts}</span>
                    <span
                      className={cn(
                        'rounded px-1.5 py-0.5 font-semibold uppercase',
                        event.status === 'passed' && 'bg-emerald-50 text-emerald-700',
                        event.status === 'failed' && 'bg-rose-50 text-rose-700',
                        event.status === 'running' && 'bg-amber-50 text-amber-700',
                        event.status === 'skipped' && 'bg-slate-100 text-slate-500',
                      )}
                    >
                      {event.status}
                    </span>
                    <span className="min-w-0 flex-1 leading-relaxed text-slate-600">
                      <span className="font-medium text-slate-800">{event.label}</span>
                      {event.status !== 'running' ? ` — ${event.message}` : ''}
                    </span>
                  </div>
                ))
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}

function Field({ label, value, onChange }: { label: string; value: string; onChange: (v: string) => void }) {
  return (
    <div className="space-y-1.5">
      <Label className="text-[11px]">{label}</Label>
      <Input value={value} onChange={(e) => onChange(e.target.value)} className="h-9 text-xs" />
    </div>
  )
}
