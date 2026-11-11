import type { Particle, PlantKind, Wind } from './types'

export function createPool(max: number): Particle[] {
  return Array.from({ length: Math.max(0, max) }, () => ({
    alive: false,
    x: 0,
    y: 0,
    vx: 0,
    vy: 0,
    rot: 0,
    vr: 0,
    life: 0,
    maxLife: 0,
    kind: 'cherry' as PlantKind,
    variant: 0,
    flutter: 0,
  }))
}

export function aliveCount(pool: Particle[]) {
  let count = 0
  for (const particle of pool) if (particle.alive) count += 1
  return count
}

export function spawnParticle(
  pool: Particle[],
  init: {
    x: number
    y: number
    kind: PlantKind
    variant: number
    wind: Wind
    rng: () => number
    reducedMotion: boolean
  },
) {
  const slot = pool.find((particle) => !particle.alive)
  if (!slot) return false
  const drift = init.wind.enabled ? init.wind.direction * init.wind.speed : 0
  slot.alive = true
  slot.x = init.x + (init.rng() - 0.5) * 3
  slot.y = init.y + (init.rng() - 0.5) * 2
  slot.vx = drift * 22 + (init.rng() - 0.5) * 8
  slot.vy = -10 - init.rng() * 12
  slot.rot = init.rng() * Math.PI * 2
  slot.vr = init.reducedMotion ? 0 : (init.rng() - 0.5) * 7
  slot.life = 3.4 + init.rng() * 1.8
  slot.maxLife = slot.life
  slot.kind = init.kind
  slot.variant = init.variant % 2
  slot.flutter = init.rng() * Math.PI * 2
  return true
}

export function clearParticles(pool: Particle[]) {
  for (const particle of pool) particle.alive = false
}

/** Gravity, wind drift, and a flutter that dies out as the particle settles. */
export function stepParticles(
  pool: Particle[],
  dt: number,
  wind: Wind,
  groundY: number,
  reducedMotion: boolean,
) {
  const step = Math.min(dt, 0.05)
  const drift = wind.enabled ? wind.direction * wind.speed * 18 : 0
  for (const particle of pool) {
    if (!particle.alive) continue
    particle.life -= step
    if (particle.life <= 0 || particle.y > groundY + 8) {
      particle.alive = false
      continue
    }
    const flutter = reducedMotion
      ? 0
      : Math.sin(particle.flutter + (particle.maxLife - particle.life) * 8) * (4 + wind.gust * 6)
    particle.vx += (drift + flutter - particle.vx * 0.35) * step
    particle.vy += 26 * step
    particle.x += particle.vx * step
    particle.y += particle.vy * step
    if (!reducedMotion) particle.rot += particle.vr * step
  }
}
