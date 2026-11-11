import { clamp } from './random'
import type { Bone, PlantInstance, Spring } from './types'

export function emptySpring(): Spring {
  return { offset: 0, velocity: 0, target: 0 }
}

export function distancesFrom(bones: Bone[], start: number) {
  const dist = bones.map(() => -1)
  const children = bones.map(() => [] as number[])
  bones.forEach((bone, index) => {
    if (bone.parent >= 0) children[bone.parent].push(index)
  })
  const queue = [start]
  dist[start] = 0
  for (let cursor = 0; cursor < queue.length; cursor += 1) {
    const index = queue[cursor]
    const next = [...children[index]]
    if (bones[index].parent >= 0) next.push(bones[index].parent)
    for (const neighbor of next) {
      if (dist[neighbor] >= 0) continue
      dist[neighbor] = dist[index] + 1
      queue.push(neighbor)
    }
  }
  return dist
}

/** Adds energy without clearing an in-progress shake. Outer bones take more of it. */
export function applyShake(plant: PlantInstance, boneIndex: number, amount: number) {
  const distances = distancesFrom(plant.bones, boneIndex)
  const maxDepth = plant.bones.reduce((max, bone) => Math.max(max, bone.depth), 1)
  for (let index = 0; index < plant.bones.length; index += 1) {
    const distance = distances[index]
    if (distance < 0) continue
    const bone = plant.bones[index]
    const falloff = Math.exp(-distance * 0.55)
    const tip = 0.35 + (bone.depth / maxDepth) * 1
    plant.springs[index].velocity += amount * falloff * tip
  }
}

export function bendLimit(bone: Bone) {
  return 0.14 + bone.wind * 0.5
}

/**
 * Aims the grabbed joint at `delta` and shares a smaller bend with the
 * connected bones. The trunk limit keeps the plant rooted.
 */
export function setGrabTargets(plant: PlantInstance, boneIndex: number, delta: number) {
  const distances = distancesFrom(plant.bones, boneIndex)
  const children = new Set<number>()
  const stack = [boneIndex]
  while (stack.length > 0) {
    const index = stack.pop()!
    for (let child = 0; child < plant.bones.length; child += 1) {
      if (plant.bones[child].parent === index && !children.has(child) && child !== boneIndex) {
        children.add(child)
        stack.push(child)
      }
    }
  }

  for (let index = 0; index < plant.bones.length; index += 1) {
    const bone = plant.bones[index]
    const distance = distances[index]
    const limit = bendLimit(bone)
    let share = 0
    if (index === boneIndex) share = 1
    else if (children.has(index)) share = 0.22 * 0.7 ** Math.max(0, distance - 1)
    else if (distance >= 0) share = 0.4 ** distance
    plant.springs[index].target = clamp(delta * share, -limit, limit)
  }
}

export function releaseGrab(plant: PlantInstance) {
  for (const spring of plant.springs) spring.target = 0
}

export function clearSprings(plant: PlantInstance) {
  for (const spring of plant.springs) {
    spring.offset = 0
    spring.velocity = 0
    spring.target = 0
  }
}

export function stepSprings(springs: Spring[], dt: number, stiffness: number, damping: number) {
  const step = Math.min(dt, 0.05)
  for (const spring of springs) {
    const held = spring.target !== 0
    const k = held ? stiffness * 3.2 : stiffness
    const d = held ? damping * 1.35 : damping
    const accel = -k * (spring.offset - spring.target) - d * spring.velocity
    spring.velocity = clamp(spring.velocity + accel * step, -12, 12)
    spring.offset = clamp(spring.offset + spring.velocity * step, -1.2, 1.2)
  }
}
