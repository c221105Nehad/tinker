import { and, asc, count, desc, eq } from "drizzle-orm";
import type { ProgressEntry } from "../src/data/userTypes";
import type { Db } from "./db.js";
import { favorites, guides, steps, userProgress } from "./schema.js";

// Every function here takes the visitor's id and uses it in EVERY query. There is no way to ask
// for someone else's rows, because no function accepts "any user".

export async function listProgress(
  db: Db,
  userId: string,
): Promise<ProgressEntry[]> {
  const rows = await db
    .select()
    .from(userProgress)
    .where(eq(userProgress.userId, userId))
    .orderBy(desc(userProgress.updatedAt));
  return rows.map((r) => ({
    guideId: r.guideId,
    step: r.step,
    updatedAt: r.updatedAt.toISOString(),
  }));
}

export type SaveResult =
  | { ok: true; entry: ProgressEntry }
  | { ok: false; reason: "unknown-guide" }
  | { ok: false; reason: "bad-step"; max: number };

export async function saveProgress(
  db: Db,
  userId: string,
  guideId: string,
  step: number,
): Promise<SaveResult> {
  const [{ total }] = await db
    .select({ total: count() })
    .from(steps)
    .where(eq(steps.guideId, guideId));
  if (total === 0) return { ok: false, reason: "unknown-guide" };
  if (!Number.isInteger(step) || step < 1 || step > total)
    return { ok: false, reason: "bad-step", max: total };

  const [row] = await db
    .insert(userProgress)
    .values({ userId, guideId, step })
    .onConflictDoUpdate({
      target: [userProgress.userId, userProgress.guideId],
      set: { step, updatedAt: new Date() },
    })
    .returning();
  return {
    ok: true,
    entry: {
      guideId: row.guideId,
      step: row.step,
      updatedAt: row.updatedAt.toISOString(),
    },
  };
}

export async function listFavorites(db: Db, userId: string): Promise<string[]> {
  const rows = await db
    .select({ guideId: favorites.guideId })
    .from(favorites)
    .where(eq(favorites.userId, userId))
    .orderBy(asc(favorites.createdAt));
  return rows.map((r) => r.guideId);
}

// false means there is no such guide
export async function addFavorite(
  db: Db,
  userId: string,
  guideId: string,
): Promise<boolean> {
  const [guide] = await db
    .select({ id: guides.id })
    .from(guides)
    .where(eq(guides.id, guideId));
  if (!guide) return false;
  await db.insert(favorites).values({ userId, guideId }).onConflictDoNothing();
  return true;
}

export async function removeFavorite(
  db: Db,
  userId: string,
  guideId: string,
): Promise<void> {
  await db
    .delete(favorites)
    .where(and(eq(favorites.userId, userId), eq(favorites.guideId, guideId)));
}
