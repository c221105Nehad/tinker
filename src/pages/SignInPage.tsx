import { useState } from 'react'
import type { FormEvent } from 'react'
import { Navigate, useNavigate } from 'react-router-dom'
import { useAuth } from '../auth/useAuth'
import { Button } from '../components/ui/Button'
import { useDocumentTitle } from '../lib/useDocumentTitle'

type Mode = 'sign-in' | 'sign-up'

const inputClass = 'mt-1 w-full rounded-xl border border-ink/15 bg-white px-4 py-3 text-base'

export function SignInPage() {
  const { state, signIn, signUp } = useAuth()
  const navigate = useNavigate()
  const [mode, setMode] = useState<Mode>('sign-in')
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)

  useDocumentTitle(mode === 'sign-in' ? 'Sign in — Tinker' : 'Create an account — Tinker')

  if (state.status === 'signedIn') return <Navigate to="/account" replace />

  if (state.status === 'unavailable') {
    return (
      <main id="main" tabIndex={-1} className="mx-auto max-w-md px-4 py-16 focus:outline-none">
        <h1 className="text-2xl font-semibold">Sign-in isn’t available</h1>
        <p className="mt-3 text-ink/70">Accounts aren’t switched on for this version of the site.</p>
      </main>
    )
  }

  const creating = mode === 'sign-up'

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    const email = String(form.get('email') ?? '').trim()
    const password = String(form.get('password') ?? '')
    const name = String(form.get('name') ?? '').trim() || email.split('@')[0]

    setBusy(true)
    setError(null)
    const problem = creating ? await signUp(name, email, password) : await signIn(email, password)
    setBusy(false)

    if (problem) setError(problem)
    else navigate('/account', { replace: true })
  }

  return (
    <main id="main" tabIndex={-1} className="mx-auto max-w-md px-4 py-16 focus:outline-none">
      <h1 className="text-2xl font-semibold">{creating ? 'Create an account' : 'Sign in'}</h1>
      <p className="mt-2 text-sm text-ink/70">
        Save your place in a guide and pick up where you left off on any device.
      </p>

      <form onSubmit={onSubmit} className="mt-6 space-y-4">
        {creating && (
          <div>
            <label htmlFor="name" className="text-sm font-medium">
              Name <span className="font-normal text-ink/60">(optional)</span>
            </label>
            <input id="name" name="name" type="text" autoComplete="name" className={inputClass} />
          </div>
        )}
        <div>
          <label htmlFor="email" className="text-sm font-medium">
            Email
          </label>
          <input
            id="email"
            name="email"
            type="email"
            required
            autoComplete="email"
            className={inputClass}
          />
        </div>
        <div>
          <label htmlFor="password" className="text-sm font-medium">
            Password
          </label>
          <input
            id="password"
            name="password"
            type="password"
            required
            minLength={8}
            autoComplete={creating ? 'new-password' : 'current-password'}
            aria-describedby={creating ? 'password-hint' : undefined}
            className={inputClass}
          />
          {creating && (
            <p id="password-hint" className="mt-1 text-xs text-ink/60">
              At least 8 characters.
            </p>
          )}
        </div>

        {error && (
          <p role="alert" className="rounded-lg bg-rose-50 px-3 py-2 text-sm text-rose-800">
            {error}
          </p>
        )}

        <Button type="submit" disabled={busy} className="w-full">
          {busy ? 'One moment…' : creating ? 'Create account' : 'Sign in'}
        </Button>
      </form>

      <p className="mt-6 text-sm text-ink/70">
        {creating ? 'Already have an account? ' : 'New here? '}
        <button
          type="button"
          onClick={() => {
            setMode(creating ? 'sign-in' : 'sign-up')
            setError(null)
          }}
          className="font-medium text-ink underline underline-offset-2"
        >
          {creating ? 'Sign in' : 'Create an account'}
        </button>
      </p>
    </main>
  )
}