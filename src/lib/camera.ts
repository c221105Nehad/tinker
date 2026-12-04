import type { Vec3 } from '../data/types'

// Fallback overview, used only when no guide is loaded
export const DEFAULT_POSITION: Vec3 = [1.6, 1.2, 2]
export const DEFAULT_TARGET: Vec3 = [0, 0.43, 0]

export function prefersReducedMotion(): boolean {
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches
}