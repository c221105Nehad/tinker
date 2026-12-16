import { config } from 'dotenv'
import { defineConfig } from 'drizzle-kit'

// Drizzle Kit loads .env on its own but not .env.local, so load it here
config({ path: process.env.ENV_FILE ?? '.env.local', quiet: true })

export default defineConfig({
  schema: './server/schema.ts',
  out: './drizzle',
  dialect: 'postgresql',
  dbCredentials: { url: process.env.DATABASE_URL! },
})