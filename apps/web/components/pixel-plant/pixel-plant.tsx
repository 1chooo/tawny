'use client'

import type { PixelPlantSceneProps } from './pixel-plant-scene'
import { PixelPlantScene } from './pixel-plant-scene'
import type { PlantKind } from '@/lib/pixel-plant/types'

type PixelPlantProps = Omit<PixelPlantSceneProps, 'plants' | 'view' | 'activeIndex'> & {
  kind: PlantKind
  seed?: number
}

/** One plant, using the same scene, wind, and pointer model as the full grove. */
export function PixelPlant({ kind, seed = 1, ...props }: PixelPlantProps) {
  return <PixelPlantScene plants={[{ kind, seed }]} view="one" activeIndex={0} {...props} />
}
