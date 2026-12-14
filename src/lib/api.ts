import { parseGuide, parseGuides } from "../data/parse";
import type { Guide } from "../data/types";

export class ApiError extends Error {
  readonly status: number | undefined;

  constructor(message: string, status?: number) {
    super(message);
    this.name = "ApiError";
    this.status = status;
  }
}

type Result = { status: 200 | 404; body: unknown };

async function getJson(path: string, signal?: AbortSignal): Promise<Result> {
  let response: Response;
  try {
    response = await fetch(path, {
      signal,
      headers: { Accept: "application/json" },
    });
  } catch (error) {
    if (signal?.aborted) throw error; // the page moved on, not a real failure
    throw new ApiError(
      "Could not reach the server. Check your connection and try again.",
    );
  }

  if (response.status === 404) return { status: 404, body: null };
  if (!response.ok)
    throw new ApiError(
      "The server had a problem. Please try again.",
      response.status,
    );

  try {
    return { status: 200, body: await response.json() };
  } catch {
    throw new ApiError(
      "The server sent something unreadable.",
      response.status,
    );
  }
}

// Never trust the network: whatever comes back is checked before the app sees it
function checked<T>(parse: () => T): T {
  try {
    return parse();
  } catch (error) {
    console.error(error);
    throw new ApiError("The guide data from the server was not valid.");
  }
}

export async function fetchGuides(signal?: AbortSignal): Promise<Guide[]> {
  const { body } = await getJson("/api/guides", signal);
  return checked(() => parseGuides(body));
}

// Resolves to null when the guide does not exist (so the page can show "not found")
export async function fetchGuide(
  id: string,
  signal?: AbortSignal,
): Promise<Guide | null> {
  const { status, body } = await getJson(
    `/api/guides/${encodeURIComponent(id)}`,
    signal,
  );
  if (status === 404) return null;
  return checked(() => parseGuide(body));
}
