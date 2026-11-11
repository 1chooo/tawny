import { applyShake, clearSprings, releaseGrab, setGrabTargets, stepSprings } from './interaction'
import { mulberry32, wrapAngle } from './random'
import { clearParticles, createPool, spawnParticle, stepParticles } from './particles'
import { createPlant, shedLeaves } from './plants'
import { createFrame, paintScene } from './render'
import {
  SCENE_SIZE,
  clusterAnchor,
  detachNear,
  growBack,
  hitTest,
  layoutPlants,
  posePlant,
} from './simulate'
import type { Frame, Hit, Particle, PlantInstance, PlantKind, SceneView, Wind } from './types'

export type PlantSpec = {
  kind: PlantKind
  seed: number
}

export type FieldConfig = {
  wind: Wind
  stiffness: number
  damping: number
  leafDensity: number
  showSkeleton: boolean
  reducedMotion: boolean
  interactive: boolean
  view: SceneView
  activeIndex: number
}

export const FIELD_DEFAULTS = {
  stiffness: 58,
  damping: 10,
  leafDensity: 1,
  maxParticles: 160,
}

const GRAB_DISTANCE = 5

export class PlantField {
  readonly plants: PlantInstance[]
  pool: Particle[]
  time = 0
  frame: Frame
  private readonly rngs: Array<() => number>
  private pending: {
    plantIndex: number
    boneIndex: number
    x: number
    y: number
    moved: boolean
  } | null = null
  private shedTotal = 0
  keyboardIndex = 0

  constructor(specs: PlantSpec[], maxParticles = FIELD_DEFAULTS.maxParticles) {
    this.plants = specs.map((spec) => createPlant(spec.kind, spec.seed))
    this.rngs = specs.map((spec) => mulberry32((spec.seed ^ 0x9e3779b9) >>> 0))
    this.pool = createPool(maxParticles)
    this.frame = createFrame(SCENE_SIZE.all.width, SCENE_SIZE.all.height)
  }

  shedCount() {
    return this.shedTotal
  }

  resizePool(maxParticles: number) {
    if (this.pool.length === maxParticles) return
    const next = createPool(maxParticles)
    let slot = 0
    for (const particle of this.pool) {
      if (!particle.alive || slot >= next.length) continue
      next[slot] = particle
      slot += 1
    }
    this.pool = next
  }

  private poses(config: FieldConfig) {
    return this.plants.map((plant) => posePlant(plant, this.time, config.wind, config.reducedMotion))
  }

  private placements(config: FieldConfig) {
    return layoutPlants(this.plants.length, config.view, config.activeIndex)
  }

  private sceneHeight(config: FieldConfig) {
    return config.view === 'one' ? SCENE_SIZE.one.height : SCENE_SIZE.all.height
  }

  step(dt: number, config: FieldConfig) {
    this.time += dt
    const stiffness = config.reducedMotion ? config.stiffness * 1.8 : config.stiffness
    const damping = config.reducedMotion ? config.damping * 1.7 : config.damping
    for (const plant of this.plants) stepSprings(plant.springs, dt, stiffness, damping)
    if (!config.reducedMotion) this.ambientShed(dt, config)
    stepParticles(this.pool, dt, config.wind, this.sceneHeight(config) - 12, config.reducedMotion)
    const counted = this.plants.reduce((sum, plant) => sum + shedLeaves(plant), 0)
    this.shedTotal = counted
    return counted
  }

  draw(config: FieldConfig) {
    const size = config.view === 'one' ? SCENE_SIZE.one : SCENE_SIZE.all
    if (this.frame.width !== size.width || this.frame.height !== size.height) {
      this.frame = createFrame(size.width, size.height)
    }
    const poses = this.poses(config)
    paintScene(
      this.frame,
      this.plants,
      poses,
      this.placements(config),
      this.pool,
      config.showSkeleton,
    )
    return this.frame
  }

  hover(x: number, y: number, config: FieldConfig) {
    if (!config.interactive || this.pending) return this.pending ? 'grab' : null
    return hitTest(this.plants, this.poses(config), this.placements(config), x, y) ? 'plant' : null
  }

  pointerDown(x: number, y: number, config: FieldConfig): Hit | null {
    if (!config.interactive) return null
    const hit = hitTest(this.plants, this.poses(config), this.placements(config), x, y)
    this.pending = hit
      ? { plantIndex: hit.plantIndex, boneIndex: hit.boneIndex, x, y, moved: false }
      : null
    return hit
  }

  pointerMove(x: number, y: number, config: FieldConfig) {
    if (!config.interactive) return null
    if (!this.pending) {
      return hitTest(this.plants, this.poses(config), this.placements(config), x, y) ? 'plant' : null
    }
    const dx = x - this.pending.x
    const dy = y - this.pending.y
    if (!this.pending.moved && dx * dx + dy * dy >= GRAB_DISTANCE * GRAB_DISTANCE) {
      this.pending.moved = true
    }
    if (this.pending.moved) {
      this.aim(this.pending.plantIndex, this.pending.boneIndex, x, y, config)
      return 'grab' as const
    }
    return 'plant' as const
  }

