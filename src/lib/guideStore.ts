import type { Guide } from "../data/types";
import { fetchGuide, fetchGuides } from "./api";

// A small in-memory cache so moving around the site does not refetch what is already known.
// - Loading the list also fills in every single guide (a click-through from the home page is instant)
// - Several callers asking at once share one request
// - Entries expire after a few minutes, so edits to the database still show up
// - Failures and "not found" are never remembered, so Try again really tries again

const FRESH_FOR_MS = 5 * 60 * 1000;

type Entry<T> = { value: T; savedAt: number };

let allGuides: Entry<Guide[]> | undefined;
const oneGuide = new Map<string, Entry<Guide>>();
const inFlight = new Map<string, Promise<unknown>>();

function fresh<T>(entry: Entry<T> | undefined): T | undefined {
  return entry && Date.now() - entry.savedAt < FRESH_FOR_MS
    ? entry.value
    : undefined;
}

function shared<T>(key: string, start: () => Promise<T>): Promise<T> {
  const running = inFlight.get(key);
  if (running) return running as Promise<T>;
  const promise = start().finally(() => inFlight.delete(key));
  inFlight.set(key, promise);
  return promise;
}

// What is known right now, without waiting. Pages use this to avoid flashing a loading state.
export const peekGuides = (): Guide[] | undefined => fresh(allGuides);
export const peekGuide = (id: string): Guide | undefined =>
  fresh(oneGuide.get(id));

export function loadGuides(): Promise<Guide[]> {
  const known = peekGuides();
  if (known) return Promise.resolve(known);

  return shared("guides", async () => {
    const guides = await fetchGuides();
    const now = Date.now();
    allGuides = { value: guides, savedAt: now };
    for (const guide of guides)
      oneGuide.set(guide.id, { value: guide, savedAt: now });
    return guides;
  });
}

export function loadGuide(id: string): Promise<Guide | null> {
  const known = peekGuide(id);
  if (known) return Promise.resolve(known);

  return shared(`guide:${id}`, async () => {
    const guide = await fetchGuide(id);
    if (guide) oneGuide.set(id, { value: guide, savedAt: Date.now() });
    return guide;
  });
}

export function clearGuideCache(): void {
  allGuides = undefined;
  oneGuide.clear();
}
