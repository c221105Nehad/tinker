import { mkdirSync, writeFileSync } from 'node:fs'

// ---------------------------------------------------------------
// Generated models for every guide. Part names MUST match PART_NAMES
// in src/data/types.ts. Units are meters. Each part becomes one mesh with one
// material; shapes inside a part can still have their own colors (vertex colors).
// ---------------------------------------------------------------

// box: rounded corners (round), rotation in radians [x, y, z], taper (bottom scale), color
const box = (position, size, opts = {}) => ({ type: 'box', position, size, ...opts })
const cylinder = (position, axis, radius, length, opts = {}) => ({ type: 'cylinder', position, axis, radius, length, ...opts })
const torus = (position, axis, radius, tube, opts = {}) => ({ type: 'torus', position, axis, radius, tube, ...opts })

// A straight tube between two points in the y-z plane (side view), at a given x
const tube = (a, b, thickness, { x = 0, ...opts } = {}) => {
  const dy = b[0] - a[0]
  const dz = b[1] - a[1]
  return box([x, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2], [thickness, Math.hypot(dy, dz), thickness], {
    rotate: [Math.atan2(dz, dy), 0, 0],
    round: thickness * 0.35,
    ...opts,
  })
}

const models = {}

// ---------------------------------------------------------------
// CHAIR. Front faces +z. Left/right as seen by the person sitting on it.
// ---------------------------------------------------------------
{
  const wood = '#b08968'
  const woodMid = '#a47551'
  const woodDark = '#8c6a4a'
  const fabric = '#6c7a89'
  const leg = (x, z) =>
    box([x, 0.215, z], [0.045, 0.43, 0.045], { round: 0.006, taper: 0.7, color: woodDark })

  models.chair = {
    parts: [
      {
        name: 'seat',
        color: wood,
        shapes: [
          box([0, 0.45, 0], [0.45, 0.04, 0.45], { round: 0.01 }),
          box([0, 0.4825, 0], [0.41, 0.025, 0.41], { round: 0.011, color: fabric }),
          box([0, 0.405, 0.19], [0.335, 0.045, 0.02], { round: 0.004, color: woodDark }),
          box([0, 0.405, -0.19], [0.335, 0.045, 0.02], { round: 0.004, color: woodDark }),
          box([0.19, 0.405, 0], [0.02, 0.045, 0.335], { round: 0.004, color: woodDark }),
          box([-0.19, 0.405, 0], [0.02, 0.045, 0.335], { round: 0.004, color: woodDark }),
        ],
      },
      {
        name: 'backrest',
        color: woodMid,
        shapes: [
          box([0, 0.84, -0.21], [0.45, 0.06, 0.03], { round: 0.008 }),
          box([0, 0.495, -0.21], [0.45, 0.05, 0.03], { round: 0.006 }),
          box([0.2, 0.67, -0.21], [0.05, 0.4, 0.03], { round: 0.008 }),
          box([-0.2, 0.67, -0.21], [0.05, 0.4, 0.03], { round: 0.008 }),
          ...[-0.12, -0.04, 0.04, 0.12].map((x) =>
            box([x, 0.665, -0.21], [0.05, 0.29, 0.022], { round: 0.004, color: wood }),
          ),
        ],
      },
      { name: 'leg_front_left', color: woodDark, shapes: [leg(0.19, 0.19)] },
      { name: 'leg_front_right', color: woodDark, shapes: [leg(-0.19, 0.19)] },
      { name: 'leg_back_left', color: woodDark, shapes: [leg(0.19, -0.19)] },
      { name: 'leg_back_right', color: woodDark, shapes: [leg(-0.19, -0.19)] },
    ],
  }
}

