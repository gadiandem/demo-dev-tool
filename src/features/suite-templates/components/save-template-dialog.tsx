import * as React from 'react'
import { zodResolver } from '@hookform/resolvers/zod'
import { BookmarkPlus, Loader2 } from 'lucide-react'
import { useForm } from 'react-hook-form'
import { toast } from 'sonner'
import { z } from 'zod'
import { useAuth } from '@/features/auth/hooks/use-auth'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { useCreateSuiteTemplate } from '../hooks/use-suite-templates'
import type {
  EcomV2Option,
  SuiteService,
  SuiteTemplate,
  SuiteTemplateDefaults,
} from '../types'

const templateSchema = z.object({
  name: z
    .string()
    .trim()
    .min(3, 'Template name must be at least 3 characters.')
    .max(80, 'Template name must be 80 characters or fewer.'),
  description: z
    .string()
    .trim()
    .max(240, 'Description must be 240 characters or fewer.'),
})

type TemplateValues = z.infer<typeof templateSchema>

type SaveTemplateDialogProps = {
  open: boolean
  onOpenChange: (open: boolean) => void
  service: SuiteService
  option?: EcomV2Option
  environment: string
  caseId: string
  defaults: SuiteTemplateDefaults
  onSaved?: (template: SuiteTemplate) => void
}

export function SaveTemplateDialog({
  open,
  onOpenChange,
  service,
  option,
  environment,
  caseId,
  defaults,
  onSaved,
}: SaveTemplateDialogProps) {
  const { user } = useAuth()
  const createTemplate = useCreateSuiteTemplate()
  const [formError, setFormError] = React.useState<string | null>(null)
  const form = useForm<TemplateValues>({
    resolver: zodResolver(templateSchema),
    defaultValues: { name: '', description: '' },
  })

  const onSubmit = async (values: TemplateValues) => {
    setFormError(null)
    try {
      const saved = await createTemplate.mutateAsync({
        name: values.name,
        description: values.description,
        service,
        option,
        environment,
        caseId,
        defaults,
      })
      toast.success('Template saved to My templates.')
      form.reset()
      onSaved?.(saved)
      onOpenChange(false)
    } catch (error) {
      setFormError(
        error instanceof Error ? error.message : 'Unable to save the template.'
      )
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className='sm:max-w-lg'>
        <DialogHeader>
          <DialogTitle className='flex items-center gap-2'>
            <BookmarkPlus className='size-5 text-teal-700' />
            Save run as template
          </DialogTitle>
          <DialogDescription>
            Reuse this input setup from Test suites. The template is private to
            you and appears under My templates.
          </DialogDescription>
        </DialogHeader>

        <form className='space-y-4' onSubmit={form.handleSubmit(onSubmit)}>
          <div className='flex flex-wrap gap-2'>
            <Badge variant='secondary'>
              {service === 'ecom-v1' ? 'Ecom V1' : 'Ecom V2'}
            </Badge>
            {service === 'ecom-v2' && (
              <Badge variant='outline'>{option ?? 'NONE'}</Badge>
            )}
            <Badge variant='outline'>{environment}</Badge>
            <Badge variant='outline'>{caseId}</Badge>
          </div>

          <div className='space-y-1.5'>
            <Label htmlFor='template-name'>Template name</Label>
            <Input
              id='template-name'
              placeholder='e.g. My Ecom V2 H2H smoke'
              autoComplete='off'
              {...form.register('name')}
            />
            {form.formState.errors.name && (
              <p className='text-xs text-destructive'>
                {form.formState.errors.name.message}
              </p>
            )}
          </div>

          <div className='space-y-1.5'>
            <Label htmlFor='template-description'>Description (optional)</Label>
            <Textarea
              id='template-description'
              rows={3}
              placeholder='What is this setup useful for?'
              {...form.register('description')}
            />
            {form.formState.errors.description && (
              <p className='text-xs text-destructive'>
                {form.formState.errors.description.message}
              </p>
            )}
          </div>

          <p className='text-xs leading-relaxed text-muted-foreground'>
            Captured from this run: environment, merchant, payment option, order
            ID, custom value, currency, product, price, quantity and payer
            fields. Saved for {user?.email ?? 'this account'}.
          </p>

          {formError && (
            <Alert variant='destructive'>
              <AlertTitle>Could not save template</AlertTitle>
              <AlertDescription>{formError}</AlertDescription>
            </Alert>
          )}

          <DialogFooter>
            <Button
              type='button'
              variant='outline'
              onClick={() => onOpenChange(false)}
              disabled={createTemplate.isPending}
            >
              Cancel
            </Button>
            <Button type='submit' disabled={createTemplate.isPending}>
              {createTemplate.isPending ? (
                <Loader2 className='animate-spin' />
              ) : (
                <BookmarkPlus />
              )}
              Save template
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
