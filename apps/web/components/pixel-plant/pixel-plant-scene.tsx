'use client'

import { useEffect, useId, useRef, useState } from 'react'
import { capDelta } from '@/lib/pixel-plant/random'
import { FIELD_DEFAULTS, PlantField, SCENE_SIZE } from '@/lib/pixel-plant'
import type { FieldConfig, PlantSpec } from '@/lib/pixel-plant/field'
import type { Hit, PlantKind, SceneView, Wind } from '@/lib/pixel-plant/types'
import { plantLabel } from './plant-view-controls'
import { playRustle } from './sound'

const REDUCED = '(prefers-reduced-motion: reduce)'

export type PixelPlantSceneProps = {
  plants?: PlantSpec[]
  view?: SceneView
  activeIndex?: number
  wind?: Wind
  stiffness?: number
  damping?: number
  leafDensity?: number
  maxParticles?: number
  interactive?: boolean
  showSkeleton?: boolean
  theme?: 'light' | 'dark'
  sound?: boolean
  reducedMotion?: boolean
  resetNonce?: number
  className?: string
  onShake?: (hit: Hit & { kind: PlantKind }) => void
  onReset?: () => void
  onFoliageChange?: (shedLeaves: number) => void
  onActiveIndex?: (index: number) => void
}

const DEFAULT_PLANTS: PlantSpec[] = [
  { kind: 'cherry', seed: 11 },
  { kind: 'bush', seed: 23 },
  { kind: 'maple', seed: 37 },
]

const DEFAULT_WIND: Wind = { enabled: false, direction: 1, speed: 0, gust: 0.45 }

