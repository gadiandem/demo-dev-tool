import * as React from 'react'
import { Link, useNavigate, useSearch } from '@tanstack/react-router'
import { Loader2, LogIn, UserPlus } from 'lucide-react'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { PasswordInput } from '@/components/password-input'
import { recaptchaConfig } from '@/config/environment'
import { AuthShell } from '@/features/auth/components/auth-shell'
import { RecaptchaCheckbox } from '@/features/auth/components/recaptcha-checkbox'
import { useAuth } from '@/features/auth/hooks/use-auth'
import { safeAuthRedirect } from '@/lib/auth-redirect'

export function SignInPage() {
  const { user, signIn } = useAuth()
  const navigate = useNavigate()
  const { redirect } = useSearch({ from: '/(auth)/sign-in' })
  const returnTo = safeAuthRedirect(redirect)
  const [email, setEmail] = React.useState('qa.user@flocash.local')
  const [password, setPassword] = React.useState('demo')
  const [loading, setLoading] = React.useState(false)
  const [error, setError] = React.useState('')
  const [captchaToken, setCaptchaToken] = React.useState('')
  const [captchaResetKey, setCaptchaResetKey] = React.useState(0)
  const handleCaptchaTokenChange = React.useCallback((token: string) => {
    setCaptchaToken(token)
    if (token) setError('')
  }, [])
  const recaptchaMisconfigured =
    recaptchaConfig.enabled && !recaptchaConfig.siteKey

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setError('')
    if (recaptchaMisconfigured) {
      setError(
        'reCAPTCHA is enabled but the site key is missing. Set VITE_RECAPTCHA_SITE_KEY and redeploy.'
      )
      return
    }
    if (recaptchaConfig.enabled && !captchaToken) {
      setError('Please complete the reCAPTCHA check before logging in.')
      return
    }
    setLoading(true)
    try {
      await signIn(email, password)
      navigate({ to: returnTo, replace: true })
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Unable to sign in.')
      if (recaptchaConfig.enabled) {
        setCaptchaToken('')
        setCaptchaResetKey((key) => key + 1)
      }
    } finally {
      setLoading(false)
    }
  }

  if (user) return null

  return (
    <AuthShell>
      <form className='space-y-4' onSubmit={handleSubmit}>
        <div className='space-y-2'>
          <Label htmlFor='email'>Email</Label>
          <Input
            id='email'
            type='email'
            autoComplete='email'
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            placeholder='qa.user@flocash.local'
          />
        </div>
        <div className='space-y-2'>
          <div className='flex items-center justify-between'>
            <Label htmlFor='password'>Password</Label>
            <span className='text-[11px] text-muted-foreground'>
              Demo password: demo
            </span>
          </div>
          <PasswordInput
            id='password'
            autoComplete='current-password'
            value={password}
            onChange={(event) => setPassword(event.target.value)}
          />
        </div>

        {recaptchaConfig.enabled &&
          (recaptchaConfig.siteKey ? (
            <RecaptchaCheckbox
              key={captchaResetKey}
              siteKey={recaptchaConfig.siteKey}
              onTokenChange={handleCaptchaTokenChange}
            />
          ) : (
            <Alert variant='destructive'>
              <AlertDescription>
                reCAPTCHA is enabled but the site key is missing. Set{' '}
                <code>VITE_RECAPTCHA_SITE_KEY</code> and redeploy.
              </AlertDescription>
            </Alert>
          ))}

        {error && (
          <Alert variant='destructive'>
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}

        <Button
          className='w-full'
          type='submit'
          disabled={loading || recaptchaMisconfigured}
        >
          {loading ? (
            <Loader2 className='mr-2 h-4 w-4 animate-spin' />
          ) : (
            <LogIn className='mr-2 h-4 w-4' />
          )}
          Login
        </Button>
      </form>

      <div className='mt-4 space-y-2'>
        <p className='text-center text-xs text-slate-500'>
          New to Flocash Demo Tool?
        </p>
        <Button asChild variant='outline' className='w-full'>
          <Link
            to='/sign-up'
            search={redirect ? { redirect } : {}}
            className='text-slate-900'
          >
            <UserPlus className='mr-2 h-4 w-4' />
            Sign Up
          </Link>
        </Button>
      </div>
    </AuthShell>
  )
}
