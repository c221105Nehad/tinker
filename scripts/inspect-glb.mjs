import { readFileSync } from 'node:fs'

// Keep in sync with PartName in src/data/types.ts (screws are not used yet)
const expected = [
  'seat',
  'backrest',
  'leg_front_left',
  'leg_front_right',
  'leg_back_left',
  'leg_back_right',
]

const file = process.argv[2]
if (!file) {
  console.error('Usage: node scripts/inspect-glb.mjs <file.glb>')
  process.exit(1)
}

const buf = readFileSync(file)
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

const missing = expected.filter((n) => !names.includes(n))
const extra = names.filter((n) => !expected.includes(n))
console.log(missing.length ? `MISSING: ${missing.join(', ')}` : 'All expected parts found.')
if (extra.length) console.log(`Extra (not in the guide): ${extra.join(', ')}`)