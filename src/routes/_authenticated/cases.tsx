import { createFileRoute } from '@tanstack/react-router'
import { TestCasesPage } from '@/features/cases'
import { casesSearchSchema } from '@/features/cases/schemas'

export const Route = createFileRoute('/_authenticated/cases')({
  validateSearch: casesSearchSchema,
  component: TestCasesPage,
})
