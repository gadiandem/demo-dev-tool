import * as React from 'react'
import { Loader2 } from 'lucide-react'
import { Alert, AlertDescription } from '@/components/ui/alert'

type RecaptchaRenderOptions = {
  sitekey: string
  theme?: 'light' | 'dark'
  callback?: (token: string) => void
  'expired-callback'?: () => void
  'error-callback'?: () => void
}

type Grecaptcha = {
  render: (container: HTMLElement, options: RecaptchaRenderOptions) => number
  reset?: (widgetId?: number) => void
  ready?: (callback: () => void) => void
}

declare global {
  interface Window {
    grecaptcha?: Grecaptcha
  }
}

let recaptchaScriptPromise: Promise<void> | null = null

function loadRecaptchaScript() {
  if (typeof window === 'undefined' || typeof document === 'undefined') {
    return Promise.resolve()
  }
  if (window.grecaptcha?.render) return Promise.resolve()
  if (recaptchaScriptPromise) return recaptchaScriptPromise

  recaptchaScriptPromise = new Promise<void>((resolve, reject) => {
    const selector = 'script[data-flocash-recaptcha]'
    let script = document.querySelector<HTMLScriptElement>(selector)

    const fail = () => {
      recaptchaScriptPromise = null
      script?.remove()
      reject(new Error('reCAPTCHA failed to load.'))
    }
    const succeed = () => {
      const grecaptcha = window.grecaptcha
      if (!grecaptcha) {
        fail()
        return
      }
      const finish = () => {
        if (window.grecaptcha?.render) {
          resolve()
        } else {
          fail()
        }
      }
      if (typeof grecaptcha.ready === 'function') {
        grecaptcha.ready(finish)
      } else {
        finish()
      }
    }

    if (script) {
      script.addEventListener('load', succeed, { once: true })
      script.addEventListener('error', fail, { once: true })
      return
    }

    script = document.createElement('script')
    script.src = 'https://www.google.com/recaptcha/api.js?render=explicit'
    script.async = true
    script.defer = true
    script.dataset.flocashRecaptcha = 'true'
    script.addEventListener('load', succeed, { once: true })
    script.addEventListener('error', fail, { once: true })
    document.head.appendChild(script)
  })

  return recaptchaScriptPromise
}

/**
 * Google reCAPTCHA v2 checkbox for the login form. `onTokenChange` must be a
 * stable callback (the login page passes a React state setter directly).
 */
export function RecaptchaCheckbox({
  siteKey,
  onTokenChange,
}: {
  siteKey: string
  onTokenChange: (token: string) => void
}) {
  const containerRef = React.useRef<HTMLDivElement>(null)
  const widgetIdRef = React.useRef<number | null>(null)
  const [status, setStatus] = React.useState<'loading' | 'ready' | 'error'>(
    'loading'
  )
  const [error, setError] = React.useState('')
  const [expired, setExpired] = React.useState(false)

  React.useEffect(() => {
    let cancelled = false

    loadRecaptchaScript()
      .then(() => {
        if (
          cancelled ||
          !containerRef.current ||
          !window.grecaptcha ||
          widgetIdRef.current !== null
        ) {
          return
        }
        widgetIdRef.current = window.grecaptcha.render(containerRef.current, {
          sitekey: siteKey,
          theme: 'light',
          callback: (token) => {
            setExpired(false)
            onTokenChange(token)
          },
          'expired-callback': () => {
            setExpired(true)
            onTokenChange('')
          },
          'error-callback': () => {
            setStatus('error')
            setError('reCAPTCHA could not complete. Please try again.')
            onTokenChange('')
          },
        })
        if (!cancelled) setStatus('ready')
      })
      .catch(() => {
        if (cancelled) return
        setStatus('error')
        setError(
          'reCAPTCHA failed to load. Check your connection and try again.'
        )
        onTokenChange('')
      })

    return () => {
      cancelled = true
    }
  }, [onTokenChange, siteKey])

  return (
    <div
      className='space-y-1.5'
      role='group'
      aria-label='Google reCAPTCHA verification'
      aria-busy={status === 'loading'}
    >
      <div className='relative min-h-[78px] w-full max-w-[304px]'>
        <div ref={containerRef} />
        {status === 'loading' && (
          <div
            role='status'
            className='absolute inset-0 flex items-center gap-2 rounded-md border border-slate-200 bg-slate-50 px-3 text-xs text-slate-500'
          >
            <Loader2 className='size-4 animate-spin' />
            Loading reCAPTCHA…
          </div>
        )}
      </div>
      {expired && (
        <p className='text-xs text-destructive' role='status'>
          reCAPTCHA expired. Please verify again.
        </p>
      )}
      {status === 'error' && (
        <Alert variant='destructive'>
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}
    </div>
  )
}
