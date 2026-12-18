import { createServer } from 'node:http'
import { config } from 'dotenv'
import { createAuthenticator } from '../server/auth.js'
import type { Authenticate } from '../server/auth.js'
import { createDb } from '../server/db.js'
import type { Db } from '../server/db.js'
import { createHandler } from '../server/handler.js'

config({ path: process.env.ENV_FILE ?? '.env.local', quiet: true })

// Runs the exact same handler Vercel runs, so you can develop without the Vercel CLI.
// Vite forwards /api requests here (see vite.config.ts).
let db: Db | undefined
let authenticate: Authenticate | undefined
const handler = createHandler({
  getDb: () => (db ??= createDb()),
  getAuthenticate: () => (authenticate ??= createAuthenticator(process.env.NEON_AUTH_BASE_URL)),
})

const PORT = 3001

createServer(async (req, res) => {
  const headers = new Headers()
  for (const [name, value] of Object.entries(req.headers)) {
    if (value !== undefined) headers.set(name, Array.isArray(value) ? value.join(', ') : value)
  }

  const response = await handler.fetch(
    new Request(`http://localhost:${PORT}${req.url ?? '/'}`, { method: req.method, headers }),
  )

  res.writeHead(response.status, Object.fromEntries(response.headers))
  res.end(Buffer.from(await response.arrayBuffer()))
}).listen(PORT, () => console.log(`API running at http://localhost:${PORT}/api/guides`))