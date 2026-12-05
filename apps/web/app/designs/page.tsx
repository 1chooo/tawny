import { Suspense } from 'react'
import {
  DesignDirectory,
  DesignResults,
} from '@/components/designs/design-directory'
import { DesignPins } from '@/components/designs/design-pins'
import { DesignPostRow } from '@/components/designs/design-post-row'
import { NoiseTexture } from '@tawny/ui/components/noise-texture'
import { designs, pinnedDesigns } from '@/lib/data'

export default function DesignsPage() {
  const rows = designs.map((design) => ({
    id: design.id,
    category: design.category,
    searchText:
      `${design.title} ${design.description} ${design.category} ${design.tags.join(' ')}`.toLowerCase(),
    content: <DesignPostRow design={design} />,
  }))

  return (
    <div className="relative min-h-screen pt-28 pb-24">
      <NoiseTexture opacity={0.025} />

      <div className="relative z-10 mx-auto w-full max-w-340 px-6">
        <DesignPins designs={pinnedDesigns()} />

        <Suspense fallback={<DesignResults rows={rows} />}>
          <DesignDirectory rows={rows} />
        </Suspense>
      </div>
    </div>
  )
}
