import { OceanExperience } from '@/components/ocean/ocean-experience'
import { withBasePath } from '@/lib/base-path'

export default function OceanViewPage() {
  return (
    <OceanExperience
      mode="full"
      modelBaseUrl={withBasePath('/models/ocean')}
      smoothScroll
    />
  )
}
