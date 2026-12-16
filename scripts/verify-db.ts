import assert from "node:assert/strict";
import { config } from "dotenv";
import { guides } from "../src/data/guides";
import { createDb } from "../server/db.js";
import { getAllGuides, getGuideById } from "../server/queries.js";
import { describeTarget } from "../server/target.js";

config({ path: process.env.ENV_FILE ?? ".env.local", quiet: true });

console.log(`Checking database: ${describeTarget()}`);
const db = createDb();

const fromDb = await getAllGuides(db);
assert.deepStrictEqual(fromDb, guides);

const one = await getGuideById(db, "laptop-001");
assert.deepStrictEqual(
  one,
  guides.find((g) => g.id === "laptop-001"),
);
assert.equal(await getGuideById(db, "does-not-exist"), undefined);

console.log(
  `OK: the database returns exactly what src/data/guides contains (${fromDb.length} guides).`,
);
