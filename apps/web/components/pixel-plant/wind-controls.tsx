'use client'

import { useEffect, useRef } from 'react'
import { gustLabel, speedLabel } from '@/lib/pixel-plant/animation'
import type { WindDirection } from '@/lib/pixel-plant/types'

export type WindPreset = 'breezy' | 'storm'

type WindControlsProps = {
  enabled: boolean
  preset: WindPreset | null
  direction: WindDirection
  speed: number
  gust: number
  onEnabled: (enabled: boolean) => void
  onPreset: (preset: WindPreset) => void
  onDirection: (direction: WindDirection) => void
  onSpeed: (speed: number) => void
  onGust: (gust: number) => void
  dark: boolean
}

const SOCK = [
  '......88......',
  '......88......',
  '......88......',
  '......88......',
  '.....7887.....',
  '.....7aa7.....',
  '....77aa77....',
  '....7accca....',
  '....7accca....',
  '...77aaaa77...',
  '...7aaccaa7...',
  '....7aaaa7....',
  '....77aa77....',
  '.....7aa7.....',
  '......77......',
]

const INK: Record<string, string> = {
  '7': '#f4efe8',
  '8': '#8d8680',
  a: '#e07a3d',
  c: '#f2c9a0',
}

export function WindControls({
  enabled,
  preset,
  direction,
  speed,
  gust,
  onEnabled,
  onPreset,
  onDirection,
  onSpeed,
  onGust,
  dark,
}: WindControlsProps) {
  const sockRef = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    const canvas = sockRef.current
    const ctx = canvas?.getContext('2d')
    if (!canvas || !ctx) return
    canvas.width = 14
    canvas.height = SOCK.length
    ctx.imageSmoothingEnabled = false
    SOCK.forEach((row, y) => {
      for (let x = 0; x < row.length; x += 1) {
        const color = INK[row[x]]
        if (!color) continue
        ctx.fillStyle = color
        ctx.fillRect(x, y, 1, 1)
      }
    })
  }, [])

  const lean = enabled ? direction * -(14 + speed * 0.68) : 0
  const muted = dark ? 'text-[#b7aea3]' : 'text-[#6f675f]'
  const pill = (active: boolean) =>
    `min-h-11 rounded-full px-4 text-sm font-medium transition ${
      active
        ? dark
          ? 'bg-[#f4efe8] text-[#1c1917]'
          : 'bg-[#1c1917] text-[#f7f3ee]'
        : dark
          ? 'bg-[#2a2724] text-[#f4efe8]'
          : 'bg-[#efeae4] text-[#1c1917]'
    }`

  return (
    <div className="flex flex-col gap-6" aria-label="Wind controls" role="group">
      <div className="flex flex-wrap items-center gap-4">
        <canvas
          ref={sockRef}
          width={14}
          height={16}
          aria-hidden
          className="h-16 w-12 [image-rendering:pixelated]"
          style={{ transform: `rotate(${lean}deg)`, transformOrigin: '50% 18%' }}
        />
        <div className="flex flex-col gap-1">
          <span className={`text-sm ${muted}`}>Weather</span>
          <button
            type="button"
            role="switch"
            aria-checked={enabled}
            onClick={() => onEnabled(!enabled)}
            className={`relative h-8 w-14 rounded-full transition ${enabled ? 'bg-[#3c8f5a]' : dark ? 'bg-[#3a3632]' : 'bg-[#ddd6ce]'}`}
          >
            <span
              className={`absolute top-1 size-6 rounded-full bg-white transition ${enabled ? 'left-7' : 'left-1'}`}
            />
            <span className="sr-only">{enabled ? 'Weather on' : 'Weather off'}</span>
          </button>
        </div>
        <div className="flex gap-2">
          <button type="button" className={pill(preset === 'breezy')} aria-pressed={preset === 'breezy'} onClick={() => onPreset('breezy')}>
            Breezy
          </button>
          <button type="button" className={pill(preset === 'storm')} aria-pressed={preset === 'storm'} onClick={() => onPreset('storm')}>
            Storm
          </button>
        </div>
      </div>

      <div className="grid gap-5 sm:grid-cols-[auto_1fr_1fr] sm:items-end">
        <div role="radiogroup" aria-label="Direction" className="flex flex-col gap-2">
          <span className={`text-sm ${muted}`}>Direction</span>
          <div className={`flex rounded-full p-1 ${dark ? 'bg-[#2a2724]' : 'bg-[#efeae4]'}`}>
            <button
              type="button"
              role="radio"
              aria-checked={direction === -1}
              className={pill(direction === -1)}
              onClick={() => onDirection(-1)}
            >
              Left
            </button>
            <button
              type="button"
              role="radio"
              aria-checked={direction === 1}
              className={pill(direction === 1)}
              onClick={() => onDirection(1)}
            >
              Right
            </button>
          </div>
        </div>
        <Slider
          label="Wind speed"
          valueLabel={speedLabel(speed)}
          value={speed}
          dark={dark}
          onChange={onSpeed}
        />
        <Slider label="Gusts" valueLabel={gustLabel(gust)} value={gust} dark={dark} onChange={onGust} />
      </div>
    </div>
  )
}

function Slider({
  label,
  valueLabel,
  value,
  dark,
  onChange,
}: {
  label: string
  valueLabel: string
  value: number
  dark: boolean
  onChange: (value: number) => void
}) {
  const id = label.toLowerCase().replace(/\s+/g, '-')
  return (
    <label htmlFor={id} className="flex min-w-0 flex-col gap-2">
      <span className="flex items-baseline justify-between gap-3 text-sm">
        <span className={dark ? 'text-[#b7aea3]' : 'text-[#6f675f]'}>{label}</span>
        <span className="font-medium">{valueLabel}</span>
      </span>
      <input
        id={id}
        type="range"
        min={0}
        max={100}
        step={1}
        value={value}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={value}
        aria-valuetext={valueLabel}
        onChange={(event) => onChange(Number(event.target.value))}
        className="h-11 w-full cursor-pointer accent-[#1c1917]"
      />
    </label>
  )
}
