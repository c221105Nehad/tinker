import type { ProgressEntry } from "../data/userTypes";

// Calls to the visitor's own data. Every call carries a fresh sign-in token; the server decides
// who the visitor is from that token alone, so nothing here ever sends a user id.

export type GetToken = () => Promise<string | null>;

export class UserApiError extends Error {
  readonly status: number | undefined;

  constructor(message: string, status?: number) {
    super(message);
    this.name = "UserApiError";
    this.status = status;
  }
}

async function send(
  getToken: GetToken,
  method: string,
  path: string,
  body?: unknown,
): Promise<unknown> {
  const token = await getToken();
  if (!token) throw new UserApiError("You are signed out.");

  const headers: Record<string, string> = { Authorization: `Bearer ${token}` };
  if (body !== undefined) headers["Content-Type"] = "application/json";

  let response: Response;
  try {
    response = await fetch(path, {
      method,
      headers,
      body: body === undefined ? undefined : JSON.stringify(body),
    });
  } catch {
    throw new UserApiError("Could not reach the server.");
  }
  if (!response.ok)
    throw new UserApiError(
      "The server could not complete that.",
      response.status,
    );

  try {
    return await response.json();
  } catch {
    throw new UserApiError(
      "The server sent something unreadable.",
      response.status,
    );
  }
}

const unexpected = () =>
  new UserApiError("The server sent an answer we did not expect.");

function parseEntry(item: unknown): ProgressEntry {
  const o = item as Record<string, unknown> | null;
  if (
    !o ||
    typeof o.guideId !== "string" ||
    typeof o.updatedAt !== "string" ||
    typeof o.step !== "number" ||
    !Number.isInteger(o.step) ||
    o.step < 1
  )
    throw unexpected();
  return { guideId: o.guideId, step: o.step, updatedAt: o.updatedAt };
}

export async function fetchProgress(
  getToken: GetToken,
): Promise<ProgressEntry[]> {
  const raw = (await send(getToken, "GET", "/api/me/progress")) as {
    progress?: unknown;
  };
  if (!Array.isArray(raw?.progress)) throw unexpected();
  return raw.progress.map(parseEntry);
}

export async function saveProgress(
  getToken: GetToken,
  guideId: string,
  step: number,
): Promise<ProgressEntry> {
  const raw = (await send(
    getToken,
    "PUT",
    `/api/me/progress/${encodeURIComponent(guideId)}`,
    { step },
  )) as { progress?: unknown };
  return parseEntry(raw?.progress);
}

export async function fetchFavorites(getToken: GetToken): Promise<string[]> {
  const raw = (await send(getToken, "GET", "/api/me/favorites")) as {
    favorites?: unknown;
  };
  if (
    !Array.isArray(raw?.favorites) ||
    raw.favorites.some((f) => typeof f !== "string")
  )
    throw unexpected();
  return raw.favorites as string[];
}

export async function setFavorite(
  getToken: GetToken,
  guideId: string,
  favorite: boolean,
): Promise<void> {
  await send(
    getToken,
    favorite ? "PUT" : "DELETE",
    `/api/me/favorites/${encodeURIComponent(guideId)}`,
  );
}
