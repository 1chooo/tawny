import { describe, expect, it } from 'vitest'
import { windAmplitude, windOffset } from './animation'
import { applyShake, stepSprings } from './interaction'
import { aliveCount, createPool, spawnParticle, stepParticles } from './particles'
import { createPlant, shedLeaves } from './plants'
import { capDelta, mulberry32 } from './random'
import { CALM_WIND, growBack, hitTest, layoutPlants, posePlant } from './simulate'
import type { Wind } from './types'

const breeze: Wind = { enabled: true, direction: 1, speed: 0.35, gust: 0.45 }
const gale: Wind = { enabled: true, direction: 1, speed: 1, gust: 0.85 }

describe('createPlant', () => {
  it('builds the same plant from the same seed', () => {
    const a = createPlant('cherry', 42)
    const b = createPlant('cherry', 42)
    expect(a.bones.map((bone) => [bone.id, bone.phase, bone.length])).toEqual(
      b.bones.map((bone) => [bone.id, bone.phase, bone.length]),
    )
    expect(a.clusters.map((cluster) => [cluster.sprite, cluster.side, cluster.turn])).toEqual(
      b.clusters.map((cluster) => [cluster.sprite, cluster.side, cluster.turn]),
    )
  })

  it('changes only the seeded jitter between seeds', () => {
    const a = createPlant('cherry', 1)
    const b = createPlant('cherry', 2)
    expect(a.bones.map((bone) => bone.id)).toEqual(b.bones.map((bone) => bone.id))
    expect(a.bones.map((bone) => bone.phase)).not.toEqual(b.bones.map((bone) => bone.phase))
  })

  it('keeps each crown in its own patch of ground', () => {
    for (const kind of ['cherry', 'bush', 'maple'] as const) {
      const plant = createPlant(kind, 7)
      const pose = posePlant(plant, 0, CALM_WIND, false)
      for (const joint of pose) {
        expect(Math.abs(joint.x0)).toBeLessThan(78)
        expect(Math.abs(joint.x1)).toBeLessThan(78)
        expect(joint.y1).toBeGreaterThan(-168)
        expect(joint.y1).toBeLessThan(24)
      }
    }
  })
})

describe('wind', () => {
  it('flips when the direction flips', () => {
    const bone = createPlant('maple', 4).bones[8]
    const right = windOffset(bone, 1.4, gale, false)
    const left = windOffset(bone, 1.4, { ...gale, direction: -1 }, false)
    expect(left).toBeCloseTo(-right)
    expect(Math.abs(right)).toBeGreaterThan(0)
  })

  it('bends a gale further than a breeze, and calm not at all', () => {
    const bone = createPlant('cherry', 3).bones.find((item) => item.wind > 0.9)!
    expect(windAmplitude(bone, CALM_WIND)).toBe(0)
    expect(windAmplitude(bone, gale)).toBeGreaterThan(windAmplitude(bone, breeze))
  })

  it('holds still when motion is reduced', () => {
    const bone = createPlant('bush', 3).bones[4]
    expect(windOffset(bone, 2, gale, true)).toBe(0)
  })
})

describe('shakes', () => {
  it('moves outer bones more than the trunk', () => {
    const plant = createPlant('cherry', 5)
    const outerBone = plant.bones.findIndex((bone) => bone.wind > 0.9)
    applyShake(plant, outerBone, 3)
    const trunk = Math.abs(plant.springs[0].velocity)
    const outer = Math.abs(plant.springs[outerBone].velocity)
    expect(outer).toBeGreaterThan(trunk)
    expect(trunk).toBeGreaterThan(0)
  })

  it('adds energy when the same branch is shaken again', () => {
    const plant = createPlant('cherry', 5)
    applyShake(plant, 4, 2)
    const once = plant.springs[4].velocity
    applyShake(plant, 4, 2)
    expect(Math.abs(plant.springs[4].velocity)).toBeGreaterThan(Math.abs(once))
  })

  it('leaves the other plant alone', () => {
    const cherry = createPlant('cherry', 1)
    const bush = createPlant('bush', 1)
    applyShake(cherry, 3, 2)
    expect(bush.springs.every((spring) => spring.velocity === 0)).toBe(true)
  })

  it('settles back toward the rest pose', () => {
    const plant = createPlant('maple', 2)
    plant.springs[6].offset = 0.6
    plant.springs[6].velocity = 0.4
    for (let frame = 0; frame < 240; frame += 1) stepSprings(plant.springs, 1 / 60, 58, 10)
    expect(Math.abs(plant.springs[6].offset)).toBeLessThan(0.02)
  })
})