// ---------------------------------------------------------------
// LAPTOP. Shown upside down, the way you work on it: lid on the table, bottom cover on top.
// Scaled up about 3x so it fills the viewer like the other models.
// ---------------------------------------------------------------
{
  const fanCenter = [0.3, -0.17] // x, z
  const blades = Array.from({ length: 9 }, (_, k) => {
    const theta = (k / 9) * Math.PI * 2
    return box(
      [fanCenter[0] + 0.0325 * Math.cos(theta), 0.09, fanCenter[1] + 0.0325 * Math.sin(theta)],
      [0.05, 0.024, 0.006],
      { rotate: [0, -theta + 0.35, 0], color: '#868e96' },
    )
  })
  const screws = [
    [0.46, 0.31], [-0.46, 0.31], [0.46, -0.31], [-0.46, -0.31],
    [0, 0.31], [0, -0.31], [0.46, 0], [-0.46, 0],
  ].map(([x, z]) => cylinder([x, 0.1175, z], 'y', 0.012, 0.004, { color: '#212529' }))
  const feet = [
    [0.4, 0.27], [-0.4, 0.27], [0.4, -0.27], [-0.4, -0.27],
  ].map(([x, z]) => cylinder([x, 0.1205, z], 'y', 0.035, 0.008, { color: '#212529' }))
  const vents = Array.from({ length: 6 }, (_, k) =>
    box([0.28, 0.1177, -0.24 + k * 0.026], [0.14, 0.0016, 0.01], { color: '#212529' }),
  )

  models.laptop = {
    parts: [
      {
        name: 'laptop_lid',
        color: '#868e96',
        shapes: [
          box([0, 0.015, 0], [1.0, 0.03, 0.7], { round: 0.01 }),
          cylinder([0.3, 0.03, -0.355], 'x', 0.02, 0.12, { color: '#495057' }),
          cylinder([-0.3, 0.03, -0.355], 'x', 0.02, 0.12, { color: '#495057' }),
        ],
      },
      {
        name: 'laptop_base',
        color: '#adb5bd',
        shapes: [
          box([0, 0.05, 0], [1.0, 0.04, 0.7], { round: 0.012 }),
          box([0, 0.072, 0], [0.92, 0.004, 0.62], { color: '#2f9e44' }), // circuit board
          box([0.02, 0.08, -0.15], [0.09, 0.012, 0.09], { round: 0.003, color: '#343a40' }), // processor
          box([-0.12, 0.078, -0.02], [0.12, 0.008, 0.04], { color: '#2b8a3e' }), // memory stick
          box([-0.16, 0.084, -0.02], [0.025, 0.004, 0.03], { color: '#212529' }),
          box([-0.12, 0.084, -0.02], [0.025, 0.004, 0.03], { color: '#212529' }),
          box([-0.08, 0.084, -0.02], [0.025, 0.004, 0.03], { color: '#212529' }),
          box([0.12, 0.077, -0.02], [0.05, 0.007, 0.05], { color: '#343a40' }),
          cylinder([0.13, 0.086, -0.15], 'x', 0.008, 0.18, { color: '#b87333' }), // heat pipe
          box([0, 0.077, 0.07], [0.05, 0.006, 0.02], { color: '#f8f9fa' }), // battery socket
        ],
      },
      {
        name: 'laptop_battery',
        color: '#3d4a5c',
        shapes: [
          box([0, 0.085, 0.2], [0.6, 0.03, 0.22], { round: 0.006 }),
          box([0, 0.1006, 0.2], [0.36, 0.0012, 0.12], { color: '#f1f3f5' }), // label
          box([0, 0.081, 0.08], [0.03, 0.004, 0.04], { color: '#f08c00' }), // connector cable
        ],
      },
      {
        name: 'laptop_ssd',
        color: '#1c7ed6',
        shapes: [
          box([-0.32, 0.075, -0.15], [0.07, 0.01, 0.25], { round: 0.002 }),
          box([-0.32, 0.0815, -0.2], [0.05, 0.003, 0.05], { color: '#212529' }),
          box([-0.32, 0.0815, -0.12], [0.05, 0.003, 0.06], { color: '#212529' }),
          box([-0.32, 0.075, -0.031], [0.06, 0.006, 0.012], { color: '#fcc419' }), // connector
          cylinder([-0.32, 0.0825, -0.045], 'y', 0.01, 0.005, { color: '#ced4da' }), // retaining screw
        ],
      },
      {
        name: 'laptop_fan',
        color: '#343a40',
        metallic: 0.5,
        shapes: [
          box([fanCenter[0], 0.076, fanCenter[1]], [0.17, 0.004, 0.17]),
          box([fanCenter[0], 0.0895, fanCenter[1] - 0.081], [0.17, 0.031, 0.008]),
          box([fanCenter[0], 0.0895, fanCenter[1] + 0.081], [0.17, 0.031, 0.008]),
          box([fanCenter[0] - 0.081, 0.0895, fanCenter[1]], [0.008, 0.031, 0.154]),
          box([fanCenter[0] + 0.081, 0.0895, fanCenter[1]], [0.008, 0.031, 0.154]),
          ...blades,
          cylinder([fanCenter[0], 0.09, fanCenter[1]], 'y', 0.022, 0.024, { color: '#212529' }),
        ],
      },
      {
        name: 'laptop_bottom_cover',
        color: '#495057',
        shapes: [
          box([0, 0.111, 0], [1.0, 0.012, 0.7], { round: 0.005 }),
          box([-0.2, 0.1177, 0.15], [0.3, 0.0012, 0.12], { color: '#e9ecef' }), // label
          ...screws,
          ...feet,
          ...vents,
        ],
      },
    ],
  }
}

