import { OceanExperience } from '@/components/ocean/ocean-experience'
import { withBasePath } from '@/lib/base-path'

export default function OceanShowcasePage() {
  return (
    <OceanExperience mode="frame" modelBaseUrl={withBasePath('/models/ocean')} />
  )
}
