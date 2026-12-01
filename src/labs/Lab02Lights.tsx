import { useRef, useState } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import type { Mesh } from 'three'
import { Button } from '../components/ui/Button'

function SpinningCube() {
  const ref = useRef<Mesh>(null)

  useFrame((_, delta) => {
    if (ref.current) ref.current.rotation.y += delta
  })

  return (
    <mesh ref={ref} position={[0, 0.5, 0]} castShadow>
      <boxGeometry args={[1, 1, 1]} />
      <meshStandardMaterial color="#ff5a1f" />
    </mesh>
  )
}

function Ground() {
  return (
    <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
      <planeGeometry args={[10, 10]} />
      <meshStandardMaterial color="#e9e9e6" />
    </mesh>
  )
}

export default function Lab02Lights() {
  const [ambientOn, setAmbientOn] = useState(true)
  const [sunOn, setSunOn] = useState(true)

  return (
    <div className="relative h-full">
      <Canvas shadows camera={{ position: [3, 2.5, 4], fov: 50 }}>
        <color attach="background" args={['#f7f7f5']} />

        <ambientLight intensity={ambientOn ? 0.4 : 0} />
        <directionalLight
          position={[3, 5, 2]}
          intensity={sunOn ? 2 : 0}
          castShadow
          shadow-mapSize={[1024, 1024]}
        />

        <SpinningCube />
        <Ground />
      </Canvas>

      <div className="absolute left-4 top-4 flex gap-2">
        <Button variant="ghost" className="bg-white/80" onClick={() => setAmbientOn((v) => !v)}>
          Ambient: {ambientOn ? 'on' : 'off'}
        </Button>
        <Button variant="ghost" className="bg-white/80" onClick={() => setSunOn((v) => !v)}>
          Sun: {sunOn ? 'on' : 'off'}
        </Button>
      </div>
    </div>
  )
}