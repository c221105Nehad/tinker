import type { Guide } from '../types'
import { chairGuide } from './chair'
import { laptopGuide } from './laptop'
import { bikeGuide } from './bike'

export const guides: Guide[] = [chairGuide, laptopGuide, bikeGuide]

export function getGuide(id: string): Guide | undefined {
  return guides.find((g) => g.id === id)
}