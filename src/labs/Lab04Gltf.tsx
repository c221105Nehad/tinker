import { Suspense, useEffect, useState } from 'react'
import { Canvas } from '@react-three/fiber'
import { OrbitControls, useGLTF } from '@react-three/drei'
import { Box3, Vector3 } from 'three'
import type { Mesh } from 'three'
import chairUrl from './assets/SheenChair.glb?url'

type ModelInfo = { meshes: string[]; size: [number, number, number] }

function Chair({ onInfo }: { onInfo: (info: ModelInfo) => void }) {
  const { scene } = useGLTF(chairUrl)

  useEffect(() => {
    const meshes: string[] = []
    scene.traverse((obj) => {
      if ((obj as Mesh).isMesh) {
        meshes.push(obj.name)
        obj.castShadow = true
        obj.receiveShadow = true
      }
    })
    const size = new Box3().setFromObject(scene).getSize(new Vector3())
    console.log('Mesh names:', meshes)
    console.log('Size (x, y, z):', size.toArray())
    onInfo({ meshes, size: [size.x, size.y, size.z] })
  }, [scene, onInfo])

  return <primitive object={scene} />
}

function LoadingBox() {
  return (
    <mesh position={[0, 0.35, 0]}>
      <boxGeometry args={[0.8, 0.7, 0.6]} />
      <meshBasicMaterial color="#0b0b0c" wireframe />
    </mesh>
  )
}

useGLTF.preload(chairUrl)

export default function Lab04Gltf() {
  const [info, setInfo] = useState<ModelInfo | null>(null)

  return (
    <div className="relative h-full">
      <Canvas shadows camera={{ position: [1.4, 1, 1.8], fov: 45 }}>
        <color attach="background" args={['#f7f7f5']} />
        <ambientLight intensity={0.6} />
        <directionalLight position={[3, 5, 2]} intensity={2} castShadow />

        <Suspense fallback={<LoadingBox />}>
          <Chair onInfo={setInfo} />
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

      {info && (
        <div className="absolute left-4 top-4 max-w-xs rounded-xl bg-white/90 p-4 shadow-sm">
          <h2 className="mb-2 text-xs font-semibold uppercase tracking-wider text-ink/60">
            Meshes ({info.meshes.length})
          </h2>
          <ul className="space-y-0.5 font-mono text-xs">
            {info.meshes.map((name) => (
              <li key={name}>{name}</li>
            ))}
          </ul>
          <p className="mt-3 text-xs text-ink/60">
            Size: {info.size.map((v) => v.toFixed(2)).join(' × ')} units
          </p>
        </div>
      )}
    </div>
  )
}