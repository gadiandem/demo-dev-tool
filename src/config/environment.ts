const environmentAliases: Record<string, string> = {
  DEV: 'DEVELOPMENT',
  PROD: 'PRODUCTION',
  LIVE: 'PRODUCTION',
}

const rawEnvironment = (
  import.meta.env.VITE_APP_ENVIRONMENT ?? 'SANDBOX'
)
  .trim()
  .toUpperCase()

export const appEnvironment =
  environmentAliases[rawEnvironment] ?? (rawEnvironment || 'SANDBOX')

const environmentTone: Record<string, string> = {
  SANDBOX: 'bg-[#ff8a00] text-slate-950',
  STAGING: 'bg-sky-500 text-white',
  SECURE: 'bg-violet-500 text-white',
  PRODUCTION: 'bg-rose-600 text-white',
  DEVELOPMENT: 'bg-emerald-600 text-white',
}

export const appEnvironmentTone =
  environmentTone[appEnvironment] ?? 'bg-slate-600 text-white'

function envFlag(value: string | undefined) {
  const normalized = (value ?? '').trim().toLowerCase()
  return ['1', 'true', 'yes', 'on'].includes(normalized)
}

/**
 * The login reCAPTCHA is a deploy-time toggle. The site key is public; a
 * reCAPTCHA secret must never be exposed through a VITE_* variable.
 */
export const recaptchaConfig = {
  enabled: envFlag(import.meta.env.VITE_RECAPTCHA_ENABLED),
  siteKey: (import.meta.env.VITE_RECAPTCHA_SITE_KEY ?? '').trim(),
}
