import { createAuthClient } from '@neon/neon-js/auth'
import { BetterAuthReactAdapter } from '@neon/neon-js/auth/react/adapters'

// Your site and the sign-in service live on different domains, so the browser must be told
// explicitly to send the session cookie along with each request.
function makeClient(url: string) {
  return createAuthClient(url, {
    adapter: BetterAuthReactAdapter({ fetchOptions: { credentials: 'include' } }),
  })
}

export type AuthClient = ReturnType<typeof makeClient>

let client: AuthClient | null | undefined

// Created on first use. Returns null when VITE_NEON_AUTH_URL is not set, so a missing setting
// switches sign-in off instead of breaking the whole site.
export function getAuthClient(): AuthClient | null {
  if (client === undefined) {
    const url = import.meta.env.VITE_NEON_AUTH_URL
    client = url ? makeClient(url) : null
  }
  return client
}