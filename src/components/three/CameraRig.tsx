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
  const invalidate = useThree((s) => s.invalidate)
  const goalPosition = useMemo(() => new Vector3(), [])
  const goalTarget = useMemo(() => new Vector3(), [])

  const step = useViewer((s) => s.guide?.steps[s.currentStep])
  const overview = useViewer((s) => s.guide?.overview)
  const overviewPosition = overview?.position ?? DEFAULT_POSITION
  const overviewTarget = overview?.target ?? DEFAULT_TARGET
  const position = step?.cameraPosition ?? overviewPosition
  const target = step?.cameraTarget ?? overviewTarget

  // Zoom limits scale with the size of this guide's overview shot
  const distance = useMemo(
    () => new Vector3(...overviewPosition).distanceTo(new Vector3(...overviewTarget)),
    [overviewPosition, overviewTarget],
  )

  useEffect(() => {
    goalPosition.set(...position)
    goalTarget.set(...target)

    if (prefersReducedMotion() && controls.current) {
      camera.position.copy(goalPosition)
      controls.current.target.copy(goalTarget)
      controls.current.update()
      animating.current = false
    } else {
      animating.current = true
    }
    // The scene only draws when asked to, so ask for the frame that starts the move
    invalidate()
  }, [position, target, camera, goalPosition, goalTarget, invalidate])

  useFrame((state, delta) => {
    if (!animating.current || !controls.current) return

    const t = 1 - Math.exp(-6 * delta)
    state.camera.position.lerp(goalPosition, t)
    controls.current.target.lerp(goalTarget, t)
    controls.current.update()

    if (state.camera.position.distanceTo(goalPosition) < 0.01) {
      animating.current = false
    } else {
      state.invalidate() // keep drawing until the move is finished
    }
  })

  return (
    <OrbitControls
      ref={controls}
      makeDefault
      enableDamping
      dampingFactor={0.08}
      target={overviewTarget}
      minDistance={distance * 0.4}
      maxDistance={distance * 1.6}
      maxPolarAngle={Math.PI / 2 - 0.05}
      onStart={() => {
        animating.current = false
      }}
    />
  )
}