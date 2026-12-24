import { z } from 'zod'

export const resultsSearchSchema = z.object({
  run: z.string().optional(),
  case: z.string().optional(),
})
