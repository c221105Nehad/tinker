import { createRemoteJWKSet, errors, jwtVerify } from 'jose'

export type AuthUser = { id: string; email: string | undefined; name: string | undefined }

// ok: signed in. missing: no credentials were sent. invalid: sent, but not acceptable.
// unavailable: we could not check (for example the key server is down), so we must not guess.
export type AuthResult =
  | { ok: true; user: AuthUser }
  | { ok: false; reason: 'missing' | 'invalid' | 'unavailable' }

export type Authenticate = (request: Request) => Promise<AuthResult>

const TOKEN_PROBLEMS = [
  errors.JWTExpired,
  errors.JWTClaimValidationFailed,
  errors.JWTInvalid,
  errors.JWSInvalid,
  errors.JWSSignatureVerificationFailed,
  errors.JWKSNoMatchingKey,
  errors.JWKSMultipleMatchingKeys,
  errors.JOSEAlgNotAllowed,
]

// baseUrl is the Neon Auth URL, for example https://ep-xxx.neon.tech/neondb/auth
export function createAuthenticator(baseUrl: string | undefined): Authenticate {
  if (!baseUrl) {
    throw new Error('NEON_AUTH_BASE_URL is not set. Add it to .env.local (see the setup steps).')
  }
  const base = baseUrl.replace(/\/+$/, '')
  const origin = new URL(base).origin
  // Fetched once, then kept in memory and refreshed when a token names a key we do not have yet
  const keys = createRemoteJWKSet(new URL(`${base}/.well-known/jwks.json`))

  return async (request) => {
    const header = request.headers.get('authorization')
    if (!header) return { ok: false, reason: 'missing' }

    const parts = header.trim().split(/\s+/)
    if (parts.length !== 2 || parts[0].toLowerCase() !== 'bearer') return { ok: false, reason: 'invalid' }

    try {
      const { payload } = await jwtVerify(parts[1], keys, {
        algorithms: ['EdDSA'], // only the algorithm we expect, so a forged "none" or HS256 token is refused
        issuer: origin,
        audience: origin,
      })
      if (typeof payload.sub !== 'string' || payload.sub === '') return { ok: false, reason: 'invalid' }
      return {
        ok: true,
        user: {
          id: payload.sub,
          email: typeof payload.email === 'string' ? payload.email : undefined,
          name: typeof payload.name === 'string' ? payload.name : undefined,
        },
      }
    } catch (error) {
      if (TOKEN_PROBLEMS.some((problem) => error instanceof problem)) return { ok: false, reason: 'invalid' }
      console.error('Could not verify a sign-in token:', error)
      return { ok: false, reason: 'unavailable' }
    }
  }
}