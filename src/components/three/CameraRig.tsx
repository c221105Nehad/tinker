import { useEffect, useMemo, useRef } from 'react'
import type { ComponentRef } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import { OrbitControls } from '@react-three/drei'
import { Vector3 } from 'three'
import { useViewer } from '../../stores/viewerStore'
import { DEFAULT_POSITION, DEFAULT_TARGET, prefersReducedMotion } from '../../lib/camera'

export function CameraRig() {
  const controls = useRef<ComponentRef<typeof OrbitControls>>(null)
  const animating = useRef(false)
  const camera = useThree((s) => s.camera)
  const goalPosition = useMemo(() => new Vector3(), [])
  const goalTarget = useMemo(() => new Vector3(), [])

  const step = useViewer((s) => s.guide?.steps[s.currentStep])
  const position = step?.cameraPosition ?? DEFAULT_POSITION
  const target = step?.cameraTarget ?? DEFAULT_TARGET

  useEffect(() => {
    goalPosition.set(...position)
    goalTarget.set(...target)

    if (prefersReducedMotion() && controls.current) {
      camera.position.copy(goalPosition)
      controls.current.target.copy(goalTarget)
      controls.current.update()
      animating.current = false
      return
    }
    animating.current = true
  }, [position, target, camera, goalPosition, goalTarget])

  useFrame((state, delta) => {
    if (!animating.current || !controls.current) return

    const t = 1 - Math.exp(-6 * delta)
    state.camera.position.lerp(goalPosition, t)
    controls.current.target.lerp(goalTarget, t)
    controls.current.update()

    if (state.camera.position.distanceTo(goalPosition) < 0.01) {
      animating.current = false
    }
  })

  return (
    <OrbitControls
      ref={controls}
      makeDefault
      enableDamping
      dampingFactor={0.08}
      target={DEFAULT_TARGET}
      minDistance={1}
      maxDistance={4}
      maxPolarAngle={Math.PI / 2 - 0.05}
      onStart={() => {
        animating.current = false
      }}
    />
  )
}