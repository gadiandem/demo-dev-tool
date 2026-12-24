import type { RunResultClass } from './mock-db'

export const resultClassificationGuide: Array<{
  result: RunResultClass
  description: string
}> = [
  { result: 'Passed', description: 'Expected outcome matched and every assertion passed.' },
  { result: 'Failed', description: 'At least one assertion failed; this is a business verdict.' },
  { result: 'Pending', description: 'An asynchronous challenge or payment is not yet final.' },
  { result: 'Incomplete', description: 'The run ended before all steps or assertions were evaluated.' },
  { result: 'Skipped', description: 'Not executed because capability or scope did not allow it.' },
  { result: 'Unknown', description: 'The provider outcome is ambiguous and needs manual review.' },
  { result: 'Tool error', description: 'Adapter or runner failure — not a business fail verdict.' },
]
