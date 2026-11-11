'use client'

import { PixelPlant } from './pixel-plant'

/** Drop-in example. Wind speed and gust are 0–1. Sound stays off until you pass it. */
export function PixelPlantExample() {
  return (
    <PixelPlant
      kind="cherry"
      seed={7}
      className="h-[420px] w-full"
      wind={{ enabled: true, direction: 1, speed: 0.35, gust: 0.45 }}
      stiffness={58}
      damping={10}
      leafDensity={1}
      maxParticles={120}
      theme="light"
    />
  )
}
