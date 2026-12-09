import { readFileSync } from "node:fs";

// Usage: node scripts/inspect-glb.mjs <model.glb> [guide-file.ts]
//
// Checks a model against what the viewer expects:
//   - every mesh name is in PART_NAMES (src/data/types.ts)
//   - with a guide file: the meshes are exactly that guide's `parts`
//   - one material per part (a part with several materials breaks highlighting)
//   - parts are not hidden under a transformed parent
// and reports size, triangles, draw calls, and warns when a budget is exceeded.
// Problems set a failing exit code. Warnings do not.

const [glbFile, guideFile] = process.argv.slice(2);
if (!glbFile) {
  console.error(
    "Usage: node scripts/inspect-glb.mjs <model.glb> [guide-file.ts]",
  );
  process.exit(1);
}

const BUDGET = { bytes: 2 * 1024 * 1024, triangles: 100_000, drawCalls: 100 };

const quoted = (text) => [...text.matchAll(/'([^']+)'/g)].map((m) => m[1]);

const typesSource = readFileSync("src/data/types.ts", "utf8");
const knownBlock = typesSource.match(
  /PART_NAMES\s*=\s*\[([\s\S]*?)\]\s*as const/,
);
if (!knownBlock) {
  console.error("Could not find PART_NAMES in src/data/types.ts");
  process.exit(1);
}
const known = quoted(knownBlock[1]);

const buf = readFileSync(glbFile);
if (buf.toString("utf8", 0, 4) !== "glTF") {
  console.error("Not a GLB file");
  process.exit(1);
}
const jsonLength = buf.readUInt32LE(12);
const json = JSON.parse(buf.toString("utf8", 20, 20 + jsonLength));
const nodes = json.nodes ?? [];
const meshes = json.meshes ?? [];
const accessors = json.accessors ?? [];

const problems = [];
const warnings = [];

// ---- names ----
const partNodes = nodes
  .map((n, i) => ({ n, i }))
  .filter(({ n }) => n.mesh !== undefined);
const names = partNodes.map(({ n }) => n.name);

console.log(`File: ${glbFile}`);
console.log(`Size: ${(buf.length / 1024).toFixed(1)} KB`);
console.log(`Meshes (${names.length}):`);
names.forEach((n) => console.log(`  ${n ?? "(unnamed)"}`));

const unknown = names.filter((n) => !known.includes(n));
if (unknown.length) problems.push(`Not in PART_NAMES: ${unknown.join(", ")}`);

if (guideFile) {
  const guideSource = readFileSync(guideFile, "utf8");
  const partsBlock = guideSource.match(/\bparts:\s*\[([\s\S]*?)\]/);
  if (!partsBlock) {
    console.error(`Could not find a parts list in ${guideFile}`);
    process.exit(1);
  }
  const expected = quoted(partsBlock[1]);
  const missing = expected.filter((n) => !names.includes(n));
  const extra = names.filter((n) => !expected.includes(n));
  if (missing.length)
    problems.push(`Missing from model: ${missing.join(", ")}`);
  if (extra.length)
    problems.push(`In model but not in guide: ${extra.join(", ")}`);
}

// ---- one material per part ----
for (const { n } of partNodes) {
  const prims = meshes[n.mesh]?.primitives ?? [];
  if (prims.length > 1) {
    problems.push(
      `${n.name} has ${prims.length} materials. Give each part one material (or join the pieces) so it can be highlighted as one.`,
    );
  }
}

// ---- parents must not move or scale their parts ----
const parent = new Map();
nodes.forEach((n, i) => (n.children ?? []).forEach((c) => parent.set(c, i)));
const isIdentity = (n) =>
  !n.matrix &&
  (n.translation ?? [0, 0, 0]).every((v) => v === 0) &&
  (n.rotation ?? [0, 0, 0, 1]).every((v, k) => v === [0, 0, 0, 1][k]) &&
  (n.scale ?? [1, 1, 1]).every((v) => v === 1);
for (const { n, i } of partNodes) {
  let p = parent.get(i);
  while (p !== undefined) {
    if (!isIdentity(nodes[p])) {
      problems.push(
        `${n.name} sits under a moved, rotated, or scaled parent (${nodes[p].name ?? "unnamed"}). Apply transforms and keep parts directly under the root.`,
      );
      break;
    }
    p = parent.get(p);
  }
}

