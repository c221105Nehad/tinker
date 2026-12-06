import { lazy } from 'react'

// One dynamic import shared by the lazy component and the preloader,
// so the 3D code is only ever downloaded once.
const loadViewer = () => import('../components/three/ModelViewer')

export const LazyModelViewer = lazy(() =>
  loadViewer().then((module) => ({ default: module.ModelViewer })),
)

// Call this when a visitor shows intent (hover, focus, touch) to warm the cache
export function preloadViewer() {
  void loadViewer()
}