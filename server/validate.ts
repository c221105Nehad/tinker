import { isPartName } from '../src/data/types'
import type { Guide } from '../src/data/types'

const isVec3 = (v: unknown): boolean =>
  Array.isArray(v) && v.length === 3 && v.every((n) => typeof n === 'number' && Number.isFinite(n))

// Returns a list of problems (empty means the guide is fine). TypeScript already checks the
// static data files, but data that arrives later, from a database or a form, can say anything.
export function validateGuide(guide: Guide): string[] {
  const errors: string[] = []
  const at = guide.id

  if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(guide.id)) {
    errors.push(`${at}: id must be lowercase letters, digits, and dashes`)
  }
  for (const part of guide.parts) {
    if (!isPartName(part)) errors.push(`${at}: unknown part "${part}"`)
  }
  if (!isVec3(guide.overview.position) || !isVec3(guide.overview.target)) {
    errors.push(`${at}: overview needs a position and a target, each [x, y, z]`)
  }
  for (const [part, offset] of Object.entries(guide.explode)) {
    if (!guide.parts.some((p) => p === part)) errors.push(`${at}: explode names "${part}", which is not one of the guide's parts`)
    if (!isVec3(offset)) errors.push(`${at}: explode offset for "${part}" must be [x, y, z]`)
  }
  if (guide.steps.length === 0) errors.push(`${at}: needs at least one step`)

  guide.steps.forEach((step, index) => {
    const label = `${at} step ${index + 1}`
    if (step.id !== index + 1) errors.push(`${label}: ids must count 1, 2, 3 in order (found ${step.id})`)
    for (const part of step.highlight) {
      if (!guide.parts.some((p) => p === part)) errors.push(`${label}: highlights "${part}", which is not one of the guide's parts`)
    }
    if ((step.cameraPosition === undefined) !== (step.cameraTarget === undefined)) {
      errors.push(`${label}: give both cameraPosition and cameraTarget, or neither`)
    }
    if (step.cameraPosition && !isVec3(step.cameraPosition)) errors.push(`${label}: cameraPosition must be [x, y, z]`)
    if (step.cameraTarget && !isVec3(step.cameraTarget)) errors.push(`${label}: cameraTarget must be [x, y, z]`)
  })

  return errors
}