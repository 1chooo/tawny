'use client'

import { useEffect, useMemo, useState } from 'react'
import type { WindDirection } from '@/lib/pixel-plant/types'
import { PixelPlantScene } from './pixel-plant-scene'
import { PlantViewControls } from './plant-view-controls'
import { WindControls, type WindPreset } from './wind-controls'

const PLANTS = [
  { kind: 'cherry' as const, seed: 11 },
  { kind: 'bush' as const, seed: 23 },
  { kind: 'maple' as const, seed: 37 },
]

function presetFor(speed: number, gust: number): WindPreset | null {
  if (speed === 35 && gust === 45) return 'breezy'
  if (speed === 100 && gust === 85) return 'storm'
  return null
}

export function PixelPlantPlayground() {
  const plants = useMemo(() => PLANTS, [])
  const [theme, setTheme] = useState<'light' | 'dark'>('light')
  const [view, setView] = useState<'all' | 'one'>('all')
  const [activeIndex, setActiveIndex] = useState(0)
  const [weather, setWeather] = useState(false)
  const [preset, setPreset] = useState<WindPreset | null>('breezy')
  const [direction, setDirection] = useState<WindDirection>(1)
  const [speed, setSpeed] = useState(0)
  const [gust, setGust] = useState(45)
  const [skeleton, setSkeleton] = useState(false)
  const [sound, setSound] = useState(false)
  const [shakes, setShakes] = useState(0)
  const [shed, setShed] = useState(0)
  const [resetNonce, setResetNonce] = useState(0)
  const [reduced, setReduced] = useState(false)
  const dark = theme === 'dark'

  useEffect(() => {
    const media = window.matchMedia('(prefers-reduced-motion: reduce)')
    const apply = () => setReduced(media.matches)
    apply()
    media.addEventListener('change', apply)
    return () => media.removeEventListener('change', apply)
  }, [])

  const applyPreset = (next: WindPreset) => {
    setPreset(next)
    setWeather(true)
    if (next === 'breezy') {
      setSpeed(35)
      setGust(45)
      return
    }
    setSpeed(100)
    setGust(85)
  }

  const toggleWeather = () => {
    setWeather((on) => {
      if (!on && preset === 'breezy') {
        setSpeed(35)
        setGust(45)
      } else if (!on && preset === 'storm') {
        setSpeed(100)
        setGust(85)
      }
      return !on
    })
  }

  return (
    <div
      data-theme={theme}
      className={`min-h-dvh ${dark ? 'bg-[#141311] text-[#f4efe8]' : 'bg-[#f3f1ee] text-[#1c1917]'}`}
    >
      <div className="mx-auto flex w-full max-w-5xl flex-col gap-6 px-4 py-8 sm:px-8">
        <header className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h1 className="text-3xl font-medium tracking-tight">Pixel plants</h1>
            <p className={`mt-1 max-w-xl text-sm ${dark ? 'text-[#b7aea3]' : 'text-[#6f675f]'}`}>
              Tap a branch, or grab one and let it spring back. Enter shakes the selected plant.
              Arrow keys change plants.
            </p>
          </div>
          <div className="flex items-center gap-3">
            <p className={`rounded-full px-4 py-2 text-sm ${dark ? 'bg-[#211f1c]' : 'bg-white'}`}>
              Shaken <strong>{shakes.toLocaleString()}</strong> {shakes === 1 ? 'time' : 'times'}
            </p>
            <button
              type="button"
              className={`min-h-11 rounded-full px-4 text-sm font-medium disabled:cursor-not-allowed disabled:opacity-40 ${
                dark ? 'bg-[#f4efe8] text-[#1c1917]' : 'bg-[#1c1917] text-[#f7f3ee]'
              }`}
              disabled={shed === 0}
              onClick={() => setResetNonce((nonce) => nonce + 1)}
            >
              Grow back
            </button>
            <button
              type="button"
              className={`min-h-11 rounded-full px-4 text-sm font-medium ${dark ? 'bg-[#f4efe8] text-[#1c1917]' : 'bg-[#1c1917] text-[#f7f3ee]'}`}
              onClick={() => setTheme(dark ? 'light' : 'dark')}
              aria-label={dark ? 'Switch to light theme' : 'Switch to dark theme'}
            >
              {dark ? 'Light' : 'Dark'}
            </button>
          </div>
        </header>

        {reduced ? (
          <p className={`text-sm ${dark ? 'text-[#b7aea3]' : 'text-[#6f675f]'}`}>
            Reduced motion is on. The plants stay still until you shake or pull one.
          </p>
        ) : null}

        <div className="relative h-[min(72vh,640px)]">
          <PixelPlantScene
            className="h-full w-full"
            plants={plants}
            view={view}
            activeIndex={activeIndex}
            wind={{
              enabled: weather,
              direction,
              speed: speed / 100,
              gust: gust / 100,
            }}
            showSkeleton={skeleton}
            theme={theme}
            sound={sound}
            resetNonce={resetNonce}
            onShake={() => setShakes((count) => count + 1)}
            onFoliageChange={setShed}
            onActiveIndex={setActiveIndex}
          />
        </div>

        <section
          className={`flex flex-col gap-8 rounded-3xl px-5 py-6 sm:px-8 ${dark ? 'bg-[#211f1c]' : 'bg-white'}`}
        >
          <PlantViewControls
            view={view}
            activeIndex={activeIndex}
            dark={dark}
            onView={setView}
            onActiveIndex={setActiveIndex}
          />
          <WindControls
            enabled={weather}
            preset={preset}
            direction={direction}
            speed={speed}
            gust={gust}
            dark={dark}
            onEnabled={toggleWeather}
            onPreset={applyPreset}
            onDirection={setDirection}
            onSpeed={(value) => {
              setSpeed(value)
              setPreset(presetFor(value, gust))
            }}
            onGust={(value) => {
              setGust(value)
              setPreset(presetFor(speed, value))
            }}
          />
          <div className="flex flex-wrap gap-6">
            <Toggle
              label="Skeleton"
              checked={skeleton}
              dark={dark}
              onChange={setSkeleton}
            />
            <Toggle label="Sound" checked={sound} dark={dark} onChange={setSound} />
          </div>
        </section>
      </div>
    </div>
  )
}

function Toggle({
  label,
  checked,
  dark,
  onChange,
}: {
  label: string
  checked: boolean
  dark: boolean
  onChange: (checked: boolean) => void
}) {
  return (
    <div className="flex items-center gap-3">
      <span className="text-sm font-medium">{label}</span>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        aria-label={label}
        onClick={() => onChange(!checked)}
        className={`relative h-8 w-14 rounded-full transition ${checked ? 'bg-[#3c8f5a]' : dark ? 'bg-[#3a3632]' : 'bg-[#ddd6ce]'}`}
      >
        <span className={`absolute top-1 size-6 rounded-full bg-white transition ${checked ? 'left-7' : 'left-1'}`} />
      </button>
    </div>
  )
}