// ---------------------------------------------------------------
// BIKE. Front faces +z. Wheels sit at z = -0.62 (rear) and z = 0.58 (front).
// ---------------------------------------------------------------
{
  const frameColor = '#e8590c'
  const dark = '#212529'
  const steel = '#495057'
  const silver = '#adb5bd'

  const wheel = (z, extras = []) => {
    const spokes = Array.from({ length: 16 }, (_, k) => {
      const theta = (k / 16) * Math.PI * 2
      return box([0, 0.3 + 0.128 * Math.cos(theta), z + 0.128 * Math.sin(theta)], [0.004, 0.196, 0.004], {
        rotate: [theta, 0, 0],
        color: silver,
      })
    })
    return [
      torus([0, 0.3, z], 'x', 0.27, 0.03, { color: dark, segments: 48, tubeSegments: 12 }), // tire
      torus([0, 0.3, z], 'x', 0.238, 0.012, { color: '#ced4da', segments: 48, tubeSegments: 8 }), // rim
      cylinder([0, 0.3, z], 'x', 0.03, 0.09, { color: '#868e96' }), // hub
      cylinder([0, 0.3, z], 'x', 0.008, 0.17, { color: silver }), // axle
      cylinder([0.088, 0.3, z], 'x', 0.016, 0.012, { color: steel }), // axle nuts
      cylinder([-0.088, 0.3, z], 'x', 0.016, 0.012, { color: steel }),
      ...spokes,
      ...extras,
    ]
  }

  const BB = [0.28, -0.2] // bottom bracket (y, z)
  const RA = [0.3, -0.62] // rear axle

  models.bike = {
    parts: [
      {
        name: 'bike_frame',
        color: frameColor,
        shapes: [
          tube(BB, [0.76, -0.3], 0.032), // seat tube
          tube([0.72, -0.292], [0.78, 0.3], 0.035), // top tube
          tube(BB, [0.66, 0.29], 0.045), // down tube
          tube([0.64, 0.3], [0.82, 0.3], 0.05), // head tube
          tube(BB, RA, 0.02, { x: 0.06 }), // chain stays
          tube(BB, RA, 0.02, { x: -0.06 }),
          tube([0.7, -0.285], RA, 0.016, { x: 0.06 }), // seat stays
          tube([0.7, -0.285], RA, 0.016, { x: -0.06 }),
          cylinder([0, 0.28, -0.2], 'x', 0.022, 0.07, { color: steel }), // bottom bracket shell
          cylinder([0.05, 0.28, -0.2], 'x', 0.075, 0.006, { color: steel }), // chainring
          tube(BB, [0.11, -0.17], 0.022, { x: 0.075, color: steel }), // crank arms
          tube(BB, [0.45, -0.23], 0.022, { x: -0.075, color: steel }),
          box([0.12, 0.11, -0.17], [0.09, 0.014, 0.05], { round: 0.004, color: dark }), // pedals
          box([-0.12, 0.45, -0.23], [0.09, 0.014, 0.05], { round: 0.004, color: dark }),
        ],
      },
      {
        name: 'bike_fork',
        color: steel,
        shapes: [
          box([0, 0.61, 0.31], [0.17, 0.03, 0.045], { round: 0.006 }), // crown
          tube([0.6, 0.31], [0.3, 0.58], 0.028, { x: 0.07 }), // legs
          tube([0.6, 0.31], [0.3, 0.58], 0.028, { x: -0.07 }),
          tube([0.6, 0.3], [0.84, 0.3], 0.026, { color: silver }), // steerer
        ],
      },
      {
        name: 'bike_handlebar',
        color: dark,
        shapes: [
          box([0, 0.86, 0.33], [0.045, 0.04, 0.11], { round: 0.008, color: steel }), // stem
          cylinder([0, 0.87, 0.4], 'x', 0.011, 0.52, { color: silver }), // bar
          cylinder([0.235, 0.87, 0.4], 'x', 0.017, 0.1),
          cylinder([-0.235, 0.87, 0.4], 'x', 0.017, 0.1),
          box([0.2, 0.86, 0.45], [0.01, 0.012, 0.09], { color: steel }), // brake levers
          box([-0.2, 0.86, 0.45], [0.01, 0.012, 0.09], { color: steel }),
        ],
      },
      { name: 'bike_front_wheel', color: dark, shapes: wheel(0.58) },
      {
        name: 'bike_rear_wheel',
        color: dark,
        shapes: wheel(-0.62, [cylinder([0.05, 0.3, -0.62], 'x', 0.04, 0.035, { color: '#868e96' })]), // cassette
      },
      {
        name: 'bike_seat',
        color: '#343a40',
        shapes: [
          tube([0.74, -0.295], [0.9, -0.325], 0.028, { color: silver }), // seat post
          box([0, 0.93, -0.36], [0.15, 0.045, 0.18], { round: 0.018 }),
          box([0, 0.93, -0.22], [0.07, 0.04, 0.16], { round: 0.015 }),
        ],
      },
    ],
  }
}

