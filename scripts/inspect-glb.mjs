import { readFileSync } from 'node:fs'

// Usage: node scripts/inspect-glb.mjs <model.glb> [guide-file.ts]
// Checks every mesh name against PART_NAMES in src/data/types.ts and,
// when a guide file is given, against that guide's `parts` list.

const [glbFile, guideFile] = process.argv.slice(2)
if (!glbFile) {
  console.error('Usage: node scripts/inspect-glb.mjs <model.glb> [guide-file.ts]')
  process.exit(1)
}

const quoted = (text) => [...text.matchAll(/'([^']+)'/g)].map((m) => m[1])

const typesSource = readFileSync('src/data/types.ts', 'utf8')
const knownBlock = typesSource.match(/PART_NAMES\s*=\s*\[([\s\S]*?)\]\s*as const/)
if (!knownBlock) {
  console.error('Could not find PART_NAMES in src/data/types.ts')
  process.exit(1)
}
const known = quoted(knownBlock[1])

const buf = readFileSync(glbFile)
if (buf.toString('utf8', 0, 4) !== 'glTF') {
  console.error('Not a GLB file')
  process.exit(1)
}
const jsonLength = buf.readUInt32LE(12)
const json = JSON.parse(buf.toString('utf8', 20, 20 + jsonLength))
const names = (json.nodes ?? []).filter((n) => n.mesh !== undefined).map((n) => n.name)

console.log(`File size: ${(buf.length / 1024).toFixed(1)} KB`)
console.log(`Meshes (${names.length}):`)
names.forEach((n) => console.log(`  ${n}`))

let ok = true
const unknown = names.filter((n) => !known.includes(n))
if (unknown.length) {
  ok = false
  console.log(`NOT in PART_NAMES: ${unknown.join(', ')}`)
}

if (guideFile) {
  const guideSource = readFileSync(guideFile, 'utf8')
  const partsBlock = guideSource.match(/\bparts:\s*\[([\s\S]*?)\]/)
  if (!partsBlock) {
    console.error(`Could not find a parts list in ${guideFile}`)
    process.exit(1)
  }
  const expected = quoted(partsBlock[1])
  const missing = expected.filter((n) => !names.includes(n))
  const extra = names.filter((n) => !expected.includes(n))
  if (missing.length) {
    ok = false
    console.log(`MISSING from model: ${missing.join(', ')}`)
  }
  if (extra.length) {
    ok = false
    console.log(`In model but not in guide: ${extra.join(', ')}`)
  }
}

console.log(ok ? 'OK: all names match.' : 'PROBLEM: see above.')
process.exitCode = ok ? 0 : 1