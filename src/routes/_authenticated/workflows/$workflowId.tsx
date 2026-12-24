import { createFileRoute } from '@tanstack/react-router'
import { WorkflowDesignerPage } from '@/features/workflows/designer'

export const Route = createFileRoute('/_authenticated/workflows/$workflowId')({
  component: WorkflowDesignerPage,
})
