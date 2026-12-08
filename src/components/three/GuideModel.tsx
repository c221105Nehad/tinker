import { useEffect, useMemo, useRef } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import type { ThreeEvent } from '@react-three/fiber'
import { useGLTF } from '@react-three/drei'
import type { Material, Mesh, MeshStandardMaterial, Vector3 } from 'three'
import { useViewer } from '../../stores/viewerStore'
import { isPartName } from '../../data/types'
import { prefersReducedMotion } from '../../lib/camera'

type Props = { path: string; onLoaded: () => void }

export function GuideModel({ path, onLoaded }: Props) {
  const { scene: original } = useGLTF(path)
  // Work on our own copy, so moving parts never changes the cached original
  const scene = useMemo(() => original.clone(true), [original])
  const invalidate = useThree((s) => s.invalidate)

  const hoveredPart = useViewer((s) => s.hoveredPart)
  const selectedPart = useViewer((s) => s.selectedPart)
  const setHoveredPart = useViewer((s) => s.setHoveredPart)
  const setSelectedPart = useViewer((s) => s.setSelectedPart)
  const activeParts = useViewer((s) => s.guide?.steps[s.currentStep]?.highlight)
  const mode = useViewer((s) => s.mode)

  const restPositions = useMemo(() => new Map<string, Vector3>(), [])
  const progress = useRef(0) // 0 = assembled, 1 = fully exploded

  // One-time setup: shadows, a private material per mesh, and each part's resting position
  useEffect(() => {
    scene.traverse((obj) => {
      const mesh = obj as Mesh
      if (!mesh.isMesh) return
      mesh.castShadow = true
      mesh.receiveShadow = true
      const mat = (mesh.material as Material).clone()
      mat.transparent = true
      mesh.material = mat
      restPositions.set(mesh.name, mesh.position.clone())
    })
    onLoaded()
    invalidate()
  }, [scene, onLoaded, restPositions, invalidate])

  // Visual state: selected > hovered > active in this step > faded
  useEffect(() => {
    scene.traverse((obj) => {
      const mesh = obj as Mesh
      if (!mesh.isMesh) return
      const mat = mesh.material as MeshStandardMaterial
      const name = obj.name
      const isSelected = name === selectedPart
      const isHovered = name === hoveredPart
      const isActive = !activeParts || (isPartName(name) && activeParts.includes(name))

      mat.emissive.set(
        isSelected ? '#ff5a1f' : isHovered ? '#ffb199' : isActive ? '#ff5a1f' : '#000000',
      )
      mat.emissiveIntensity = isSelected ? 0.6 : isHovered ? 0.35 : isActive ? 0.12 : 0
      mat.opacity = isActive || isHovered || isSelected ? 1 : 0.2
    })
    // We changed materials directly, so React Three Fiber does not know a redraw is needed
    invalidate()
  }, [scene, hoveredPart, selectedPart, activeParts, invalidate])

  // Start drawing when the explode toggle flips
  useEffect(() => {
    invalidate()
  }, [mode, invalidate])

  // Slide parts toward their exploded (or assembled) positions
  useFrame((state, delta) => {
    const { guide, mode } = useViewer.getState()
    const target = mode === 'exploded' ? 1 : 0
    if (!guide || progress.current === target) return

    if (prefersReducedMotion()) {
      progress.current = target
    } else {
      progress.current += (target - progress.current) * (1 - Math.exp(-5 * delta))
      if (Math.abs(target - progress.current) < 0.001) progress.current = target
    }

    const eased = progress.current * progress.current * (3 - 2 * progress.current)
    scene.traverse((obj) => {
      if (!isPartName(obj.name)) return
      const rest = restPositions.get(obj.name)
      const offset = guide.explode[obj.name]
      if (!rest || !offset) return
      obj.position.set(
        rest.x + offset[0] * eased,
        rest.y + offset[1] * eased,
        rest.z + offset[2] * eased,
      )
    })

    if (progress.current !== target) state.invalidate() // keep drawing until it settles
  })

  return (
    <primitive
      object={scene}
      onPointerOver={(e: ThreeEvent<PointerEvent>) => {
        e.stopPropagation()
        if (isPartName(e.object.name)) setHoveredPart(e.object.name)
      }}
      onPointerOut={() => setHoveredPart(null)}
      onClick={(e: ThreeEvent<MouseEvent>) => {
        e.stopPropagation()
        const name = e.object.name
        if (!isPartName(name)) return
        setSelectedPart(selectedPart === name ? null : name)
      }}
    />
  )
}