import { lazy } from 'react'
import { useViewer } from '../stores/viewerStore'

// One dynamic import shared by the lazy component and the preloader,
// so the 3D code is only ever downloaded once.
const loadViewer = () => import('../components/three/ModelViewer')

export const LazyModelViewer = lazy(() =>
  loadViewer().then((module) => ({ default: module.ModelViewer })),
)

// Call this when a visitor shows intent (hover, focus, touch) to warm the cache.
// Skipped for visitors who chose still images, so we never spend their data on 3D.
export function preloadViewer() {
  if (!useViewer.getState().view3d) return
  void loadViewer()
}