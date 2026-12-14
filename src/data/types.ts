export const PART_NAMES = [
  // chair
  'seat',
  'backrest',
  'leg_front_left',
  'leg_front_right',
  'leg_back_left',
  'leg_back_right',
  // laptop
  'laptop_lid',
  'laptop_base',
  'laptop_battery',
  'laptop_ssd',
  'laptop_fan',
  'laptop_bottom_cover',
  // bike
  'bike_frame',
  'bike_fork',
  'bike_handlebar',
  'bike_front_wheel',
  'bike_rear_wheel',
  'bike_seat',
] as const

export type PartName = (typeof PART_NAMES)[number]

export function isPartName(value: string): value is PartName {
  return (PART_NAMES as readonly string[]).includes(value)
}

export type Vec3 = [number, number, number]

export const DIFFICULTIES = ['easy', 'medium', 'hard'] as const
export type Difficulty = (typeof DIFFICULTIES)[number]

export const CATEGORIES = ['furniture', 'electronics', 'bike', 'appliance'] as const
export type Category = (typeof CATEGORIES)[number]

export type Step = {
  id: number
  title: string
  description: string
  tools: string[]
  highlight: PartName[]
  cameraPosition?: Vec3
  cameraTarget?: Vec3
  fallbackImage: string
}

export type Guide = {
  id: string
  title: string
  summary: string
  category: Category
  difficulty: Difficulty
  timeEstimate: string
  modelPath: string
  parts: PartName[]
  tools: string[]
  overview: { position: Vec3; target: Vec3 }
  explode: Partial<Record<PartName, Vec3>>
  steps: Step[]
}