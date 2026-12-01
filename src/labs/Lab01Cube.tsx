import { useRef } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import type { Mesh } from 'three'

function SpinningCube() {
  const ref = useRef<Mesh>(null)

  useFrame((_, delta) => {
    if (ref.current) ref.current.rotation.y += delta
  })

  return (
    <mesh ref={ref}>
      <boxGeometry args={[1, 1, 1]} />
      <meshBasicMaterial color="#ff5a1f" />
    </mesh>
  )
}

export default function Lab01Cube() {
  return (
    <Canvas camera={{ position: [3, 2, 4], fov: 50 }}>
      <color attach="background" args={['#f7f7f5']} />
      <SpinningCube />
    </Canvas>
  )
}