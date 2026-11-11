'use client'

import type { PlantKind, SceneView } from '@/lib/pixel-plant/types'

const PLANTS: Array<{ kind: PlantKind; label: string }> = [
  { kind: 'cherry', label: 'Cherry' },
  { kind: 'bush', label: 'Bush' },
  { kind: 'maple', label: 'Maple' },
]

type PlantViewControlsProps = {
  view: SceneView
  activeIndex: number
  dark: boolean
  onView: (view: SceneView) => void
  onActiveIndex: (index: number) => void
}

export function PlantViewControls({
  view,
  activeIndex,
  dark,
  onView,
  onActiveIndex,
}: PlantViewControlsProps) {
  const count = PLANTS.length
  const previous = (activeIndex - 1 + count) % count
  const next = (activeIndex + 1) % count
  const selected = (active: boolean) =>
    `min-h-11 rounded-full px-4 text-sm font-medium ${
      active
        ? dark
          ? 'bg-[#f4efe8] text-[#1c1917]'
          : 'bg-[#1c1917] text-[#f7f3ee]'
        : dark
          ? 'bg-[#2a2724] text-[#f4efe8]'
          : 'bg-[#efeae4] text-[#1c1917]'
    }`

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap gap-2" role="group" aria-label="Plant view">
        <button type="button" className={selected(view === 'all')} aria-pressed={view === 'all'} onClick={() => onView('all')}>
          All plants
        </button>
        <button type="button" className={selected(view === 'one')} aria-pressed={view === 'one'} onClick={() => onView('one')}>
          One at a time
        </button>
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          className={selected(false)}
          onClick={() => {
            onView('one')
            onActiveIndex(previous)
          }}
          aria-label="Previous plant"
        >
          Previous
        </button>
        <div role="group" aria-label="Plants" className="flex flex-wrap gap-2">
          {PLANTS.map((plant, index) => (
            <button
              key={plant.kind}
              type="button"
              className={selected(view === 'one' && index === activeIndex)}
              aria-current={view === 'one' && index === activeIndex ? 'true' : undefined}
              onClick={() => {
                onView('one')
                onActiveIndex(index)
              }}
            >
              {plant.label}
            </button>
          ))}
        </div>
        <button
          type="button"
          className={selected(false)}
          onClick={() => {
            onView('one')
            onActiveIndex(next)
          }}
          aria-label="Next plant"
        >
          Next
        </button>
      </div>
    </div>
  )
}

export function plantLabel(kind: PlantKind) {
  return PLANTS.find((plant) => plant.kind === kind)?.label ?? kind
}
