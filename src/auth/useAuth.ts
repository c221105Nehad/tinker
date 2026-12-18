import { useContext } from 'react'
import { AuthContext } from './context'
import type { AuthApi } from './context'

export function useAuth(): AuthApi {
  const api = useContext(AuthContext)
  if (!api) throw new Error('useAuth must be used inside <AuthProvider>')
  return api
}