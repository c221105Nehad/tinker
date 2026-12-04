import { mkdirSync, writeFileSync } from 'node:fs'

// ---------------------------------------------------------------
// Placeholder models for every guide. Part names MUST match PART_NAMES
// in src/data/types.ts. Units are meters; every model is built at a similar
// size so the same viewer settings work for all of them.
// A part is one mesh made of one or more shapes (boxes and cylinders).
// ---------------------------------------------------------------

const box = (position, size) => ({ type: 'box', position, size })
const cylinder = (position, axis, radius, length) => ({ type: 'cylinder', position, axis, radius, length })

const models = {
  chair: {
    // Front of the chair faces +z. Left/right as seen by the person sitting on it.
    parts: [
      { name: 'seat', color: '#b08968', shapes: [box([0, 0.45, 0], [0.45, 0.04, 0.45])] },
      { name: 'backrest', color: '#a47551', shapes: [box([0, 0.67, -0.21], [0.45, 0.4, 0.03])] },
      { name: 'leg_front_left', color: '#8c6a4a', shapes: [box([0.19, 0.215, 0.19], [0.04, 0.43, 0.04])] },
      { name: 'leg_front_right', color: '#8c6a4a', shapes: [box([-0.19, 0.215, 0.19], [0.04, 0.43, 0.04])] },
      { name: 'leg_back_left', color: '#8c6a4a', shapes: [box([0.19, 0.215, -0.19], [0.04, 0.43, 0.04])] },
      { name: 'leg_back_right', color: '#8c6a4a', shapes: [box([-0.19, 0.215, -0.19], [0.04, 0.43, 0.04])] },
    ],
  },

  laptop: {
    // Shown upside down, the way you work on it: lid on the table, bottom cover on top.
    // Scaled up about 3x so it fills the viewer like the other models.
    parts: [
      { name: 'laptop_lid', color: '#868e96', shapes: [box([0, 0.015, 0], [1.0, 0.03, 0.7])] },
      { name: 'laptop_base', color: '#adb5bd', shapes: [box([0, 0.05, 0], [1.0, 0.04, 0.7])] },
      { name: 'laptop_battery', color: '#2b8a3e', shapes: [box([0, 0.085, 0.2], [0.6, 0.03, 0.22])] },
      { name: 'laptop_ssd', color: '#1c7ed6', shapes: [box([-0.32, 0.075, -0.15], [0.07, 0.01, 0.25])] },
      {
        name: 'laptop_fan',
        color: '#343a40',
        metallic: 0.6,
        shapes: [cylinder([0.3, 0.0875, -0.17], 'y', 0.08, 0.035)],
      },
      { name: 'laptop_bottom_cover', color: '#495057', shapes: [box([0, 0.111, 0], [1.0, 0.012, 0.7])] },
    ],
  },

  bike: {
    // Front of the bike faces +z. Wheels are solid discs to keep the placeholder simple.
    parts: [
      {
        name: 'bike_frame',
        color: '#e8590c',
        shapes: [
          box([0, 0.7, -0.025], [0.04, 0.04, 0.55]), // top tube
          box([0, 0.3, -0.025], [0.04, 0.04, 0.55]), // bottom tube
          box([0, 0.5, -0.3], [0.04, 0.44, 0.04]), // seat tube
          box([0, 0.675, 0.25], [0.045, 0.25, 0.045]), // head tube
          box([0, 0.425, 0.25], [0.04, 0.25, 0.04]), // front down tube
          box([0.07, 0.3, -0.46], [0.025, 0.025, 0.32]), // left chain stay
          box([-0.07, 0.3, -0.46], [0.025, 0.025, 0.32]), // right chain stay
        ],
      },
      {
        name: 'bike_fork',
        color: '#495057',
        shapes: [
          box([0.07, 0.535, 0.58], [0.025, 0.47, 0.025]),
          box([-0.07, 0.535, 0.58], [0.025, 0.47, 0.025]),
          box([0, 0.77, 0.58], [0.19, 0.03, 0.04]),
          box([0, 0.78, 0.415], [0.04, 0.04, 0.33]),
        ],
      },
      {
        name: 'bike_handlebar',
        color: '#212529',
        shapes: [box([0, 0.84, 0.58], [0.03, 0.12, 0.03]), box([0, 0.9, 0.58], [0.5, 0.03, 0.03])],
      },
      { name: 'bike_front_wheel', color: '#212529', shapes: [cylinder([0, 0.3, 0.58], 'x', 0.3, 0.04)] },
      { name: 'bike_rear_wheel', color: '#212529', shapes: [cylinder([0, 0.3, -0.62], 'x', 0.3, 0.04)] },
      {
        name: 'bike_seat',
        color: '#343a40',
        shapes: [box([0, 0.79, -0.3], [0.03, 0.14, 0.03]), box([0, 0.88, -0.32], [0.14, 0.04, 0.28])],
      },
    ],
  },
}

