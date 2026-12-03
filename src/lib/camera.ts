export type Vec3 = [number, number, number]

// The overview shown on step 1, and whenever a step has no camera of its own
export const DEFAULT_POSITION: Vec3 = [1.6, 1.2, 2]
export const DEFAULT_TARGET: Vec3 = [0, 0.43, 0]

export function prefersReducedMotion(): boolean {
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches
}