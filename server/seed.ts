import { eq } from 'drizzle-orm'
import type { Guide } from '../src/data/types'
import type { Db } from './db.js'
import { guides, steps } from './schema.js'
import { validateGuide } from '../src/data/validate'

// Safe to run again and again: it updates guides that exist and inserts the ones that do not.
// It does not delete guides that are in the database but missing from the list.
export async function seedGuides(db: Db, list: Guide[]): Promise<void> {
  const problems = list.flatMap(validateGuide)
  if (problems.length > 0) {
    throw new Error(`Refusing to seed invalid guides:\n- ${problems.join('\n- ')}`)
  }

  for (const [sortOrder, guide] of list.entries()) {
    const { id, ...fields } = {
      id: guide.id,
      sortOrder,
      title: guide.title,
      summary: guide.summary,
      category: guide.category,
      difficulty: guide.difficulty,
      timeEstimate: guide.timeEstimate,
      modelPath: guide.modelPath,
      parts: guide.parts,
      tools: guide.tools,
      overview: guide.overview,
      explode: guide.explode,
    }

    await db.insert(guides).values({ id, ...fields }).onConflictDoUpdate({ target: guides.id, set: fields })

    await db.delete(steps).where(eq(steps.guideId, id))
    await db.insert(steps).values(
      guide.steps.map((step) => ({
        guideId: id,
        position: step.id,
        title: step.title,
        description: step.description,
        tools: step.tools,
        highlight: step.highlight,
        cameraPosition: step.cameraPosition ?? null,
        cameraTarget: step.cameraTarget ?? null,
        fallbackImage: step.fallbackImage,
      })),
    )
  }
}