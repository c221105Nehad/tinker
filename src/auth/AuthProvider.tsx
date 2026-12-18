import { useCallback, useEffect, useMemo, useState } from 'react'
import type { ReactNode } from 'react'
import { getAuthClient } from '../lib/auth'
import { AuthContext } from './context'
import type { AuthApi, AuthState } from './context'

const UNREACHABLE = 'Could not reach the sign-in service. Check your connection and try again.'

export function AuthProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<AuthState>(() =>
    getAuthClient() ? { status: 'loading' } : { status: 'unavailable' },
  )

  // Ask the service who is signed in, and turn the answer into our own small state
  const refresh = useCallback(async (): Promise<AuthState> => {
    const client = getAuthClient()
    if (!client) return { status: 'unavailable' }
    try {
      const result = await client.getSession()
      const data = result.error ? null : result.data
      if (!data?.session || !data.user) return { status: 'signedOut' }
      return {
        status: 'signedIn',
        user: { id: data.user.id, email: data.user.email, name: data.user.name },
      }
    } catch {
      return { status: 'signedOut' }
    }
  }, [])

  useEffect(() => {
    let cancelled = false
    refresh().then((next) => {
      if (!cancelled) setState(next)
    })
    return () => {
      cancelled = true
    }
  }, [refresh])

  const signIn = useCallback<AuthApi['signIn']>(
    async (email, password) => {
      const client = getAuthClient()
      if (!client) return 'Sign-in is not available right now.'
      try {
        const result = await client.signIn.email({ email, password })
        if (result.error) return result.error.message ?? 'Could not sign in.'
        setState(await refresh())
        return null
      } catch {
        return UNREACHABLE
      }
    },
    [refresh],
  )

  const signUp = useCallback<AuthApi['signUp']>(
    async (name, email, password) => {
      const client = getAuthClient()
      if (!client) return 'Sign-in is not available right now.'
      try {
        const result = await client.signUp.email({ name, email, password })
        if (result.error) return result.error.message ?? 'Could not create the account.'
        setState(await refresh())
        return null
      } catch {
        return UNREACHABLE
      }
    },
    [refresh],
  )

  const signOut = useCallback<AuthApi['signOut']>(async () => {
    try {
      await getAuthClient()?.signOut()
    } finally {
      setState(await refresh()) // whatever the service says, show what is true now
    }
  }, [refresh])

  const getToken = useCallback<AuthApi['getToken']>(async () => {
    const client = getAuthClient()
    if (!client) return null
    try {
      const result = await client.getSession()
      return result.error ? null : (result.data?.session.token ?? null)
    } catch {
      return null
    }
  }, [])

  const api = useMemo<AuthApi>(
    () => ({ state, signIn, signUp, signOut, getToken }),
    [state, signIn, signUp, signOut, getToken],
  )

  return <AuthContext.Provider value={api}>{children}</AuthContext.Provider>
}