import { useAuthStore } from '@/stores/auth-store'

export function useAuth() {
  const user = useAuthStore((state) => state.auth.user)
  const signIn = useAuthStore((state) => state.auth.signIn)
  const signUp = useAuthStore((state) => state.auth.signUp)
  const signOut = useAuthStore((state) => state.auth.signOut)
  const updateDisplayName = useAuthStore(
    (state) => state.auth.updateDisplayName
  )
  const updateAvatar = useAuthStore((state) => state.auth.updateAvatar)
  const changePassword = useAuthStore((state) => state.auth.changePassword)

  return {
    user,
    signIn,
    signUp,
    signOut,
    updateDisplayName,
    updateAvatar,
    changePassword,
  }
}
