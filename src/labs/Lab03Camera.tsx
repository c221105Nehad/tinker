import { useEffect, useRef, useState } from 'react'
import type { ComponentRef } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import { OrbitControls } from '@react-three/drei'
import { Vector3 } from 'three'
import { Button } from '../components/ui/Button'

type Vec3 = [number, number, number]
type View = { position: Vec3; target: Vec3 }

const views: Record<string, View> = {
  front: { position: [0, 1, 4], target: [0, 0.5, 0] },
  side: { position: [4, 1, 0], target: [0, 0.5, 0] },
  top: { position: [0, 5, 0.01], target: [0, 0, 0] },
}

function CameraRig({ view }: { view: View }) {
  const controls = useRef<ComponentRef<typeof OrbitControls>>(null)
  const animating = useRef(false)
  const goalPosition = useRef(new Vector3())
  const goalTarget = useRef(new Vector3())

  useEffect(() => {
    goalPosition.current.set(...view.position)
    goalTarget.current.set(...view.target)
    animating.current = true
  }, [view])

  useFrame((state, delta) => {
    if (!animating.current || !controls.current) return

    const t = 1 - Math.exp(-6 * delta)
    state.camera.position.lerp(goalPosition.current, t)
    controls.current.target.lerp(goalTarget.current, t)
    controls.current.update()

    if (state.camera.position.distanceTo(goalPosition.current) < 0.01) {
      animating.current = false
    }
  })

  return (
    <OrbitControls
      ref={controls}
      makeDefault
      enableDamping
      dampingFactor={0.08}
      minDistance={2}
      maxDistance={10}
      maxPolarAngle={Math.PI / 2 - 0.05}
      onStart={() => {
        animating.current = false
      }}
    />
  )
}

function Scene() {
  return (
    <>
      <color attach="background" args={['#f7f7f5']} />
      <ambientLight intensity={0.5} />
      <directionalLight position={[3, 5, 2]} intensity={2} castShadow />

      <mesh position={[0, 0.5, 0]} castShadow>
        <boxGeometry args={[1, 1, 1]} />
        <meshStandardMaterial color="#ff5a1f" />
      </mesh>
      <mesh position={[-1.8, 0.4, 0.5]} castShadow>
        <sphereGeometry args={[0.4, 32, 32]} />
        <meshStandardMaterial color="#0b0b0c" />
      </mesh>
      <mesh position={[1.6, 0.6, -0.8]} castShadow>
        <coneGeometry args={[0.4, 1.2, 32]} />
        <meshStandardMaterial color="#6b7280" />
      </mesh>

      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[12, 12]} />
        <meshStandardMaterial color="#e9e9e6" />
      </mesh>

      <axesHelper args={[2]} />
    </>
  )
}

export default function Lab03Camera() {
  const [view, setView] = useState<View>({ ...views.front })

  return (
    <div className="relative h-full">
      <Canvas shadows camera={{ position: views.front.position, fov: 50 }}>
        <Scene />
        <CameraRig view={view} />
      </Canvas>

      <div className="absolute left-4 top-4 flex gap-2">
        {Object.keys(views).map((name) => (
          <Button
            key={name}
            variant="ghost"
            className="bg-white/80 capitalize"
            onClick={() => setView({ ...views[name] })}
          >
            {name}
          </Button>
        ))}
      </div>
    </div>
  )
}