import { createAuthenticator } from '../server/auth.js'
import type { Authenticate } from '../server/auth.js'
import { createDb } from '../server/db.js'
import type { Db } from '../server/db.js'
import { createHandler } from '../server/handler.js'

// Created on first use and kept for later requests handled by the same running function
let db: Db | undefined
let authenticate: Authenticate | undefined

export default createHandler({
  getDb: () => (db ??= createDb()),
  getAuthenticate: () => (authenticate ??= createAuthenticator(process.env.NEON_AUTH_BASE_URL)),
})