import {
  Background,
  BackgroundVariant,
  Controls,
  Handle,
  MarkerType,
  Position,
  ReactFlow,
  type Connection,
  type Edge,
  type Node,
  type NodeProps,
  type NodeTypes,
  type OnEdgesChange,
  type OnNodesChange,
} from '@xyflow/react'
import '@xyflow/react/dist/style.css'
import {
  CheckCheck,
  Circle,
  Flag,
  GitBranch,
  Play,
  Server,
  SquareStack,
  type LucideIcon,
} from 'lucide-react'
import { cn } from '@/lib/utils'
import type { StepKind, StepStatus, WorkflowRecord, WorkflowStep } from '@/services/demo/workflows'

export type StepNodeData = WorkflowStep & { status: StepStatus } & Record<string, unknown>
export type StepNodeType = Node<StepNodeData, 'step'>

export const kindIcon: Record<StepKind, LucideIcon> = {
  start: Play,
  action: SquareStack,
  decision: GitBranch,
  adapter: Server,
  evaluate: CheckCheck,
  terminal: Flag,
}

export const kindOptions: Array<{ value: StepKind; label: string }> = [
  { value: 'start', label: 'Start' },
  { value: 'action', label: 'Action' },
  { value: 'decision', label: 'Decision' },
  { value: 'adapter', label: 'Adapter' },
  { value: 'evaluate', label: 'Evaluate' },
  { value: 'terminal', label: 'Terminal' },
]

const statusStyle: Record<StepStatus, string> = {
  pending: 'border-slate-300 bg-white text-slate-700',
  running: 'border-amber-400 bg-amber-50 text-amber-800 ring-2 ring-amber-200',
  passed: 'border-emerald-400 bg-emerald-50 text-emerald-800',
  failed: 'border-rose-400 bg-rose-50 text-rose-800',
  skipped: 'border-slate-200 bg-slate-50 text-slate-400 opacity-60',
}

const statusDot: Record<StepStatus, string> = {
  pending: 'bg-slate-300',
  running: 'bg-amber-400 animate-pulse',
  passed: 'bg-emerald-500',
  failed: 'bg-rose-500',
  skipped: 'bg-slate-300',
}

function StepNode({ data }: NodeProps) {
  const d = data as unknown as StepNodeData
  const Icon = kindIcon[d.kind] ?? Circle
  return (
    <div className={cn('w-[190px] rounded-xl border px-3 py-2.5 shadow-sm', statusStyle[d.status])}>
      <Handle type="target" position={Position.Left} className="!h-2.5 !w-2.5 !bg-slate-400" />
      <div className="flex items-center gap-2">
        <span className={cn('flex h-6 w-6 shrink-0 items-center justify-center rounded-md', d.status === 'running' ? 'bg-amber-100 text-amber-700' : 'bg-slate-100 text-slate-600')}>
          <Icon className="h-3.5 w-3.5" />
        </span>
        <div className="min-w-0 flex-1">
          <div className="truncate text-[12px] font-semibold leading-tight">{d.label}</div>
          {d.sublabel ? <div className="truncate text-[10px] text-muted-foreground">{d.sublabel}</div> : null}
        </div>
        <span className={cn('h-2 w-2 shrink-0 rounded-full', statusDot[d.status])} />
      </div>
      <Handle type="source" position={Position.Right} className="!h-2.5 !w-2.5 !bg-slate-400" />
    </div>
  )
}

const nodeTypes: NodeTypes = { step: StepNode }

export function toNodes(record: WorkflowRecord): StepNodeType[] {
  return record.steps.map((step) => ({
    id: step.id,
    type: 'step',
    position: { x: step.x, y: step.y },
    data: { ...step, status: 'pending' },
  }))
}

export function toEdges(record: WorkflowRecord): Edge[] {
  return record.edges.map((e) => {
    const isSuccess = e.variant === 'success'
    const isFailure = e.variant === 'failure'
    return {
      id: e.id,
      source: e.source,
      target: e.target,
      label: e.label,
      type: 'smoothstep',
      markerEnd: { type: MarkerType.ArrowClosed, width: 16, height: 16 },
      style: {
        stroke: isSuccess ? '#10b981' : isFailure ? '#f43f5e' : '#94a3b8',
        strokeWidth: isSuccess || isFailure ? 1.6 : 1.4,
        strokeDasharray: isFailure ? '5 5' : undefined,
      },
      labelStyle: { fill: isFailure ? '#be123c' : '#334155', fontSize: 10, fontWeight: 600 },
      labelBgStyle: { fill: '#ffffff', fillOpacity: 0.85 },
      data: { variant: e.variant ?? 'main' },
    }
  })
}

type WorkflowCanvasProps = {
  nodes: StepNodeType[]
  edges: Edge[]
  onNodesChange?: OnNodesChange<StepNodeType>
  onEdgesChange?: OnEdgesChange<Edge>
  onConnect?: (connection: Connection) => void
  onNodeClick?: (nodeId: string) => void
  onPaneClick?: () => void
  /** Extra right padding so an in-diagram overlay panel does not cover nodes. */
  reserveRight?: number
  height?: number | string
  readOnly?: boolean
}

export function WorkflowCanvas({ nodes, edges, onNodesChange, onEdgesChange, onConnect, onNodeClick, onPaneClick, reserveRight = 0, height = 460, readOnly = false }: WorkflowCanvasProps) {
  return (
    <div className="w-full bg-slate-50" style={{ height }}>
      <ReactFlow
        nodes={nodes}
        edges={edges}
        nodeTypes={nodeTypes}
        onNodesChange={onNodesChange}
        onEdgesChange={onEdgesChange}
        onConnect={onConnect}
        onNodeClick={onNodeClick ? (_, node) => onNodeClick(node.id) : undefined}
        onPaneClick={onPaneClick}
        nodesDraggable={!readOnly}
        nodesConnectable={!readOnly}
        elementsSelectable={!readOnly}
        deleteKeyCode={readOnly ? null : 'Backspace'}
        fitView
        fitViewOptions={{
          padding: readOnly
            ? { top: 24, right: 20, bottom: 24, left: 20 }
            : { top: 24, right: 20 + reserveRight, bottom: 24, left: 20 },
        }}
        proOptions={{ hideAttribution: true }}
        minZoom={0.4}
        maxZoom={1.6}
      >
        <Background variant={BackgroundVariant.Dots} gap={18} size={1} />
        <Controls />
      </ReactFlow>
    </div>
  )
}
