import { windOffset } from './animation'
import { clusterCover, createPlant, shedLeaves } from './plants'
import { clamp } from './random'
import { spawnParticle } from './particles'
import type {
  BonePose,
  Hit,
  Particle,
  Placement,
  PlantInstance,
  SceneView,
  Wind,
} from './types'

export const SCENE_SIZE = {
  all: { width: 540, height: 230 },
  one: { width: 280, height: 250 },
} as const

export const CALM_WIND: Wind = { enabled: false, direction: 1, speed: 0, gust: 0 }

export function layoutPlants(count: number, view: SceneView, activeIndex: number): Placement[] {
  if (view === 'one') {
    const size = SCENE_SIZE.one
    const active = ((activeIndex % count) + count) % count
    return Array.from({ length: count }, (_, index) => ({
      index,
      originX: size.width / 2,
      originY: size.height - 22,
      scale: 1,
      visible: index === active,
    }))
  }
  const size = SCENE_SIZE.all
  const gap = size.width / (count + 1)
  return Array.from({ length: count }, (_, index) => ({
    index,
    originX: gap * (index + 1),
    originY: size.height - 20,
    scale: 1,
    visible: true,
  }))
}

export function posePlant(
  plant: PlantInstance,
  time: number,
  wind: Wind,
  reducedMotion: boolean,
): BonePose[] {
  const poses: BonePose[] = []
  for (let index = 0; index < plant.bones.length; index += 1) {
    const bone = plant.bones[index]
    const parent = bone.parent >= 0 ? poses[bone.parent] : null
    const parentAngle = parent ? parent.angle : 0
    const bend = windOffset(bone, time, wind, reducedMotion)
    const baseAngle = parentAngle + bone.rest + bend
    const angle = baseAngle + plant.springs[index].offset
    const along = parent
      ? {
          x: parent.x0 + (parent.x1 - parent.x0) * bone.along,
          y: parent.y0 + (parent.y1 - parent.y0) * bone.along,
        }
      : { x: 0, y: 0 }
    const perpX = Math.cos(parentAngle)
    const perpY = Math.sin(parentAngle)
    const x0 = along.x + perpX * bone.side
    const y0 = along.y + perpY * bone.side
    poses.push({
      x0,
      y0,
      x1: x0 + Math.sin(angle) * bone.length,
      y1: y0 - Math.cos(angle) * bone.length,
      angle,
      baseAngle,
    })
  }
  return poses
}

export function clusterAnchor(pose: BonePose, along: number, side: number, turn: number) {
  const x = pose.x0 + (pose.x1 - pose.x0) * along
  const y = pose.y0 + (pose.y1 - pose.y0) * along
  return {
    x: x + Math.cos(pose.angle) * side,
    y: y + Math.sin(pose.angle) * side,
    angle: pose.angle + turn,
  }
}

function segmentDistance(x: number, y: number, x0: number, y0: number, x1: number, y1: number) {
  const dx = x1 - x0
  const dy = y1 - y0
  const lengthSq = dx * dx + dy * dy
  const t = lengthSq === 0 ? 0 : clamp(((x - x0) * dx + (y - y0) * dy) / lengthSq, 0, 1)
  return Math.hypot(x - (x0 + dx * t), y - (y0 + dy * t))
}

export function hitTest(
  plants: PlantInstance[],
  poses: BonePose[][],
  placements: Placement[],
  x: number,
  y: number,
): Hit | null {
  let best: Hit | null = null
  let bestScore = Infinity
  for (let plantIndex = 0; plantIndex < plants.length; plantIndex += 1) {
    const placement = placements[plantIndex]
    if (!placement?.visible) continue
    const plant = plants[plantIndex]
    const pose = poses[plantIndex]
    const lx = (x - placement.originX) / placement.scale
    const ly = (y - placement.originY) / placement.scale

    for (let clusterIndex = 0; clusterIndex < plant.clusters.length; clusterIndex += 1) {
      const cluster = plant.clusters[clusterIndex]
      if (clusterCover(cluster) <= 0.05) continue
      const anchor = clusterAnchor(pose[cluster.bone], cluster.along, cluster.side, cluster.turn)
      const distance = Math.hypot(lx - anchor.x, ly - anchor.y)
      const radius = 18
      if (distance > radius) continue
      const score = distance / radius
      if (score < bestScore) {
        bestScore = score
        best = {
          plantIndex,
          boneIndex: cluster.bone,
          clusterIndex,
          outward: plant.bones[cluster.bone].wind,
        }
      }
    }

    for (let boneIndex = 0; boneIndex < plant.bones.length; boneIndex += 1) {
      const bone = plant.bones[boneIndex]
      const joint = pose[boneIndex]
      const distance = segmentDistance(lx, ly, joint.x0, joint.y0, joint.x1, joint.y1)
      const radius = bone.thickness + 9
      if (distance > radius) continue
      const score = distance / radius + 0.08
      if (score < bestScore) {
        bestScore = score
        best = { plantIndex, boneIndex, clusterIndex: null, outward: bone.wind }
      }
    }
  }
  return best
}

export function descendantBones(plant: PlantInstance, boneIndex: number) {
  const found = new Set<number>([boneIndex])
  let changed = true
  while (changed) {
    changed = false
    for (let index = 0; index < plant.bones.length; index += 1) {
      if (found.has(index) || !found.has(plant.bones[index].parent)) continue
      found.add(index)
      changed = true
    }
  }
  return found
}

export function detachNear(
  plant: PlantInstance,
  pose: BonePose[],
  placement: Placement,
  boneIndex: number,
  count: number,
  pool: Particle[],
  wind: Wind,
  rng: () => number,
  reducedMotion: boolean,
) {
  const bones = descendantBones(plant, boneIndex)
  const candidates = plant.clusters
    .map((cluster, index) => ({ cluster, index }))
    .filter(({ cluster }) => bones.has(cluster.bone) && cluster.shed < cluster.leaves)
    .sort((a, b) => plant.bones[b.cluster.bone].wind - plant.bones[a.cluster.bone].wind)

  let detached = 0
  for (const { cluster, index } of candidates) {
    if (detached >= count) break
    const anchor = clusterAnchor(pose[cluster.bone], cluster.along, cluster.side, cluster.turn)
    const spawned = spawnParticle(pool, {
      x: placement.originX + anchor.x * placement.scale,
      y: placement.originY + anchor.y * placement.scale,
      kind: plant.kind,
      variant: index,
      wind,
      rng,
      reducedMotion,
    })
    if (!spawned) break
    cluster.shed += 1
    detached += 1
  }
  return detached
}

export function growBack(plant: PlantInstance) {
  for (const cluster of plant.clusters) cluster.shed = 0
}

export function plantBounds(plant: PlantInstance, pose: BonePose[]) {
  let minX = 0
  let maxX = 0
  let minY = 0
  let maxY = 0
  for (const joint of pose) {
    minX = Math.min(minX, joint.x0, joint.x1)
    maxX = Math.max(maxX, joint.x0, joint.x1)
    minY = Math.min(minY, joint.y0, joint.y1)
    maxY = Math.max(maxY, joint.y0, joint.y1)
  }
  return { minX, maxX, minY, maxY, shed: shedLeaves(plant) }
}

export { createPlant }
