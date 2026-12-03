import { useEffect } from 'react'
import type { ThreeEvent } from '@react-three/fiber'
import { useGLTF } from '@react-three/drei'
import type { Material, Mesh, MeshStandardMaterial } from 'three'
import { useViewer } from '../../stores/viewerStore'
import { isPartName } from '../../data/types'

type Props = { path: string; onLoaded: () => void }

export function GuideModel({ path, onLoaded }: Props) {
  const { scene } = useGLTF(path)
  const hoveredPart = useViewer((s) => s.hoveredPart)
  const selectedPart = useViewer((s) => s.selectedPart)
  const setHoveredPart = useViewer((s) => s.setHoveredPart)
  const setSelectedPart = useViewer((s) => s.setSelectedPart)
  const activeParts = useViewer((s) => s.guide?.steps[s.currentStep]?.highlight)

  // One-time setup: shadows, a private material per mesh, and transparency
  // so non-active parts can fade
  useEffect(() => {
    scene.traverse((obj) => {
      const mesh = obj as Mesh
      if (!mesh.isMesh) return
      mesh.castShadow = true
      mesh.receiveShadow = true
      const mat = (mesh.material as Material).clone()
      mat.transparent = true
      mesh.material = mat
    })
    onLoaded()
  }, [scene, onLoaded])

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
  }, [scene, hoveredPart, selectedPart, activeParts])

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