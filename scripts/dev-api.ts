import { createServer } from "node:http";
import { config } from "dotenv";
import { createDb } from "../server/db.js";
import type { Db } from "../server/db.js";
import { createHandler } from "../server/handler.js";

config({ path: ".env.local", quiet: true });

// Runs the exact same handler Vercel runs, so you can develop without the Vercel CLI.
// Vite forwards /api requests here (see vite.config.ts).
let db: Db | undefined;
const handler = createHandler({ getDb: () => (db ??= createDb()) });

const PORT = 3001;

createServer(async (req, res) => {
  const headers = new Headers();
  for (const [name, value] of Object.entries(req.headers)) {
    if (value !== undefined)
      headers.set(name, Array.isArray(value) ? value.join(", ") : value);
  }

  const response = await handler.fetch(
    new Request(`http://localhost:${PORT}${req.url ?? "/"}`, {
      method: req.method,
      headers,
    }),
  );

  res.writeHead(response.status, Object.fromEntries(response.headers));
  res.end(Buffer.from(await response.arrayBuffer()));
}).listen(PORT, () =>
  console.log(`API running at http://localhost:${PORT}/api/guides`),
);
