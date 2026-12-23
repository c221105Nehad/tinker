import type { AuthUser, Authenticate } from "./auth.js";
import type { Db } from "./db.js";
import { getAllGuides, getGuideById } from "./queries.js";
import {
  addFavorite,
  listFavorites,
  listProgress,
  removeFavorite,
  saveProgress,
} from "./userData.js";

type Deps = { getDb: () => Db; getAuthenticate: () => Authenticate };

const ID_PATTERN = /^[a-z0-9]+(-[a-z0-9]+)*$/;
const MAX_BODY_BYTES = 1024;

// Guides change rarely, so let Vercel's CDN keep a copy for a minute and serve a slightly old
// copy while it fetches a fresh one. Errors are never cached.
const CACHEABLE = "public, max-age=0, s-maxage=60, stale-while-revalidate=300";
// Answers about a signed-in visitor are personal, so no shared cache may keep them
const PRIVATE = "private, no-store";

// Vercel can hand a rewritten request to the function in either of two shapes: the original
// path (/api/guides/chair-001) or just /api with the matched part as a query value
// (/api?path=guides/chair-001). Accept both so the handler does not depend on which one it gets.
function routeOf(url: URL): string {
  const path = url.pathname.replace(/\/+$/, "");
  if (path === "/api") {
    const rest = url.searchParams.get("path");
    return rest ? `/api/${rest.replace(/^\/+|\/+$/g, "")}` : "/api";
  }
  return path;
}

function json(
  body: unknown,
  status = 200,
  cache = status === 200 ? CACHEABLE : "no-store",
): Response {
  return Response.json(body, { status, headers: { "Cache-Control": cache } });
}

const personal = (body: unknown, status = 200) => json(body, status, PRIVATE);

type Context = { request: Request; params: Record<string, string>; deps: Deps };
type Route = {
  method: "GET" | "PUT" | "DELETE";
  pattern: RegExp;
  handle: (ctx: Context) => Promise<Response>;
};

// Personal routes call this first. The user's id comes from the verified token and from nowhere else.
async function requireUser(ctx: Context): Promise<AuthUser | Response> {
  const result = await ctx.deps.getAuthenticate()(ctx.request);
  if (result.ok) return result.user;
  if (result.reason === "unavailable")
    return personal({ error: "Sign-in is temporarily unavailable" }, 503);
  return Response.json(
    { error: "Sign in required" },
    {
      status: 401,
      headers: { "Cache-Control": PRIVATE, "WWW-Authenticate": "Bearer" },
    },
  );
}

// Reads a small JSON object body, or explains why it cannot
async function readJson(
  request: Request,
): Promise<
  | { ok: true; body: Record<string, unknown> }
  | { ok: false; response: Response }
> {
  if (
    !(request.headers.get("content-type") ?? "")
      .toLowerCase()
      .startsWith("application/json")
  ) {
    return {
      ok: false,
      response: personal(
        { error: "Send JSON with Content-Type: application/json" },
        415,
      ),
    };
  }
  const declared = Number(request.headers.get("content-length") ?? 0);
  const text = declared > MAX_BODY_BYTES ? "" : await request.text();
  if (declared > MAX_BODY_BYTES || text.length > MAX_BODY_BYTES) {
    return {
      ok: false,
      response: personal({ error: "That request is too large" }, 413),
    };
  }
  try {
    const parsed: unknown = JSON.parse(text);
    if (typeof parsed !== "object" || parsed === null || Array.isArray(parsed))
      throw new Error("not an object");
    return { ok: true, body: parsed as Record<string, unknown> };
  } catch {
    return {
      ok: false,
      response: personal({ error: "The request body is not valid JSON" }, 400),
    };
  }
}

const idParam = (ctx: Context) =>
  ID_PATTERN.test(ctx.params.guideId) ? ctx.params.guideId : null;

