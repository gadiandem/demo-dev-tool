import { useEffect } from 'react'
import { useNavigate } from '@tanstack/react-router'
import { toast } from 'sonner'
import { authTiming, hasValidRefreshSession, useAuthStore } from '@/stores/auth-store'

const ACTIVITY_EVENTS: Array<keyof WindowEventMap> = [
  'pointerdown',
  'keydown',
  'mousemove',
  'scroll',
  'touchstart',
]

export function useSessionWatch() {
  const user = useAuthStore((state) => state.auth.user)
  const navigate = useNavigate()

  useEffect(() => {
    if (!user) return

    let lastPersistedAt = 0
    const currentPath = () => `${window.location.pathname}${window.location.search}`

    const redirectToSignIn = (message: string) => {
      useAuthStore.getState().auth.signOut()
      toast.error(message)
      navigate({
        to: '/sign-in',
        search: { redirect: currentPath() },
        replace: true,
      })
    }

    const markActivity = () => {
      const now = Date.now()
      if (now - lastPersistedAt < 15_000) return
      lastPersistedAt = now
      useAuthStore.getState().auth.touchActivity(now)
    }

    const checkSession = () => {
      const current = useAuthStore.getState().auth
      if (!current.user) return

      const now = Date.now()
      if (
        !hasValidRefreshSession(now) ||
        (current.lastActivityAt !== null && now - current.lastActivityAt >= authTiming.idleTimeoutMs)
      ) {
        redirectToSignIn('Session expired. Please sign in again.')
        return
      }

      if (current.accessExpiresAt !== null && current.accessExpiresAt - now <= authTiming.refreshLeewayMs) {
        if (!current.refreshAccessToken()) {
          redirectToSignIn('Your session could not be refreshed. Please sign in again.')
        }
      }
    }

    ACTIVITY_EVENTS.forEach((event) =>
      window.addEventListener(event, markActivity, { passive: true }),
    )
    checkSession()
    const interval = window.setInterval(checkSession, 30_000)

    return () => {
      ACTIVITY_EVENTS.forEach((event) => window.removeEventListener(event, markActivity))
      window.clearInterval(interval)
    }
  }, [navigate, user])
}
