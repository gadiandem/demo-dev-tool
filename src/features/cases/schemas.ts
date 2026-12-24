import { z } from 'zod'

export const casesSearchSchema = z.object({
  product: z.enum(['ecom-v1', 'ecom-v2']).optional().catch(undefined),
  case: z.string().optional(),
})
