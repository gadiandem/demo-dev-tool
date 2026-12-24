import { getAccountScope } from '@/services/demo/mock-db'
import { useAuth } from './use-auth'

export function useAccountScope() {
  const { user } = useAuth()
  return getAccountScope(user?.email)
}
