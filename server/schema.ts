import { integer, jsonb, pgTable, primaryKey, text, timestamp } from 'drizzle-orm/pg-core'
import type { Category, Difficulty, PartName, Vec3 } from '../src/data/types'

export const guides = pgTable('guides', {
  id: text('id').primaryKey(),
  sortOrder: integer('sort_order').notNull().default(0),
  title: text('title').notNull(),
  summary: text('summary').notNull(),
  category: text('category').$type<Category>().notNull(),
  difficulty: text('difficulty').$type<Difficulty>().notNull(),
  timeEstimate: text('time_estimate').notNull(),
  modelPath: text('model_path').notNull(),
  parts: jsonb('parts').$type<PartName[]>().notNull(),
  tools: jsonb('tools').$type<string[]>().notNull(),
  overview: jsonb('overview').$type<{ position: Vec3; target: Vec3 }>().notNull(),
  explode: jsonb('explode').$type<Partial<Record<PartName, Vec3>>>().notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
})

export const steps = pgTable(
  'steps',
  {
    guideId: text('guide_id')
      .notNull()
      .references(() => guides.id, { onDelete: 'cascade' }),
    position: integer('position').notNull(), // 1, 2, 3... the step's number inside its guide
    title: text('title').notNull(),
    description: text('description').notNull(),
    tools: jsonb('tools').$type<string[]>().notNull(),
    highlight: jsonb('highlight').$type<PartName[]>().notNull(),
    cameraPosition: jsonb('camera_position').$type<Vec3>(), // null = use the guide's overview
    cameraTarget: jsonb('camera_target').$type<Vec3>(),
    fallbackImage: text('fallback_image').notNull(),
  },
  (table) => [primaryKey({ columns: [table.guideId, table.position] })],
)