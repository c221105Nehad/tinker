import { Suspense, useEffect, useState } from 'react'
import { Canvas } from '@react-three/fiber'
import type { ThreeEvent } from '@react-three/fiber'
import { OrbitControls, useCursor, useGLTF } from '@react-three/drei'
import type { Material, Mesh, MeshStandardMaterial } from 'three'
import chairUrl from './assets/SheenChair.glb?url'

const partNames = [
  'SheenChair_fabric',
  'SheenChair_wood',
  'SheenChair_metal',
  'SheenChair_label',
]

type ChairProps = {
  hovered: string | null
  selected: string | null
  onHover: (name: string | null) => void
  onSelect: (name: string, hits: string[]) => void
}

function Chair({ hovered, selected, onHover, onSelect }: ChairProps) {
  const { scene } = useGLTF(chairUrl)

  // Give every mesh its own material copy so highlighting one never affects another
  useEffect(() => {
    scene.traverse((obj) => {
      const mesh = obj as Mesh
      if (!mesh.isMesh) return
      mesh.material = (mesh.material as Material).clone()
      mesh.castShadow = true
      mesh.receiveShadow = true
    })
  }, [scene])

  // Apply highlight colors whenever hover or selection changes
  useEffect(() => {
    scene.traverse((obj) => {
      const mesh = obj as Mesh
      if (!mesh.isMesh) return
      const mat = mesh.material as MeshStandardMaterial
      const isSelected = obj.name === selected
      const isHovered = obj.name === hovered
      mat.emissive.set(isSelected ? '#ff5a1f' : isHovered ? '#ffb199' : '#000000')
      mat.emissiveIntensity = isSelected ? 0.6 : isHovered ? 0.35 : 0
    })
  }, [scene, hovered, selected])

  return (
    <primitive
      object={scene}
      onPointerOver={(e: ThreeEvent<PointerEvent>) => {
        e.stopPropagation()
        onHover(e.object.name)
      }}
      onPointerOut={() => onHover(null)}
      onClick={(e: ThreeEvent<MouseEvent>) => {
        e.stopPropagation()
        onSelect(
          e.object.name,
          e.intersections.map((hit) => hit.object.name),
        )
      }}
    />
  )
}

export default function Lab05Raycast() {
  const [hovered, setHovered] = useState<string | null>(null)
  const [selected, setSelected] = useState<string | null>(null)
  const [hits, setHits] = useState<string[]>([])

  useCursor(hovered !== null)

  const select = (name: string, rayHits: string[]) => {
    setSelected(name)
    setHits(rayHits)
  }

  return (
    <div className="relative h-full">
      <Canvas
        shadows
        camera={{ position: [1.4, 1, 1.8], fov: 45 }}
        onPointerMissed={() => {
          setSelected(null)
          setHits([])
        }}
      >
        <color attach="background" args={['#f7f7f5']} />
        <ambientLight intensity={0.6} />
        <directionalLight position={[3, 5, 2]} intensity={2} castShadow />

        <Suspense fallback={null}>
          <Chair hovered={hovered} selected={selected} onHover={setHovered} onSelect={select} />
        </Suspense>

        <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
          <planeGeometry args={[10, 10]} />
          <shadowMaterial opacity={0.25} />
        </mesh>

        <OrbitControls
          target={[0, 0.35, 0]}
          minDistance={0.8}
          maxDistance={4}
          maxPolarAngle={Math.PI / 2 - 0.05}
        />
      </Canvas>

      <div className="absolute left-4 top-4 w-64 space-y-4 rounded-xl bg-white/90 p-4 shadow-sm">
        <section>
          <h2 className="mb-2 text-xs font-semibold uppercase tracking-wider text-ink/60">
            Parts (DOM list)
          </h2>
          <ul className="space-y-1">
            {partNames.map((name) => (
              <li key={name}>
                <button
                  aria-pressed={selected === name}
                  onClick={() => select(name, [])}
                  onMouseEnter={() => setHovered(name)}
                  onMouseLeave={() => setHovered(null)}
                  className={`w-full rounded-lg px-2 py-1.5 text-left font-mono text-xs ${
                    selected === name ? 'bg-ink text-paper' : 'hover:bg-ink/5'
                  }`}
                >
                  {name}
                </button>
              </li>
            ))}
          </ul>
        </section>

        <section className="text-xs">
          <p>
            <span className="text-ink/60">Hovered:</span> {hovered ?? '—'}
          </p>
          <p>
            <span className="text-ink/60">Selected:</span> {selected ?? '—'}
          </p>
        </section>

        <section>
          <h2 className="mb-1 text-xs font-semibold uppercase tracking-wider text-ink/60">
            Ray hits on last click
          </h2>
          {hits.length === 0 ? (
            <p className="text-xs text-ink/60">Click the chair in 3D.</p>
          ) : (
            <ol className="list-inside list-decimal font-mono text-xs">
              {hits.map((name, i) => (
                <li key={`${name}-${i}`}>{name}</li>
              ))}
            </ol>
          )}
        </section>
      </div>
    </div>
  )
}