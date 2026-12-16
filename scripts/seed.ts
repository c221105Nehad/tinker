import { config } from "dotenv";
import { guides } from "../src/data/guides";
import { createDb } from "../server/db.js";
import { seedGuides } from "../server/seed";
import { describeTarget } from "../server/target.js";

config({ path: process.env.ENV_FILE ?? ".env.local", quiet: true });

console.log(`Seeding database: ${describeTarget()}`);
await seedGuides(createDb(), guides);
console.log(
  `Seeded ${guides.length} guides: ${guides.map((g) => g.id).join(", ")}`,
);