// ---- geometry ----

const boxFaces = [
  { n: [0, 0, 1], v: [[-1, -1, 1], [1, -1, 1], [1, 1, 1], [-1, 1, 1]] },
  { n: [0, 0, -1], v: [[1, -1, -1], [-1, -1, -1], [-1, 1, -1], [1, 1, -1]] },
  { n: [1, 0, 0], v: [[1, -1, 1], [1, -1, -1], [1, 1, -1], [1, 1, 1]] },
  { n: [-1, 0, 0], v: [[-1, -1, -1], [-1, -1, 1], [-1, 1, 1], [-1, 1, -1]] },
  { n: [0, 1, 0], v: [[-1, 1, 1], [1, 1, 1], [1, 1, -1], [-1, 1, -1]] },
  { n: [0, -1, 0], v: [[-1, -1, -1], [1, -1, -1], [1, -1, 1], [-1, -1, 1]] },
]

function addBox(g, { position: [px, py, pz], size: [sx, sy, sz] }) {
  boxFaces.forEach((face) => {
    const base = g.positions.length / 3
    face.v.forEach(([x, y, z]) => {
      g.positions.push(px + (x * sx) / 2, py + (y * sy) / 2, pz + (z * sz) / 2)
      g.normals.push(...face.n)
    })
    g.indices.push(base, base + 1, base + 2, base, base + 2, base + 3)
  })
}

// Build the cylinder along z, then rotate the axes (a cyclic swap keeps the winding correct)
const axisMap = {
  z: ([u, v, w]) => [u, v, w],
  x: ([u, v, w]) => [w, u, v],
  y: ([u, v, w]) => [v, w, u],
}

function addCylinder(g, { position: [px, py, pz], axis, radius, length }) {
  const map = axisMap[axis]
  const segments = 32
  const h = length / 2
  const push = (p, n) => {
    const [x, y, z] = map(p)
    const [nx, ny, nz] = map(n)
    g.positions.push(px + x, py + y, pz + z)
    g.normals.push(nx, ny, nz)
  }

  // side
  for (let i = 0; i < segments; i++) {
    const a0 = (i / segments) * Math.PI * 2
    const a1 = ((i + 1) / segments) * Math.PI * 2
    const c0 = [Math.cos(a0), Math.sin(a0)]
    const c1 = [Math.cos(a1), Math.sin(a1)]
    const base = g.positions.length / 3
    push([radius * c0[0], radius * c0[1], -h], [c0[0], c0[1], 0])
    push([radius * c1[0], radius * c1[1], -h], [c1[0], c1[1], 0])
    push([radius * c1[0], radius * c1[1], h], [c1[0], c1[1], 0])
    push([radius * c0[0], radius * c0[1], h], [c0[0], c0[1], 0])
    g.indices.push(base, base + 1, base + 2, base, base + 2, base + 3)
  }

  // caps
  for (const sign of [1, -1]) {
    const center = g.positions.length / 3
    push([0, 0, sign * h], [0, 0, sign])
    for (let i = 0; i <= segments; i++) {
      const a = (i / segments) * Math.PI * 2
      push([radius * Math.cos(a), radius * Math.sin(a), sign * h], [0, 0, sign])
    }
    for (let i = 0; i < segments; i++) {
      const p0 = center + 1 + i
      const p1 = center + 2 + i
      if (sign === 1) g.indices.push(center, p0, p1)
      else g.indices.push(center, p1, p0)
    }
  }
}