describe('particles', () => {
  it('never grows past the pool', () => {
    const pool = createPool(4)
    const wind: Wind = breeze
    let spawned = 0
    for (let index = 0; index < 10; index += 1) {
      if (
        spawnParticle(pool, {
          x: 0,
          y: 0,
          kind: 'cherry',
          variant: 0,
          wind,
          rng: mulberry32(index + 1),
          reducedMotion: false,
        })
      ) {
        spawned += 1
      }
    }
    expect(spawned).toBe(4)
    expect(aliveCount(pool)).toBe(4)
  })

  it('drifts with the wind and can be reused after it lands', () => {
    const pool = createPool(1)
    const rng = mulberry32(9)
    spawnParticle(pool, {
      x: 0,
      y: 0,
      kind: 'maple',
      variant: 0,
      wind: { enabled: true, direction: 1, speed: 1, gust: 0.2 },
      rng,
      reducedMotion: true,
    })
    stepParticles(pool, 0.2, { enabled: true, direction: 1, speed: 1, gust: 0.2 }, 400, true)
    expect(pool[0].x).toBeGreaterThan(0)
    pool[0].life = 0
    stepParticles(pool, 0.1, breeze, 400, true)
    expect(pool[0].alive).toBe(false)
    expect(
      spawnParticle(pool, {
        x: 10,
        y: 10,
        kind: 'bush',
        variant: 1,
        wind: { enabled: true, direction: -1, speed: 1, gust: 0 },
        rng: mulberry32(3),
        reducedMotion: true,
      }),
    ).toBe(true)
  })

  it('restores foliage and clears springs when the plant grows back', () => {
    const plant = createPlant('cherry', 8)
    plant.clusters[0].shed = plant.clusters[0].leaves
    plant.clusters[1].shed = 3
    plant.springs[2].offset = 0.4
    plant.springs[2].velocity = 1.2
    plant.springs[2].target = 0.2
    const pool = createPool(2)
    spawnParticle(pool, {
      x: 1,
      y: 1,
      kind: 'cherry',
      variant: 0,
      wind: CALM_WIND,
      rng: mulberry32(1),
      reducedMotion: false,
    })
    growBack(plant)
    for (const spring of plant.springs) {
      spring.offset = 0
      spring.velocity = 0
      spring.target = 0
    }
    pool[0].alive = false
    expect(shedLeaves(plant)).toBe(0)
    expect(plant.clusters.every((cluster) => cluster.shed === 0)).toBe(true)
    expect(plant.springs.every((spring) => spring.offset === 0 && spring.velocity === 0)).toBe(true)
    expect(aliveCount(pool)).toBe(0)
  })
})

describe('hit testing', () => {
  it('finds each crown in the shared scene', () => {
    const plants = [createPlant('cherry', 11), createPlant('bush', 23), createPlant('maple', 37)]
    const poses = plants.map((plant) => posePlant(plant, 0, CALM_WIND, false))
    const placements = layoutPlants(3, 'all', 0)
    const boxes = placements.map((placement) => {
      let minX = Infinity
      let maxX = -Infinity
      let minY = Infinity
      let maxY = -Infinity
      let found = 0
      for (let y = placement.originY - 170; y < placement.originY + 10; y += 3) {
        for (let x = placement.originX - 90; x < placement.originX + 90; x += 3) {
          const hit = hitTest(plants, poses, placements, x, y)
          if (hit?.plantIndex !== placement.index) continue
          found += 1
          minX = Math.min(minX, x)
          maxX = Math.max(maxX, x)
          minY = Math.min(minY, y)
          maxY = Math.max(maxY, y)
        }
      }
      return { found, minX, maxX, minY, maxY, originX: placement.originX, originY: placement.originY }
    })
    expect(boxes[0].found).toBeGreaterThan(30)
    expect(boxes[1].found).toBeGreaterThan(30)
    expect(boxes[2].found).toBeGreaterThan(30)
    expect(hitTest(plants, poses, placements, 135, 160)?.plantIndex).toBe(0)
    expect(hitTest(plants, poses, placements, 270, 180)?.plantIndex).toBe(1)
    expect(hitTest(plants, poses, placements, 405, 160)?.plantIndex).toBe(2)
  })
})

describe('capDelta', () => {
  it('caps a stalled tab at 50ms and ignores junk', () => {
    expect(capDelta(16)).toBeCloseTo(0.016)
    expect(capDelta(500)).toBe(0.05)
    expect(capDelta(Number.NaN)).toBe(0)
  })
})
