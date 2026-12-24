import { createFileRoute, redirect } from '@tanstack/react-router'

// Temporarily hidden from navigation while the demo focuses on test authoring.
export const Route = createFileRoute('/_authenticated/runtime')({
  beforeLoad: () => {
    throw redirect({ to: '/' })
  },
})