export function PixelPlantScene({
  plants = DEFAULT_PLANTS,
  view = 'all',
  activeIndex = 0,
  wind = DEFAULT_WIND,
  stiffness = FIELD_DEFAULTS.stiffness,
  damping = FIELD_DEFAULTS.damping,
  leafDensity = FIELD_DEFAULTS.leafDensity,
  maxParticles = FIELD_DEFAULTS.maxParticles,
  interactive = true,
  showSkeleton = false,
  theme = 'light',
  sound = false,
  reducedMotion = false,
  resetNonce = 0,
  className,
  onShake,
  onReset,
  onFoliageChange,
  onActiveIndex,
}: PixelPlantSceneProps) {
  const hostRef = useRef<HTMLDivElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const fieldRef = useRef<PlantField | null>(null)
  const fitRef = useRef<() => void>(() => {})
  const soundRef = useRef(sound)
  const liveId = useId()
  const [live, setLive] = useState('The plants are ready')
  const [systemReduced, setSystemReduced] = useState(false)
  const reduced = reducedMotion || systemReduced
  const plantsKey = plants.map((plant) => `${plant.kind}:${plant.seed}`).join('|')
  const plantsRef = useRef(plants)
  const callbackRef = useRef({ onShake, onReset, onFoliageChange, onActiveIndex })
  const configRef = useRef<FieldConfig>({
    wind,
    stiffness,
    damping,
    leafDensity,
    showSkeleton,
    reducedMotion: reduced,
    interactive,
    view,
    activeIndex,
  })

  plantsRef.current = plants
  soundRef.current = sound
  callbackRef.current = { onShake, onReset, onFoliageChange, onActiveIndex }
  configRef.current = {
    wind,
    stiffness,
    damping,
    leafDensity,
    showSkeleton,
    reducedMotion: reduced,
    interactive,
    view,
    activeIndex,
  }

  useEffect(() => {
    const media = window.matchMedia(REDUCED)
    const apply = () => setSystemReduced(media.matches)
    apply()
    media.addEventListener('change', apply)
    return () => media.removeEventListener('change', apply)
  }, [])

  useEffect(() => {
    const canvas = canvasRef.current
    const host = hostRef.current
    if (!canvas || !host) return
    const field = new PlantField(plantsRef.current, maxParticles)
    fieldRef.current = field
    const context = canvas.getContext('2d')
    if (!context) return
    context.imageSmoothingEnabled = false

    const fit = () => {
      const size = configRef.current.view === 'one' ? SCENE_SIZE.one : SCENE_SIZE.all
      const rect = host.getBoundingClientRect()
      if (rect.width <= 0 || rect.height <= 0) return
      const fitted = Math.min(rect.width / size.width, rect.height / size.height)
      const scale = fitted >= 1 ? Math.max(1, Math.floor(fitted)) : fitted
      canvas.style.width = `${Math.max(1, Math.round(size.width * scale))}px`
      canvas.style.height = `${Math.max(1, Math.round(size.height * scale))}px`
    }
    fitRef.current = fit

    const size = configRef.current.view === 'one' ? SCENE_SIZE.one : SCENE_SIZE.all
    canvas.width = size.width
    canvas.height = size.height
    let image = new ImageData(size.width, size.height)
    let raf = 0
    let last = performance.now()
    let paused = document.hidden
    let onscreen = true
    let frames = 0
    let workMs = 0
    let shed = -1

    const pointFrom = (event: PointerEvent) => {
      const rect = canvas.getBoundingClientRect()
      return {
        x: rect.width ? ((event.clientX - rect.left) / rect.width) * canvas.width : 0,
        y: rect.height ? ((event.clientY - rect.top) / rect.height) * canvas.height : 0,
      }
    }

    const announceShake = (hit: Hit) => {
      const kind = field.plants[hit.plantIndex]?.kind
      if (!kind) return
      const detail = { ...hit, kind }
      callbackRef.current.onShake?.(detail)
      if (soundRef.current) playRustle()
      setLive(`${plantLabel(kind)} shaken`)
    }

    const tick = (now: number) => {
      raf = requestAnimationFrame(tick)
      if (paused || !onscreen) {
        last = now
        return
      }
      const dt = capDelta(now - last)
      last = now
      const started = performance.now()
      const config = configRef.current
      const nextShed = field.step(dt, config)
      const frame = field.draw(config)
      if (canvas.width !== frame.width || canvas.height !== frame.height) {
        canvas.width = frame.width
        canvas.height = frame.height
        context.imageSmoothingEnabled = false
        image = new ImageData(frame.width, frame.height)
        fit()
      }
      image.data.set(frame.data)
      context.putImageData(image, 0, 0)
      workMs += performance.now() - started
      frames += 1
      if (frames >= 20) {
        canvas.dataset.frameMs = (workMs / frames).toFixed(2)
        frames = 0
        workMs = 0
      }
      if (nextShed !== shed) {
        shed = nextShed
        callbackRef.current.onFoliageChange?.(nextShed)
      }
    }

    const onPointerDown = (event: PointerEvent) => {
      if (!configRef.current.interactive) return
      const point = pointFrom(event)
      const hit = field.pointerDown(point.x, point.y, configRef.current)
      if (!hit) return
      try {
        canvas.setPointerCapture(event.pointerId)
      } catch {
        // Synthetic or already-ended pointers cannot capture. The tap still counts.
      }
      canvas.dataset.over = 'plant'
    }
    const onPointerMove = (event: PointerEvent) => {
      const point = pointFrom(event)
      const over = field.pointerMove(point.x, point.y, configRef.current)
      canvas.dataset.over = over ?? ''
      if (over === 'grab') event.preventDefault()
    }
    const onPointerUp = (event: PointerEvent) => {
      const point = pointFrom(event)
      const hit = field.pointerUp(point.x, point.y, configRef.current)
      canvas.dataset.over = field.hover(point.x, point.y, configRef.current) ?? ''
      if (hit) announceShake(hit)
    }
    const onPointerCancel = () => {
      field.cancelPointer()
      canvas.dataset.over = ''
    }
    const onVisibility = () => {
      paused = document.hidden
      last = performance.now()
    }
    const intersection = new IntersectionObserver(([entry]) => {
      onscreen = entry.isIntersecting
      last = performance.now()
    })
    const resize = new ResizeObserver(() => fit())
    intersection.observe(host)
    resize.observe(host)
    canvas.addEventListener('pointerdown', onPointerDown)
    canvas.addEventListener('pointermove', onPointerMove, { passive: false })
    canvas.addEventListener('pointerup', onPointerUp)
    canvas.addEventListener('pointercancel', onPointerCancel)
    document.addEventListener('visibilitychange', onVisibility)
    raf = requestAnimationFrame(tick)
    fit()

    return () => {
      cancelAnimationFrame(raf)
      intersection.disconnect()
      resize.disconnect()
      canvas.removeEventListener('pointerdown', onPointerDown)
      canvas.removeEventListener('pointermove', onPointerMove)
      canvas.removeEventListener('pointerup', onPointerUp)
      canvas.removeEventListener('pointercancel', onPointerCancel)
      document.removeEventListener('visibilitychange', onVisibility)
      field.cancelPointer()
      for (const particle of field.pool) particle.alive = false
      fieldRef.current = null
    }
  }, [plantsKey, maxParticles])

  useEffect(() => {
    fitRef.current()
  }, [view])

  const resetSeen = useRef(resetNonce)
  useEffect(() => {
    if (resetSeen.current === resetNonce) return
    resetSeen.current = resetNonce
    fieldRef.current?.grow()
    callbackRef.current.onFoliageChange?.(0)
    callbackRef.current.onReset?.()
    setLive('The plants grew back')
  }, [resetNonce])

  const onKeyDown = (event: React.KeyboardEvent<HTMLCanvasElement>) => {
    const field = fieldRef.current
    if (!field || !interactive) return
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault()
      const sign = wind.enabled ? wind.direction : 1
      const hit = field.shakeSelected(configRef.current, sign)
      if (!hit) return
      const kind = field.plants[hit.plantIndex]?.kind
      if (!kind) return
      onShake?.({ ...hit, kind })
      if (sound) playRustle()
      setLive(`${plantLabel(kind)} shaken`)
      return
    }
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return
    event.preventDefault()
    const delta = event.key === 'ArrowRight' ? 1 : -1
    const count = plants.length
    if (view === 'one') {
      onActiveIndex?.((activeIndex + delta + count) % count)
      return
    }
    field.keyboardIndex = (field.keyboardIndex + delta + count) % count
    const kind = field.plants[field.keyboardIndex]?.kind
    if (kind) setLive(`${plantLabel(kind)} selected`)
  }

  return (
    <div ref={hostRef} className={`relative flex items-center justify-center overflow-hidden ${className ?? ''}`} data-theme={theme}>
      <canvas
        ref={canvasRef}
        role="application"
        tabIndex={interactive ? 0 : -1}
        aria-label="Shake a tree or the bush. Drag a branch to bend it."
        aria-describedby={liveId}
        onKeyDown={onKeyDown}
        className={`max-h-full max-w-full touch-manipulation outline-none [image-rendering:pixelated] data-[over=grab]:cursor-grabbing data-[over=plant]:cursor-pointer focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 ${theme === 'dark' ? 'focus-visible:outline-[#f4efe8]' : 'focus-visible:outline-[#1c1917]'}`}
      />
      <p id={liveId} className="sr-only" aria-live="polite">
        {live}
        {reduced ? ' Reduced motion is on.' : ''}
      </p>
    </div>
  )
}
