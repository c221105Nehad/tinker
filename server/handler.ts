import type { Authenticate } from './auth.js'
import type { Db } from './db.js'
import { getAllGuides, getGuideById } from './queries.js'

type Deps = { getDb: () => Db; getAuthenticate: () => Authenticate }

const ID_PATTERN = /^[a-z0-9]+(-[a-z0-9]+)*$/

// Guides change rarely, so let Vercel's CDN keep a copy for a minute and serve a slightly old
// copy while it fetches a fresh one. Errors are never cached.
const CACHEABLE = 'public, max-age=0, s-maxage=60, stale-while-revalidate=300'

// Vercel can hand a rewritten request to the function in either of two shapes: the original
// path (/api/guides/chair-001) or just /api with the matched part as a query value
// (/api?path=guides/chair-001). Accept both so the handler does not depend on which one it gets.
function routeOf(url: URL): string {
  const path = url.pathname.replace(/\/+$/, '')
  if (path === '/api') {
    const rest = url.searchParams.get('path')
    return rest ? `/api/${rest.replace(/^\/+|\/+$/g, '')}` : '/api'
  }
  return path
}

function json(body: unknown, status = 200, cache = status === 200 ? CACHEABLE : 'no-store'): Response {
  return Response.json(body, { status, headers: { 'Cache-Control': cache } })
}

// Answers for signed-in visitors are personal, so no shared cache may keep them
const PRIVATE = 'private, no-store'

async function me(request: Request, authenticate: Authenticate): Promise<Response> {
  const result = await authenticate(request)
  if (result.ok) return Response.json({ user: result.user }, { headers: { 'Cache-Control': PRIVATE } })
  if (result.reason === 'unavailable') {
    return Response.json({ error: 'Sign-in is temporarily unavailable' }, { status: 503, headers: { 'Cache-Control': PRIVATE } })
  }
  return Response.json(
    { error: 'Sign in required' },
    { status: 401, headers: { 'Cache-Control': PRIVATE, 'WWW-Authenticate': 'Bearer' } },
  )
}

export function createHandler({ getDb, getAuthenticate }: Deps) {
  return {
    async fetch(request: Request): Promise<Response> {
      if (request.method !== 'GET' && request.method !== 'HEAD') {
        return Response.json(
          { error: 'Method not allowed' },
          { status: 405, headers: { Allow: 'GET, HEAD', 'Cache-Control': 'no-store' } },
        )
      }

      const path = routeOf(new URL(request.url))

      try {
        if (path === '/api/guides') {
          return json(await getAllGuides(getDb()))
        }

        if (path === '/api/me') {
          return await me(request, getAuthenticate())
        }

        const match = path.match(/^\/api\/guides\/([^/]+)$/)
        if (match) {
          const id = decodeURIComponent(match[1])
          if (!ID_PATTERN.test(id)) return json({ error: 'Guide not found' }, 404)
          const guide = await getGuideById(getDb(), id)
          return guide ? json(guide) : json({ error: 'Guide not found' }, 404)
        }

        return json({ error: 'Not found' }, 404)
      } catch (error) {
        // Log the details for us, tell the visitor as little as possible
        console.error('API error:', error)
        return json({ error: 'Something went wrong' }, 500)
      }
    },
  }
}