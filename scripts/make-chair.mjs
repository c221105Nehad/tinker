import { mkdirSync, writeFileSync } from 'node:fs'

// Units are meters. The front of the chair faces +z.
// "Left" and "right" are from the point of view of the person sitting on it.
const parts = [
  { name: 'seat', position: [0, 0.45, 0], size: [0.45, 0.04, 0.45], color: '#b08968' },
  { name: 'backrest', position: [0, 0.67, -0.21], size: [0.45, 0.4, 0.03], color: '#a47551' },
  { name: 'leg_front_left', position: [0.19, 0.215, 0.19], size: [0.04, 0.43, 0.04], color: '#8c6a4a' },
  { name: 'leg_front_right', position: [-0.19, 0.215, 0.19], size: [0.04, 0.43, 0.04], color: '#8c6a4a' },
  { name: 'leg_back_left', position: [0.19, 0.215, -0.19], size: [0.04, 0.43, 0.04], color: '#8c6a4a' },
  { name: 'leg_back_right', position: [-0.19, 0.215, -0.19], size: [0.04, 0.43, 0.04], color: '#8c6a4a' },
]

// Each face of a unit cube: its normal and its 4 corners, counter-clockwise when seen from outside
const faces = [
  { n: [0, 0, 1], v: [[-1, -1, 1], [1, -1, 1], [1, 1, 1], [-1, 1, 1]] },
  { n: [0, 0, -1], v: [[1, -1, -1], [-1, -1, -1], [-1, 1, -1], [1, 1, -1]] },
  { n: [1, 0, 0], v: [[1, -1, 1], [1, -1, -1], [1, 1, -1], [1, 1, 1]] },
  { n: [-1, 0, 0], v: [[-1, -1, -1], [-1, -1, 1], [-1, 1, 1], [-1, 1, -1]] },
  { n: [0, 1, 0], v: [[-1, 1, 1], [1, 1, 1], [1, 1, -1], [-1, 1, -1]] },
  { n: [0, -1, 0], v: [[-1, -1, -1], [1, -1, -1], [1, -1, 1], [-1, -1, 1]] },
]

// glTF colors are linear, hex colors are sRGB
const toLinear = (c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4)
const hexToLinear = (hex) =>
  [1, 3, 5].map((i) => toLinear(parseInt(hex.slice(i, i + 2), 16) / 255))

const chunks = []
const bufferViews = []
const accessors = []
const meshes = []
const materials = []
const nodes = []
let offset = 0

function addData(typedArray, target) {
  const bytes = Buffer.from(typedArray.buffer, typedArray.byteOffset, typedArray.byteLength)
  chunks.push(bytes)
  bufferViews.push({ buffer: 0, byteOffset: offset, byteLength: bytes.length, target })
  offset += bytes.length
  return bufferViews.length - 1
}

parts.forEach((part, i) => {
  const [sx, sy, sz] = part.size.map((s) => s / 2)
  const positions = []
  const normals = []
  const indices = []

  faces.forEach((face, f) => {
    face.v.forEach(([x, y, z]) => {
      positions.push(x * sx, y * sy, z * sz)
      normals.push(...face.n)
    })
    const b = f * 4
    indices.push(b, b + 1, b + 2, b, b + 2, b + 3)
  })

  const posView = addData(new Float32Array(positions), 34962)
  const normView = addData(new Float32Array(normals), 34962)
  const idxView = addData(new Uint16Array(indices), 34963)

  accessors.push(
    { bufferView: posView, componentType: 5126, count: 24, type: 'VEC3', min: [-sx, -sy, -sz], max: [sx, sy, sz] },
    { bufferView: normView, componentType: 5126, count: 24, type: 'VEC3' },
    { bufferView: idxView, componentType: 5123, count: 36, type: 'SCALAR' },
  )
  const a = accessors.length - 3

  materials.push({
    name: `${part.name}_material`,
    pbrMetallicRoughness: {
      baseColorFactor: [...hexToLinear(part.color), 1],
      metallicFactor: 0,
      roughnessFactor: 0.7,
    },
  })
  meshes.push({
    name: part.name,
    primitives: [{ attributes: { POSITION: a, NORMAL: a + 1 }, indices: a + 2, material: i }],
  })
  nodes.push({ name: part.name, mesh: i, translation: part.position })
})

const json = {
  asset: { version: '2.0', generator: 'tinker make-chair.mjs' },
  scene: 0,
  scenes: [{ nodes: [parts.length] }],
  nodes: [...nodes, { name: 'chair', children: parts.map((_, i) => i) }],
  meshes,
  materials,
  accessors,
  bufferViews,
  buffers: [{ byteLength: offset }],
}

const pad = (buf, byte) => {
  const rest = (4 - (buf.length % 4)) % 4
  return Buffer.concat([buf, Buffer.alloc(rest, byte)])
}
const jsonChunk = pad(Buffer.from(JSON.stringify(json)), 0x20)
const binChunk = pad(Buffer.concat(chunks), 0x00)

const header = Buffer.alloc(12)
header.write('glTF', 0, 'ascii')
header.writeUInt32LE(2, 4)
header.writeUInt32LE(12 + 8 + jsonChunk.length + 8 + binChunk.length, 8)

const chunkHeader = (length, type) => {
  const h = Buffer.alloc(8)
  h.writeUInt32LE(length, 0)
  h.write(type, 4, 'ascii')
  return h
}

const glb = Buffer.concat([
  header,
  chunkHeader(jsonChunk.length, 'JSON'),
  jsonChunk,
  chunkHeader(binChunk.length, 'BIN\0'),
  binChunk,
])

const out = 'public/models/chair/chair.glb'
mkdirSync('public/models/chair', { recursive: true })
writeFileSync(out, glb)
console.log(`Wrote ${out} (${(glb.length / 1024).toFixed(1)} KB)`)