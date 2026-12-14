import { neon } from '@neondatabase/serverless'
import { drizzle } from 'drizzle-orm/neon-http'
import type { PgDatabase, PgQueryResultHKT } from 'drizzle-orm/pg-core'
import * as schema from './schema.js'

// Any Postgres driver's database object fits this type, which is what lets tests use a
// different driver than production.
export type Db = PgDatabase<PgQueryResultHKT, typeof schema>

export function createDb(url = process.env.DATABASE_URL): Db {
  if (!url) {
    throw new Error('DATABASE_URL is not set. Add it to .env.local (see the setup steps).')
  }
  return drizzle({ client: neon(url), schema })
}