const routes: Route[] = [
  {
    method: "GET",
    pattern: /^\/api\/guides$/,
    handle: async ({ deps }) => json(await getAllGuides(deps.getDb())),
  },
  {
    method: "GET",
    pattern: /^\/api\/guides\/(?<guideId>[^/]+)$/,
    handle: async (ctx) => {
      const id = idParam(ctx);
      const guide = id ? await getGuideById(ctx.deps.getDb(), id) : undefined;
      return guide ? json(guide) : json({ error: "Guide not found" }, 404);
    },
  },
  {
    method: "GET",
    pattern: /^\/api\/me$/,
    handle: async (ctx) => {
      const user = await requireUser(ctx);
      return user instanceof Response ? user : personal({ user });
    },
  },
  {
    method: "GET",
    pattern: /^\/api\/me\/progress$/,
    handle: async (ctx) => {
      const user = await requireUser(ctx);
      if (user instanceof Response) return user;
      return personal({
        progress: await listProgress(ctx.deps.getDb(), user.id),
      });
    },
  },
  {
    method: "PUT",
    pattern: /^\/api\/me\/progress\/(?<guideId>[^/]+)$/,
    handle: async (ctx) => {
      const user = await requireUser(ctx);
      if (user instanceof Response) return user;
      const guideId = idParam(ctx);
      if (!guideId) return personal({ error: "Guide not found" }, 404);

      const body = await readJson(ctx.request);
      if (!body.ok) return body.response;
      const step = body.body.step; // any other field in the body, including a user id, is ignored

      const result = await saveProgress(
        ctx.deps.getDb(),
        user.id,
        guideId,
        typeof step === "number" ? step : NaN,
      );
      if (result.ok) return personal({ progress: result.entry });
      if (result.reason === "unknown-guide")
        return personal({ error: "Guide not found" }, 404);
      return personal(
        { error: `step must be a whole number from 1 to ${result.max}` },
        400,
      );
    },
  },
  {
    method: "GET",
    pattern: /^\/api\/me\/favorites$/,
    handle: async (ctx) => {
      const user = await requireUser(ctx);
      if (user instanceof Response) return user;
      return personal({
        favorites: await listFavorites(ctx.deps.getDb(), user.id),
      });
    },
  },
  {
    method: "PUT",
    pattern: /^\/api\/me\/favorites\/(?<guideId>[^/]+)$/,
    handle: async (ctx) => {
      const user = await requireUser(ctx);
      if (user instanceof Response) return user;
      const guideId = idParam(ctx);
      if (
        !guideId ||
        !(await addFavorite(ctx.deps.getDb(), user.id, guideId))
      ) {
        return personal({ error: "Guide not found" }, 404);
      }
      return personal({ guideId, favorite: true });
    },
  },
  {
    method: "DELETE",
    pattern: /^\/api\/me\/favorites\/(?<guideId>[^/]+)$/,
    handle: async (ctx) => {
      const user = await requireUser(ctx);
      if (user instanceof Response) return user;
      const guideId = idParam(ctx);
      if (!guideId) return personal({ error: "Guide not found" }, 404);
      await removeFavorite(ctx.deps.getDb(), user.id, guideId);
      return personal({ guideId, favorite: false }); // removing something that is not there is fine
    },
  },
];

export function createHandler(deps: Deps) {
  return {
    async fetch(request: Request): Promise<Response> {
      const path = routeOf(new URL(request.url));
      const method = request.method === "HEAD" ? "GET" : request.method;

      // Which routes does this path belong to? None: not found. Some, but not this method: not allowed.
      const matches = routes.flatMap((route) => {
        const match = route.pattern.exec(path);
        if (!match) return [];
        const params = Object.fromEntries(
          Object.entries(match.groups ?? {}).map(([key, value]) => [
            key,
            decodeURIComponent(value),
          ]),
        );
        return [{ route, params }];
      });

      if (matches.length === 0) return json({ error: "Not found" }, 404);

      const chosen = matches.find((m) => m.route.method === method);
      if (!chosen) {
        const allowed = matches.map((m) => m.route.method);
        if (allowed.includes("GET")) allowed.push("HEAD" as never);
        return Response.json(
          { error: "Method not allowed" },
          {
            status: 405,
            headers: { Allow: allowed.join(", "), "Cache-Control": "no-store" },
          },
        );
      }

      try {
        return await chosen.route.handle({
          request,
          params: chosen.params,
          deps,
        });
      } catch (error) {
        // Log the details for us, tell the visitor as little as possible
        console.error("API error:", error);
        return json({ error: "Something went wrong" }, 500);
      }
    },
  };
}
