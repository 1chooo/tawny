import type { Metadata } from 'next'
import { PixelPlantPlayground } from '@/components/pixel-plant/playground'

export const metadata: Metadata = {
  title: 'Pixel plants',
  description: 'Shake, pull, and blow through three pixel-art plants.',
}

export default function PixelPlantPage() {
  return <PixelPlantPlayground />
}
