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
