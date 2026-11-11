import { clamp, lerp } from './random'
import type { Bone, Wind } from './types'

/**
 * Hand-posed ambient bend. Speed blends a breeze shape into a gale shape.
 * The result is a looping offset, not a physics force.
 */
export function windAmplitude(bone: Bone, wind: Wind) {
  if (!wind.enabled || wind.speed <= 0) return 0
  const speed = clamp(wind.speed, 0, 1)
  const breeze = 0.035 + bone.wind * 0.11
  const gale = 0.09 + bone.wind * 0.34
  return lerp(breeze, gale, speed) * (0.45 + speed * 0.55)
}

export function windOffset(bone: Bone, time: number, wind: Wind, reducedMotion: boolean) {
  if (reducedMotion) return 0
  const amplitude = windAmplitude(bone, wind)
  if (amplitude <= 0) return 0
  const speed = clamp(wind.speed, 0, 1)
  const gust = clamp(wind.gust, 0, 1)
  const rate = 0.72 + speed * 0.85
  const t = time * rate
  const sway =
    Math.sin(t * Math.PI * 2 * 0.16 + bone.phase) * 0.74 +
    Math.sin(t * Math.PI * 2 * 0.31 + bone.phase * 1.7) * 0.26
  const gustWave = Math.sin(t * Math.PI * 2 * 0.09 + bone.phase * 0.4)
  const gustKick =
    gust *
    Math.max(0, gustWave) *
    (0.015 + bone.wind * 0.07) *
    Math.sin(t * Math.PI * 2 * 0.47 + bone.phase * 1.3)
  return wind.direction * (amplitude * sway + gustKick)
}

export function speedLabel(speedPercent: number) {
  if (speedPercent <= 5) return 'Calm'
  if (speedPercent <= 40) return 'Breeze'
  if (speedPercent <= 70) return 'Fresh'
  if (speedPercent <= 90) return 'Strong'
  return 'Gale'
}

export function gustLabel(gustPercent: number) {
  if (gustPercent <= 15) return 'Still'
  if (gustPercent <= 50) return 'Light gusts'
  if (gustPercent <= 75) return 'Gusty'
  return 'Wild gusts'
}
