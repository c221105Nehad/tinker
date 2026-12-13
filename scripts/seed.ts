import { config } from 'dotenv'
import { guides } from '../src/data/guides'
import { createDb } from '../server/db'
import { seedGuides } from '../server/seed'

config({ path: '.env.local', quiet: true })

await seedGuides(createDb(), guides)
console.log(`Seeded ${guides.length} guides: ${guides.map((g) => g.id).join(', ')}`)