// ---- GLB writing ----

const toLinear = (c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4)
const hexToLinear = (hex) => [1, 3, 5].map((i) => toLinear(parseInt(hex.slice(i, i + 2), 16) / 255))

function buildGlb(model) {
  const chunks = []
  const bufferViews = []
  const accessors = []
  const meshes = []
  const materials = []
  const nodes = []
  let offset = 0

  const addData = (typedArray, target) => {
    const bytes = Buffer.from(typedArray.buffer, typedArray.byteOffset, typedArray.byteLength)
    const padded = Buffer.concat([bytes, Buffer.alloc((4 - (bytes.length % 4)) % 4)])
    chunks.push(padded)
    bufferViews.push({ buffer: 0, byteOffset: offset, byteLength: bytes.length, target })
    offset += padded.length
    return bufferViews.length - 1
  }

  model.parts.forEach((part, i) => {
    const g = { positions: [], normals: [], indices: [] }
    part.shapes.forEach((shape) => (shape.type === 'box' ? addBox(g, shape) : addCylinder(g, shape)))

    const min = [Infinity, Infinity, Infinity]
    const max = [-Infinity, -Infinity, -Infinity]
    for (let k = 0; k < g.positions.length; k += 3) {
      for (let a = 0; a < 3; a++) {
        min[a] = Math.min(min[a], g.positions[k + a])
        max[a] = Math.max(max[a], g.positions[k + a])
      }
    }

    const vertexCount = g.positions.length / 3
    const posView = addData(new Float32Array(g.positions), 34962)
    const normView = addData(new Float32Array(g.normals), 34962)
    const idxView = addData(new Uint16Array(g.indices), 34963)

    accessors.push(
      { bufferView: posView, componentType: 5126, count: vertexCount, type: 'VEC3', min, max },
      { bufferView: normView, componentType: 5126, count: vertexCount, type: 'VEC3' },
      { bufferView: idxView, componentType: 5123, count: g.indices.length, type: 'SCALAR' },
    )
    const a = accessors.length - 3

    materials.push({
      name: `${part.name}_material`,
      pbrMetallicRoughness: {
        baseColorFactor: [...hexToLinear(part.color), 1],
        metallicFactor: part.metallic ?? 0,
        roughnessFactor: 0.7,
      },
    })
    meshes.push({
      name: part.name,
      primitives: [{ attributes: { POSITION: a, NORMAL: a + 1 }, indices: a + 2, material: i }],
    })
    nodes.push({ name: part.name, mesh: i })
  })

  const json = {
    asset: { version: '2.0', generator: 'tinker make-models.mjs' },
    scene: 0,
    scenes: [{ nodes: [model.parts.length] }],
    nodes: [...nodes, { name: 'model', children: model.parts.map((_, i) => i) }],
    meshes,
    materials,
    accessors,
    bufferViews,
    buffers: [{ byteLength: offset }],
  }

  const pad = (buf, byte) => Buffer.concat([buf, Buffer.alloc((4 - (buf.length % 4)) % 4, byte)])
  const jsonChunk = pad(Buffer.from(JSON.stringify(json)), 0x20)
  const binChunk = Buffer.concat(chunks)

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
  return Buffer.concat([header, chunkHeader(jsonChunk.length, 'JSON'), jsonChunk, chunkHeader(binChunk.length, 'BIN\0'), binChunk])
}

for (const [id, model] of Object.entries(models)) {
  const dir = `public/models/${id}`
  mkdirSync(dir, { recursive: true })
  const glb = buildGlb(model)
  writeFileSync(`${dir}/${id}.glb`, glb)
  console.log(`Wrote ${dir}/${id}.glb (${(glb.length / 1024).toFixed(1)} KB, ${model.parts.length} parts)`)
}