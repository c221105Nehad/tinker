import type { PartName } from './types'
import type { Vec3 } from '../lib/camera'

// How far each part slides when the view is fully exploded.
// Offsets are in the model's own axes: +y is up, +z is the front of the chair.
// Parts missing from this list (like the unused screws) stay where they are.
export const EXPLODE_OFFSETS: Partial<Record<PartName, Vec3>> = {
  seat: [0, 0.25, 0],
  backrest: [0, 0.5, -0.25],
  leg_front_left: [0.2, 0, 0.2],
  leg_front_right: [-0.2, 0, 0.2],
  leg_back_left: [0.2, 0, -0.2],
  leg_back_right: [-0.2, 0, -0.2],
}