// ---- geometry ----

const rotate3 = ([x, y, z], [rx, ry, rz]) => {
  let [a, b, c] = [x, y, z]
  if (rx) [b, c] = [b * Math.cos(rx) - c * Math.sin(rx), b * Math.sin(rx) + c * Math.cos(rx)]
  if (ry) [a, c] = [a * Math.cos(ry) + c * Math.sin(ry), -a * Math.sin(ry) + c * Math.cos(ry)]
  if (rz) [a, b] = [a * Math.cos(rz) - b * Math.sin(rz), a * Math.sin(rz) + b * Math.cos(rz)]
  return [a, b, c]
}

const toLinear = (c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4)
const hexToLinear = (hex) => [1, 3, 5].map((i) => toLinear(parseInt(hex.slice(i, i + 2), 16) / 255))

// A box face: which axis it faces, and the two axes its grid runs along (u x v points outward)
const boxFaces = [
  { a: 0, s: 1, u: 1, v: 2 },
  { a: 0, s: -1, u: 2, v: 1 },
  { a: 1, s: 1, u: 2, v: 0 },
  { a: 1, s: -1, u: 0, v: 2 },
  { a: 2, s: 1, u: 0, v: 1 },
  { a: 2, s: -1, u: 1, v: 0 },
]

function addBox(g, shape, color) {
  const { position, size, round = 0, segments = 2, rotate = [0, 0, 0], taper = 1 } = shape
  const h = size.map((s) => s / 2)
  const r = round > 0 ? Math.min(round, Math.min(...h) * 0.95) : 0

  // Grid positions along one axis: dense inside the rounded edge zones, one flat span between
  const samples = (half) => {
    if (r === 0) return [-half, half]
    const out = []
    for (let k = 0; k <= segments; k++) out.push(-(half - r) - r * (1 - k / segments))
    for (let k = 0; k <= segments; k++) out.push(half - r + r * (k / segments))
    return out
  }

  for (const { a, s, u, v } of boxFaces) {
    const us = samples(h[u])
    const vs = samples(h[v])
    const base = g.positions.length / 3
    for (let i = 0; i < us.length; i++) {
      for (let j = 0; j < vs.length; j++) {
        const p = [0, 0, 0]
        p[a] = s * h[a]
        p[u] = us[i]
        p[v] = vs[j]

        let pos = p
        let normal = [0, 0, 0]
        normal[a] = s
        if (r > 0) {
          const inner = p.map((val, k) => Math.max(-(h[k] - r), Math.min(h[k] - r, val)))
          const d = p.map((val, k) => val - inner[k])
          const len = Math.hypot(...d)
          normal = d.map((val) => val / len)
          pos = inner.map((val, k) => val + normal[k] * r)
        }

        if (taper !== 1) {
          const f = taper + (1 - taper) * ((pos[1] + h[1]) / (2 * h[1]))
          pos = [pos[0] * f, pos[1], pos[2] * f]
        }
        const world = rotate3(pos, rotate)
        const n = rotate3(normal, rotate)
        g.positions.push(position[0] + world[0], position[1] + world[1], position[2] + world[2])
        g.normals.push(...n)
        g.colors.push(...color)
      }
    }
    for (let i = 0; i < us.length - 1; i++) {
      for (let j = 0; j < vs.length - 1; j++) {
        const A = base + i * vs.length + j
        const B = base + (i + 1) * vs.length + j
        const C = base + (i + 1) * vs.length + j + 1
        const D = base + i * vs.length + j + 1
        g.indices.push(A, B, C, A, C, D)
      }
    }
  }
}