// ---- stats ----
let triangles = 0;
let drawCalls = 0;
const materialsUsed = new Set();
for (const { n } of partNodes) {
  for (const prim of meshes[n.mesh]?.primitives ?? []) {
    drawCalls++;
    if (prim.material !== undefined) materialsUsed.add(prim.material);
    const count =
      prim.indices !== undefined
        ? accessors[prim.indices].count
        : accessors[prim.attributes.POSITION].count;
    triangles += Math.floor(count / 3);
  }
}

// approximate bounding box: accessor min/max with each part's translation and scale
const lo = [Infinity, Infinity, Infinity];
const hi = [-Infinity, -Infinity, -Infinity];
let boxIsApprox = false;
for (const { n } of partNodes) {
  const t = n.translation ?? [0, 0, 0];
  const s = n.scale ?? [1, 1, 1];
  if (n.rotation || n.matrix) boxIsApprox = true;
  for (const prim of meshes[n.mesh]?.primitives ?? []) {
    const a = accessors[prim.attributes.POSITION];
    if (!a?.min || !a?.max) continue;
    // Compressed models store positions as small integers; "normalized" ones map to -1..1
    const range =
      { 5120: 127, 5121: 255, 5122: 32767, 5123: 65535 }[a.componentType] ?? 1;
    const unit = a.normalized ? 1 / range : 1;
    for (let k = 0; k < 3; k++) {
      const v1 =
        Math.max(a.min[k] * unit, a.normalized ? -1 : -Infinity) * s[k] + t[k];
      const v2 =
        Math.min(a.max[k] * unit, a.normalized ? 1 : Infinity) * s[k] + t[k];
      lo[k] = Math.min(lo[k], v1, v2);
      hi[k] = Math.max(hi[k], v1, v2);
    }
  }
}

console.log(`Triangles: ${triangles.toLocaleString()}`);
console.log(`Draw calls (one per mesh and material): ${drawCalls}`);
console.log(
  `Materials: ${materialsUsed.size}, textures: ${(json.textures ?? []).length}`,
);
const ext = json.extensionsUsed ?? [];
if (ext.length) console.log(`Extensions: ${ext.join(", ")}`);

if (Number.isFinite(lo[0])) {
  const size = hi.map((v, k) => v - lo[k]);
  console.log(
    `Size (x, y, z): ${size.map((v) => v.toFixed(2)).join(" × ")} m, lowest point y = ${lo[1].toFixed(2)}${boxIsApprox ? " (approximate: some parts are rotated)" : ""}`,
  );
  const biggest = Math.max(...size);
  if (!boxIsApprox) {
    if (biggest < 0.3 || biggest > 3) {
      warnings.push(
        `Largest dimension is ${biggest.toFixed(2)} m. Check the units: the viewer expects models around 0.5 to 2 m.`,
      );
    }
    if (Math.abs(lo[1]) > 0.02 * Math.max(size[1], 0.01)) {
      warnings.push(
        `The lowest point is at y = ${lo[1].toFixed(2)}, so the model will float or sink. Move it so its base sits at y = 0.`,
      );
    }
  }
}

// ---- budgets ----
if (buf.length > BUDGET.bytes)
  warnings.push(
    `File is over ${BUDGET.bytes / 1024 / 1024} MB. Compress it (see the optimize command).`,
  );
if (triangles > BUDGET.triangles)
  warnings.push(
    `Over ${BUDGET.triangles.toLocaleString()} triangles. Simplify the model.`,
  );
if (drawCalls > BUDGET.drawCalls)
  warnings.push(
    `Over ${BUDGET.drawCalls} draw calls. Join meshes that move together.`,
  );

console.log("");
warnings.forEach((w) => console.log(`WARNING: ${w}`));
problems.forEach((p) => console.log(`PROBLEM: ${p}`));
console.log(
  problems.length
    ? "RESULT: fix the problems above."
    : "RESULT: OK, names and structure match.",
);
process.exitCode = problems.length ? 1 : 0;