  pointerUp(x: number, y: number, config: FieldConfig): Hit | null {
    const pending = this.pending
    this.pending = null
    if (!pending || !config.interactive) return null
    if (pending.moved) {
      releaseGrab(this.plants[pending.plantIndex])
      return null
    }
    return this.tap(pending.plantIndex, pending.boneIndex, x, y, config)
  }

  cancelPointer() {
    if (!this.pending) return
    if (this.pending.moved) releaseGrab(this.plants[this.pending.plantIndex])
    this.pending = null
  }

  /** Keyboard shake. Uses the selected plant, or the last hovered one in the group. */
  shakeSelected(config: FieldConfig, sign = 1): Hit | null {
    const index = config.view === 'one'
      ? ((config.activeIndex % this.plants.length) + this.plants.length) % this.plants.length
      : this.keyboardIndex
    return this.shake(index, config, sign)
  }

  shake(plantIndex: number, config: FieldConfig, sign = 1): Hit | null {
    const plant = this.plants[plantIndex]
    if (!plant) return null
    let boneIndex = 0
    let wind = -1
    for (let index = 0; index < plant.bones.length; index += 1) {
      if (plant.bones[index].wind > wind) {
        wind = plant.bones[index].wind
        boneIndex = index
      }
    }
    return this.tap(plantIndex, boneIndex, 0, 0, config, sign)
  }

  grow() {
    for (const plant of this.plants) {
      clearSprings(plant)
      growBack(plant)
    }
    clearParticles(this.pool)
    this.pending = null
    this.shedTotal = 0
  }

  private tap(
    plantIndex: number,
    boneIndex: number,
    x: number,
    y: number,
    config: FieldConfig,
    forcedSign?: number,
  ): Hit {
    const plant = this.plants[plantIndex]
    const poses = posePlant(plant, this.time, config.wind, config.reducedMotion)
    const joint = poses[boneIndex]
    const placement = this.placements(config)[plantIndex]
    const localX = placement ? (x - placement.originX) / placement.scale : joint.x1
    const midX = (joint.x0 + joint.x1) / 2
    const sign = forcedSign ?? (localX < midX ? -1 : 1)
    const outward = plant.bones[boneIndex].wind
    const amount = (config.reducedMotion ? 0.7 : 1.5) + outward * (config.reducedMotion ? 0.4 : 1.8)
    applyShake(plant, boneIndex, sign * amount)
    const pose = posePlant(plant, this.time, config.wind, config.reducedMotion)
    if (placement) {
      const drops = Math.max(1, Math.round((1 + outward * 4) * config.leafDensity))
      detachNear(
        plant,
        pose,
        placement,
        boneIndex,
        drops,
        this.pool,
        config.wind,
        this.rngs[plantIndex],
        config.reducedMotion,
      )
    }
    this.shedTotal = this.plants.reduce((sum, item) => sum + shedLeaves(item), 0)
    this.keyboardIndex = plantIndex
    return { plantIndex, boneIndex, clusterIndex: null, outward }
  }

  private aim(plantIndex: number, boneIndex: number, x: number, y: number, config: FieldConfig) {
    const plant = this.plants[plantIndex]
    const placement = this.placements(config)[plantIndex]
    if (!placement) return
    const pose = posePlant(plant, this.time, config.wind, config.reducedMotion)
    const joint = pose[boneIndex]
    const localX = (x - placement.originX) / placement.scale
    const localY = (y - placement.originY) / placement.scale
    if (Math.hypot(localX - joint.x0, localY - joint.y0) < 4) return
    const pointerAngle = Math.atan2(localX - joint.x0, -(localY - joint.y0))
    const delta = wrapAngle(pointerAngle - joint.baseAngle)
    setGrabTargets(plant, boneIndex, delta)
  }

  private ambientShed(dt: number, config: FieldConfig) {
    if (!config.wind.enabled || config.wind.speed < 0.18) return
    const pressure = config.wind.speed ** 2 * (0.035 + config.wind.gust * 0.2) * config.leafDensity
    const placements = this.placements(config)
    for (let plantIndex = 0; plantIndex < this.plants.length; plantIndex += 1) {
      if (!placements[plantIndex]?.visible) continue
      const plant = this.plants[plantIndex]
      const pose = posePlant(plant, this.time, config.wind, false)
      const rng = this.rngs[plantIndex]
      for (let index = 0; index < plant.clusters.length; index += 1) {
        const cluster = plant.clusters[index]
        if (cluster.shed >= cluster.leaves) continue
        const chance = pressure * plant.bones[cluster.bone].wind * dt
        if (rng() > chance) continue
        const anchor = clusterAnchor(pose[cluster.bone], cluster.along, cluster.side, cluster.turn)
        const spawned = spawnParticle(this.pool, {
          x: placements[plantIndex].originX + anchor.x,
          y: placements[plantIndex].originY + anchor.y,
          kind: plant.kind,
          variant: index,
          wind: config.wind,
          rng,
          reducedMotion: false,
        })
        if (!spawned) return
        cluster.shed += 1
      }
    }
  }
}
