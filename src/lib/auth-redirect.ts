export function safeAuthRedirect(value?: string | null) {
  if (!value || !value.startsWith('/') || value.startsWith('//')) return '/'
  if (
    value.startsWith('/sign-in') ||
    value.startsWith('/login') ||
    value.startsWith('/sign-up')
  )
    return '/'
  return value
}
