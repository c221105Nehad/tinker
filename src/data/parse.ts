import { CATEGORIES, DIFFICULTIES, isPartName } from "./types";
import type { Guide, PartName, Step, Vec3 } from "./types";
import { validateGuide } from "./validate";

// Turns "whatever the network sent" into a Guide, or throws a message that says where it is wrong.
// TypeScript cannot check data that arrives at runtime, so this is where it gets checked.

type Obj = Record<string, unknown>;

function fail(path: string, expected: string): never {
  throw new Error(`Bad guide data at ${path}: expected ${expected}`);
}

const isObj = (v: unknown): v is Obj =>
  typeof v === "object" && v !== null && !Array.isArray(v);
const obj = (v: unknown, path: string): Obj =>
  isObj(v) ? v : fail(path, "an object");
const str = (v: unknown, path: string): string =>
  typeof v === "string" ? v : fail(path, "a string");
const list = (v: unknown, path: string): unknown[] =>
  Array.isArray(v) ? v : fail(path, "a list");
const num = (v: unknown, path: string): number =>
  typeof v === "number" && Number.isFinite(v) ? v : fail(path, "a number");
const oneOf = <T extends string>(
  v: unknown,
  allowed: readonly T[],
  path: string,
): T =>
  allowed.find((a) => a === v) ?? fail(path, `one of ${allowed.join(", ")}`);
const part = (v: unknown, path: string): PartName =>
  typeof v === "string" && isPartName(v) ? v : fail(path, "a known part name");

function vec3(v: unknown, path: string): Vec3 {
  const items = list(v, path);
  if (items.length !== 3) fail(path, "three numbers");
  return [
    num(items[0], `${path}[0]`),
    num(items[1], `${path}[1]`),
    num(items[2], `${path}[2]`),
  ];
}

function parseStep(raw: unknown, path: string): Step {
  const o = obj(raw, path);
  const step: Step = {
    id: num(o.id, `${path}.id`),
    title: str(o.title, `${path}.title`),
    description: str(o.description, `${path}.description`),
    tools: list(o.tools, `${path}.tools`).map((t, i) =>
      str(t, `${path}.tools[${i}]`),
    ),
    highlight: list(o.highlight, `${path}.highlight`).map((p, i) =>
      part(p, `${path}.highlight[${i}]`),
    ),
    fallbackImage: str(o.fallbackImage, `${path}.fallbackImage`),
  };
  if (o.cameraPosition != null)
    step.cameraPosition = vec3(o.cameraPosition, `${path}.cameraPosition`);
  if (o.cameraTarget != null)
    step.cameraTarget = vec3(o.cameraTarget, `${path}.cameraTarget`);
  return step;
}

export function parseGuide(raw: unknown, path = "guide"): Guide {
  const o = obj(raw, path);
  const overview = obj(o.overview, `${path}.overview`);

  const explode: Guide["explode"] = {};
  for (const [key, value] of Object.entries(
    obj(o.explode, `${path}.explode`),
  )) {
    explode[part(key, `${path}.explode key "${key}"`)] = vec3(
      value,
      `${path}.explode.${key}`,
    );
  }

  const guide: Guide = {
    id: str(o.id, `${path}.id`),
    title: str(o.title, `${path}.title`),
    summary: str(o.summary, `${path}.summary`),
    category: oneOf(o.category, CATEGORIES, `${path}.category`),
    difficulty: oneOf(o.difficulty, DIFFICULTIES, `${path}.difficulty`),
    timeEstimate: str(o.timeEstimate, `${path}.timeEstimate`),
    modelPath: str(o.modelPath, `${path}.modelPath`),
    parts: list(o.parts, `${path}.parts`).map((p, i) =>
      part(p, `${path}.parts[${i}]`),
    ),
    tools: list(o.tools, `${path}.tools`).map((t, i) =>
      str(t, `${path}.tools[${i}]`),
    ),
    overview: {
      position: vec3(overview.position, `${path}.overview.position`),
      target: vec3(overview.target, `${path}.overview.target`),
    },
    explode,
    steps: list(o.steps, `${path}.steps`).map((s, i) =>
      parseStep(s, `${path}.steps[${i}]`),
    ),
  };

  // The shape is right. Now check it makes sense (highlights name real parts, steps count 1, 2, 3...)
  const problems = validateGuide(guide);
  if (problems.length > 0)
    throw new Error(`Inconsistent guide data: ${problems.join("; ")}`);
  return guide;
}

export function parseGuides(raw: unknown): Guide[] {
  return list(raw, "guides").map((g, i) => parseGuide(g, `guides[${i}]`));
}
