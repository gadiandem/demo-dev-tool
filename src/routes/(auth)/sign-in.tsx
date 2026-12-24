import { createFileRoute, redirect } from '@tanstack/react-router'
import { SignInPage } from '@/features/auth/sign-in'
import { signInSearchSchema } from '@/features/auth/schemas'
import { safeAuthRedirect } from '@/lib/auth-redirect'
import { useAuthStore } from '@/stores/auth-store'

export const Route = createFileRoute('/(auth)/sign-in')({
  validateSearch: signInSearchSchema,
  beforeLoad: ({ search }) => {
    if (useAuthStore.getState().auth.user) {
      throw redirect({ to: safeAuthRedirect(search.redirect) })
    }
  },
  component: SignInPage,
})
