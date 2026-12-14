import { createDb } from '../server/db.js'
import type { Db } from '../server/db.js'
import { createHandler } from '../server/handler.js'

// Created on first use and kept for later requests handled by the same running function
let db: Db | undefined

export default createHandler({
  getDb: () => (db ??= createDb()),
})