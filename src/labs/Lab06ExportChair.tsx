import { useRef } from 'react'
import type { RefObject } from 'react'
import { Canvas } from '@react-three/fiber'
import { OrbitControls } from '@react-three/drei'
import type { Group } from 'three'
import { GLTFExporter } from 'three/examples/jsm/exporters/GLTFExporter.js'
import { Button } from '../components/ui/Button'
import type { PartName } from '../data/types'

type Vec3 = [number, number, number]
type Part = { name: PartName; position: Vec3; size: Vec3; color: string }

// Units are meters. Front of the chair faces +z.
// "Left" and "right" are from the point of view of the person sitting on it.
const parts: Part[] = [
  { name: 'seat', position: [0, 0.45, 0], size: [0.45, 0.04, 0.45], color: '#b08968' },
  { name: 'backrest', position: [0, 0.67, -0.21], size: [0.45, 0.4, 0.03], color: '#a47551' },
  { name: 'leg_front_left', position: [0.19, 0.215, 0.19], size: [0.04, 0.43, 0.04], color: '#8c6a4a' },
  { name: 'leg_front_right', position: [-0.19, 0.215, 0.19], size: [0.04, 0.43, 0.04], color: '#8c6a4a' },
  { name: 'leg_back_left', position: [0.19, 0.215, -0.19], size: [0.04, 0.43, 0.04], color: '#8c6a4a' },
  { name: 'leg_back_right', position: [-0.19, 0.215, -0.19], size: [0.04, 0.43, 0.04], color: '#8c6a4a' },
]

function Chair({ groupRef }: { groupRef: RefObject<Group | null> }) {
  return (
    <group ref={groupRef} name="chair">
      {parts.map((p) => (
        <mesh key={p.name} name={p.name} position={p.position} castShadow receiveShadow>
          <boxGeometry args={p.size} />
          <meshStandardMaterial color={p.color} roughness={0.7} />
        </mesh>
      ))}
    </group>
  )
}

export default function Lab06ExportChair() {
  const groupRef = useRef<Group>(null)

  const exportGlb = () => {
    if (!groupRef.current) return
    new GLTFExporter().parse(
      groupRef.current,
      (result) => {
        const blob = new Blob([result as ArrayBuffer], { type: 'model/gltf-binary' })
        const url = URL.createObjectURL(blob)
        const a = document.createElement('a')
        a.href = url
        a.download = 'chair.glb'
        a.click()
        URL.revokeObjectURL(url)
      },
      (error) => console.error('Export failed:', error),
      { binary: true },
    )
  }

  return (
    <div className="relative h-full">
      <Canvas shadows camera={{ position: [1.4, 1, 1.8], fov: 45 }}>
        <color attach="background" args={['#f7f7f5']} />
        <ambientLight intensity={0.6} />
        <directionalLight position={[3, 5, 2]} intensity={2} castShadow />
        <Chair groupRef={groupRef} />
        <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
          <planeGeometry args={[10, 10]} />
          <shadowMaterial opacity={0.25} />
        </mesh>
        <OrbitControls target={[0, 0.35, 0]} maxPolarAngle={Math.PI / 2 - 0.05} />
      </Canvas>

      <div className="absolute left-4 top-4 w-64 space-y-3 rounded-xl bg-white/90 p-4 shadow-sm">
        <Button onClick={exportGlb} className="w-full">
          Download chair.glb
        </Button>
        <p className="text-xs text-ink/60">
          Save it as <span className="font-mono">public/models/chair/chair.glb</span>
        </p>
      </div>
    </div>
  )
}