import { asc, eq } from 'drizzle-orm'
import type { Guide, Step } from '../src/data/types'
import type { Db } from './db.js'
import { guides, steps } from './schema.js'

type GuideRow = typeof guides.$inferSelect
type StepRow = typeof steps.$inferSelect

function toStep(row: StepRow): Step {
  return {
    id: row.position,
    title: row.title,
    description: row.description,
    tools: row.tools,
    highlight: row.highlight,
    // The database stores "no camera for this step" as null, the app expects the field to be absent
    ...(row.cameraPosition ? { cameraPosition: row.cameraPosition } : {}),
    ...(row.cameraTarget ? { cameraTarget: row.cameraTarget } : {}),
    fallbackImage: row.fallbackImage,
  }
}

function toGuide(row: GuideRow, stepRows: StepRow[]): Guide {
  return {
    id: row.id,
    title: row.title,
    summary: row.summary,
    category: row.category,
    difficulty: row.difficulty,
    timeEstimate: row.timeEstimate,
    modelPath: row.modelPath,
    parts: row.parts,
    tools: row.tools,
    overview: row.overview,
    explode: row.explode,
    steps: stepRows.map(toStep),
  }
}

// Two queries for any number of guides (not one per guide)
export async function getAllGuides(db: Db): Promise<Guide[]> {
  const guideRows = await db.select().from(guides).orderBy(asc(guides.sortOrder), asc(guides.id))
  const stepRows = await db.select().from(steps).orderBy(asc(steps.guideId), asc(steps.position))

  const stepsByGuide = new Map<string, StepRow[]>()
  for (const row of stepRows) {
    const list = stepsByGuide.get(row.guideId) ?? []
    list.push(row)
    stepsByGuide.set(row.guideId, list)
  }
  return guideRows.map((row) => toGuide(row, stepsByGuide.get(row.id) ?? []))
}

export async function getGuideById(db: Db, id: string): Promise<Guide | undefined> {
  const [row] = await db.select().from(guides).where(eq(guides.id, id))
  if (!row) return undefined
  const stepRows = await db.select().from(steps).where(eq(steps.guideId, id)).orderBy(asc(steps.position))
  return toGuide(row, stepRows)
}