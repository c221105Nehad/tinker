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

  // One-time setup: shadows, and a private material per mesh
  // so highlighting one part never affects another
  useEffect(() => {
    scene.traverse((obj) => {
      const mesh = obj as Mesh
      if (!mesh.isMesh) return
      mesh.castShadow = true
      mesh.receiveShadow = true
      mesh.material = (mesh.material as Material).clone()
    })
    onLoaded()
  }, [scene, onLoaded])

  // Highlight whenever hover or selection changes
  useEffect(() => {
    scene.traverse((obj) => {
      const mesh = obj as Mesh
      if (!mesh.isMesh) return
      const mat = mesh.material as MeshStandardMaterial
      const isSelected = obj.name === selectedPart
      const isHovered = obj.name === hoveredPart
      mat.emissive.set(isSelected ? '#ff5a1f' : isHovered ? '#ffb199' : '#000000')
      mat.emissiveIntensity = isSelected ? 0.6 : isHovered ? 0.35 : 0
    })
  }, [scene, hoveredPart, selectedPart])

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