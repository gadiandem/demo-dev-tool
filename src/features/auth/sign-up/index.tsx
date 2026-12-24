import * as React from 'react'
import { Link, useNavigate, useSearch } from '@tanstack/react-router'
import { Loader2, UserPlus } from 'lucide-react'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { PasswordInput } from '@/components/password-input'
import { AuthShell } from '@/features/auth/components/auth-shell'
import { useAuth } from '@/features/auth/hooks/use-auth'
import { signUpFormSchema } from '@/features/auth/schemas'
import { safeAuthRedirect } from '@/lib/auth-redirect'

type SignUpForm = {
  name: string
  email: string
  password: string
  confirmPassword: string
}

const initialForm: SignUpForm = {
  name: '',
  email: '',
  password: '',
  confirmPassword: '',
}

export function SignUpPage() {
  const { user, signUp } = useAuth()
  const navigate = useNavigate()
  const { redirect } = useSearch({ from: '/(auth)/sign-up' })
  const returnTo = safeAuthRedirect(redirect)
  const [form, setForm] = React.useState(initialForm)
  const [loading, setLoading] = React.useState(false)
  const [error, setError] = React.useState('')

  const update = (key: keyof SignUpForm, value: string) => {
    setForm((current) => ({ ...current, [key]: value }))
  }

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setError('')
    const parsed = signUpFormSchema.safeParse(form)
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? 'Check the form and try again.')
      return
    }
    setLoading(true)
    try {
      await signUp(parsed.data.name, parsed.data.email, parsed.data.password)
      navigate({ to: returnTo, replace: true })
    } catch (cause) {
      setError(
        cause instanceof Error ? cause.message : 'Unable to create the account.'
      )
    } finally {
      setLoading(false)
    }
  }

  if (user) return null

  return (
    <AuthShell showTitle={false}>
      <div className='mb-4 space-y-1'>
        <h2 className='text-lg font-semibold text-slate-950'>Create account</h2>
        <p className='text-xs leading-relaxed text-slate-500'>
          Enter your basic details. New demo accounts receive the QA User role
          and are stored in this browser tab.
        </p>
      </div>

      <form className='space-y-4' onSubmit={handleSubmit} noValidate>
        <div className='space-y-2'>
          <Label htmlFor='sign-up-name'>Full name</Label>
          <Input
            id='sign-up-name'
            autoComplete='name'
            value={form.name}
            onChange={(event) => update('name', event.target.value)}
            placeholder='Your name'
          />
        </div>
        <div className='space-y-2'>
          <Label htmlFor='sign-up-email'>Email</Label>
          <Input
            id='sign-up-email'
            type='email'
            autoComplete='email'
            value={form.email}
            onChange={(event) => update('email', event.target.value)}
            placeholder='you@example.com'
          />
        </div>
        <div className='grid gap-4 sm:grid-cols-2'>
          <div className='space-y-2'>
            <Label htmlFor='sign-up-password'>Password</Label>
            <PasswordInput
              id='sign-up-password'
              autoComplete='new-password'
              value={form.password}
              onChange={(event) => update('password', event.target.value)}
              placeholder='At least 8 characters'
            />
          </div>
          <div className='space-y-2'>
            <Label htmlFor='sign-up-confirm-password'>Confirm password</Label>
            <PasswordInput
              id='sign-up-confirm-password'
              autoComplete='new-password'
              value={form.confirmPassword}
              onChange={(event) => update('confirmPassword', event.target.value)}
              placeholder='Repeat password'
            />
          </div>
        </div>

        {error && (
          <Alert variant='destructive'>
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}

        <Button className='w-full' type='submit' disabled={loading}>
          {loading ? (
            <Loader2 className='mr-2 h-4 w-4 animate-spin' />
          ) : (
            <UserPlus className='mr-2 h-4 w-4' />
          )}
          Create account
        </Button>
      </form>

      <div className='mt-4 text-center text-sm text-slate-600'>
        Already have an account?{' '}
        <Link
          to='/sign-in'
          search={redirect ? { redirect } : {}}
          className='font-medium text-teal-700 underline-offset-4 hover:underline'
        >
          Login
        </Link>
      </div>
    </AuthShell>
  )
}