// Shapes are built along z, then the axes are swapped (a cyclic swap keeps the winding correct)
const axisMap = {
  z: ([u, v, w]) => [u, v, w],
  x: ([u, v, w]) => [w, u, v],
  y: ([u, v, w]) => [v, w, u],
}

function addCylinder(g, shape, color) {
  const { position: [px, py, pz], axis, radius, length, segments = 32 } = shape
  const map = axisMap[axis]
  const h = length / 2
  const push = (p, n) => {
    const [x, y, z] = map(p)
    const [nx, ny, nz] = map(n)
    g.positions.push(px + x, py + y, pz + z)
    g.normals.push(nx, ny, nz)
    g.colors.push(...color)
  }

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

function addTorus(g, shape, color) {
  const { position: [px, py, pz], axis, radius, tube: tubeRadius, segments = 48, tubeSegments = 12 } = shape
  const map = axisMap[axis]
  const base = g.positions.length / 3
  for (let i = 0; i <= segments; i++) {
    const a = (i / segments) * Math.PI * 2
    for (let j = 0; j <= tubeSegments; j++) {
      const b = (j / tubeSegments) * Math.PI * 2
      const n = [Math.cos(b) * Math.cos(a), Math.cos(b) * Math.sin(a), Math.sin(b)]
      const p = [radius * Math.cos(a) + tubeRadius * n[0], radius * Math.sin(a) + tubeRadius * n[1], tubeRadius * n[2]]
      const [x, y, z] = map(p)
      const [nx, ny, nz] = map(n)
      g.positions.push(px + x, py + y, pz + z)
      g.normals.push(nx, ny, nz)
      g.colors.push(...color)
    }
  }
  const row = tubeSegments + 1
  for (let i = 0; i < segments; i++) {
    for (let j = 0; j < tubeSegments; j++) {
      const A = base + i * row + j
      const B = base + (i + 1) * row + j
      const C = base + (i + 1) * row + j + 1
      const D = base + i * row + j + 1
      g.indices.push(A, B, C, A, C, D)
    }
  }
}

// ---- GLB writing ----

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
    const g = { positions: [], normals: [], colors: [], indices: [] }
    for (const shape of part.shapes) {
      const color = hexToLinear(shape.color ?? part.color)
      if (shape.type === 'box') addBox(g, shape, color)
      else if (shape.type === 'cylinder') addCylinder(g, shape, color)
      else addTorus(g, shape, color)
    }

    const min = [Infinity, Infinity, Infinity]
    const max = [-Infinity, -Infinity, -Infinity]
    for (let k = 0; k < g.positions.length; k += 3) {
      for (let a = 0; a < 3; a++) {
        min[a] = Math.min(min[a], g.positions[k + a])
        max[a] = Math.max(max[a], g.positions[k + a])
      }
    }

    const vertexCount = g.positions.length / 3
    const wide = vertexCount > 65535
    const posView = addData(new Float32Array(g.positions), 34962)
    const normView = addData(new Float32Array(g.normals), 34962)
    const colView = addData(new Float32Array(g.colors), 34962)
    const idxView = addData(wide ? new Uint32Array(g.indices) : new Uint16Array(g.indices), 34963)

    accessors.push(
      { bufferView: posView, componentType: 5126, count: vertexCount, type: 'VEC3', min, max },
      { bufferView: normView, componentType: 5126, count: vertexCount, type: 'VEC3' },
      { bufferView: colView, componentType: 5126, count: vertexCount, type: 'VEC3' },
      { bufferView: idxView, componentType: wide ? 5125 : 5123, count: g.indices.length, type: 'SCALAR' },
    )
    const a = accessors.length - 4

    materials.push({
      name: `${part.name}_material`,
      pbrMetallicRoughness: {
        baseColorFactor: [1, 1, 1, 1], // the real colors live in the vertex colors
        metallicFactor: part.metallic ?? 0,
        roughnessFactor: part.roughness ?? 0.7,
      },
    })
    meshes.push({
      name: part.name,
      primitives: [{ attributes: { POSITION: a, NORMAL: a + 1, COLOR_0: a + 2 }, indices: a + 3, material: i }],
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