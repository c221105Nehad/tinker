import { useCallback } from 'react'
import { Navigate } from 'react-router-dom'
import { useAuth } from '../auth/useAuth'
import { Button } from '../components/ui/Button'
import { ErrorPanel } from '../components/ui/LoadingStates'
import { useAsync } from '../lib/useAsync'
import { useDocumentTitle } from '../lib/useDocumentTitle'

type Verified = { user: { id: string; email?: string; name?: string } }

export function AccountPage() {
  const { state, signOut, getToken } = useAuth()
  useDocumentTitle('Your account — Tinker')

  // Ask OUR server who it thinks we are. This proves the whole chain works: the browser signs in,
  // the server checks the token, and only then does it answer.
  const load = useCallback(async (): Promise<Verified> => {
    const token = await getToken()
    if (!token) throw new Error('You are signed out. Please sign in again.')
    const response = await fetch('/api/me', { headers: { Authorization: `Bearer ${token}` } })
    if (response.status === 401) throw new Error('The server did not accept your sign-in. Please sign in again.')
    if (!response.ok) throw new Error('The server could not check your sign-in. Please try again.')
    return (await response.json()) as Verified
  }, [getToken])

  const [check, retry] = useAsync(load)

  if (state.status === 'loading') {
    return (
      <main id="main" tabIndex={-1} className="mx-auto max-w-md px-4 py-16 focus:outline-none">
        <p role="status" className="text-ink/70">Loading your account…</p>
      </main>
    )
  }
  if (state.status !== 'signedIn') return <Navigate to="/sign-in" replace />

  return (
    <main id="main" tabIndex={-1} className="mx-auto max-w-md px-4 py-16 focus:outline-none">
      <h1 className="text-2xl font-semibold">Your account</h1>
      <dl className="mt-6 space-y-3 rounded-2xl bg-white p-6 shadow-sm">
        <div>
          <dt className="text-xs font-semibold uppercase tracking-wider text-ink/60">Name</dt>
          <dd>{state.user.name}</dd>
        </div>
        <div>
          <dt className="text-xs font-semibold uppercase tracking-wider text-ink/60">Email</dt>
          <dd>{state.user.email}</dd>
        </div>
      </dl>

      <div className="mt-6" aria-live="polite">
        {check.status === 'loading' && <p className="text-sm text-ink/60">Checking with the server…</p>}
        {check.status === 'success' && (
          <p className="text-sm text-emerald-800">The server has verified your sign-in.</p>
        )}
        {check.status === 'error' && (
          <ErrorPanel title="Couldn’t verify your sign-in" message={check.error.message} onRetry={retry} />
        )}
      </div>

      <Button className="mt-6" onClick={() => void signOut()}>
        Sign out
      </Button>
    </main>
  )
}