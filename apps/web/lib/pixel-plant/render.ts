import { clusterCover } from './plants'
import { hash2 } from './random'
import { FOLIAGE, GROUND, WOOD, foliageSprite, particleSprite } from './sprites'
import { clusterAnchor } from './simulate'
import type { BonePose, Frame, Particle, Placement, PlantInstance, RGB, Sprite } from './types'

export function createFrame(width: number, height: number): Frame {
  return { width, height, data: new Uint8ClampedArray(width * height * 4) }
}

export function clearFrame(frame: Frame) {
  frame.data.fill(0)
}

function plot(frame: Frame, x: number, y: number, color: RGB, alpha = 255) {
  const px = Math.round(x)
  const py = Math.round(y)
  if (px < 0 || py < 0 || px >= frame.width || py >= frame.height) return
  const index = (py * frame.width + px) * 4
  const data = frame.data
  if (alpha >= 250 || data[index + 3] === 0) {
    data[index] = color.r
    data[index + 1] = color.g
    data[index + 2] = color.b
    data[index + 3] = alpha
    return
  }
  const src = alpha / 255
  const dst = data[index + 3] / 255
  const out = src + dst * (1 - src)
  data[index] = (color.r * src + data[index] * dst * (1 - src)) / out
  data[index + 1] = (color.g * src + data[index + 1] * dst * (1 - src)) / out
  data[index + 2] = (color.b * src + data[index + 2] * dst * (1 - src)) / out
  data[index + 3] = Math.round(out * 255)
}

function blit(
  frame: Frame,
  sprite: Sprite,
  palette: RGB[],
  cx: number,
  cy: number,
  angle: number,
  cover: number,
  salt: number,
) {
  if (cover <= 0) return
  const cos = Math.cos(angle)
  const sin = Math.sin(angle)
  const originX = sprite.w / 2
  const originY = sprite.h / 2
  for (let y = 0; y < sprite.h; y += 1) {
    for (let x = 0; x < sprite.w; x += 1) {
      const colorIndex = sprite.pixels[y * sprite.w + x]
      if (colorIndex < 0) continue
      if (cover < 0.999 && hash2(x, y, salt) > cover) continue
      const localX = x - originX
      const localY = y - originY
      plot(
        frame,
        cx + localX * cos - localY * sin,
        cy + localX * sin + localY * cos,
        palette[colorIndex],
      )
    }
  }
}

function drawBone(
  frame: Frame,
  x0: number,
  y0: number,
  x1: number,
  y1: number,
  thickness: number,
  wood: RGB[],
) {
  const dx = x1 - x0
  const dy = y1 - y0
  const length = Math.hypot(dx, dy) || 1
  const steps = Math.max(1, Math.ceil(length))
  const normalX = -dy / length
  const normalY = dx / length
  for (let step = 0; step <= steps; step += 1) {
    const t = step / steps
    const x = x0 + dx * t
    const y = y0 + dy * t
    const radius = Math.max(0.8, thickness * (1 - t * 0.5) * 0.46)
    const reach = Math.ceil(radius)
    for (let offset = -reach; offset <= reach; offset += 1) {
      if (Math.abs(offset) > radius) continue
      const edge = Math.abs(offset) >= radius - 0.65 && radius > 1.2
      const color = edge ? wood[0] : offset < 0 ? wood[2] : wood[1]
      plot(frame, x + normalX * offset, y + normalY * offset, color)
    }
  }
}

function drawShadow(frame: Frame, cx: number, cy: number, radiusX: number, radiusY: number) {
  const color = { r: 40, g: 32, b: 28 }
  for (let y = -radiusY; y <= radiusY; y += 1) {
    for (let x = -radiusX; x <= radiusX; x += 1) {
      const ellipse = (x * x) / (radiusX * radiusX) + (y * y) / (radiusY * radiusY)
      if (ellipse > 1) continue
      plot(frame, cx + x, cy + y, color, Math.round((1 - ellipse) * 64))
    }
  }
}

const SKELETON = { r: 90, g: 214, b: 255 }
const JOINT = { r: 255, g: 244, b: 214 }

function drawLine(frame: Frame, x0: number, y0: number, x1: number, y1: number, color: RGB) {
  let x = Math.round(x0)
  let y = Math.round(y0)
  const endX = Math.round(x1)
  const endY = Math.round(y1)
  const dx = Math.abs(endX - x)
  const dy = Math.abs(endY - y)
  const stepX = x < endX ? 1 : -1
  const stepY = y < endY ? 1 : -1
  let error = dx - dy
  while (true) {
    plot(frame, x, y, color)
    if (x === endX && y === endY) break
    const doubled = 2 * error
    if (doubled > -dy) {
      error -= dy
      x += stepX
    }
    if (doubled < dx) {
      error += dx
      y += stepY
    }
  }
}

function drawPlant(
  frame: Frame,
  plant: PlantInstance,
  pose: BonePose[],
  placement: Placement,
  showSkeleton: boolean,
) {
  const { originX, originY, scale } = placement
  const toX = (x: number) => originX + x * scale
  const toY = (y: number) => originY + y * scale
  const wood = WOOD[plant.kind]
  const palette = FOLIAGE[plant.kind]
  const shed = plant.clusters.reduce((sum, cluster) => sum + cluster.shed, 0)

  drawShadow(frame, originX, originY + 2, 26, 4)
  const ground = GROUND[plant.kind]
  for (let x = -4; x <= 4; x += 1) {
    if (Math.abs(x) === 3) continue
    plot(frame, originX + x, originY + 1, ground)
    if (Math.abs(x) <= 1) plot(frame, originX + x, originY + 2, wood[0])
  }

  const litterCount = Math.min(plant.litter.length, 3 + Math.floor(shed / 3))
  for (let index = 0; index < litterCount; index += 1) {
    const bit = plant.litter[index]
    blit(
      frame,
      foliageSprite(plant.kind, bit.sprite),
      palette,
      toX(bit.x),
      toY(bit.y),
      0,
      1,
      plant.seed + index,
    )
  }

  for (let index = 0; index < plant.bones.length; index += 1) {
    const bone = plant.bones[index]
    const joint = pose[index]
    drawBone(
      frame,
      toX(joint.x0),
      toY(joint.y0),
      toX(joint.x1),
      toY(joint.y1),
      bone.thickness * scale,
      wood,
    )
  }

  const order = plant.clusters.map((_, index) => index)
  order.sort((a, b) => {
    const depth = plant.bones[plant.clusters[a].bone].depth - plant.bones[plant.clusters[b].bone].depth
    if (depth !== 0) return depth
    return plant.clusters[a].along - plant.clusters[b].along
  })
  for (const index of order) {
    const cluster = plant.clusters[index]
    const cover = clusterCover(cluster)
    if (cover <= 0) continue
    const anchor = clusterAnchor(pose[cluster.bone], cluster.along, cluster.side, cluster.turn)
    blit(
      frame,
      foliageSprite(plant.kind, cluster.sprite),
      palette,
      toX(anchor.x),
      toY(anchor.y),
      cluster.turn + pose[cluster.bone].angle * 0.18,
      cover,
      plant.seed * 17 + index * 13,
    )
  }

  if (!showSkeleton) return
  drawSkeleton(frame, pose, placement)
}

function drawSkeleton(frame: Frame, pose: BonePose[], placement: Placement) {
  const toX = (x: number) => placement.originX + x * placement.scale
  const toY = (y: number) => placement.originY + y * placement.scale
  for (const joint of pose) {
    drawLine(frame, toX(joint.x0), toY(joint.y0), toX(joint.x1), toY(joint.y1), SKELETON)
    plot(frame, toX(joint.x0), toY(joint.y0), JOINT)
    plot(frame, toX(joint.x0) + 1, toY(joint.y0), JOINT)
    plot(frame, toX(joint.x0), toY(joint.y0) + 1, JOINT)
    plot(frame, toX(joint.x1), toY(joint.y1), JOINT)
  }
}

export function paintPlant(
  frame: Frame,
  plant: PlantInstance,
  pose: BonePose[],
  placement: Placement,
  showSkeleton = false,
) {
  if (!placement.visible) return
  drawPlant(frame, plant, pose, placement, showSkeleton)
}

export function paintParticles(frame: Frame, pool: Particle[]) {
  for (const particle of pool) {
    if (!particle.alive) continue
    const fade = particle.life < particle.maxLife * 0.28
      ? particle.life / (particle.maxLife * 0.28)
      : 1
    blit(
      frame,
      particleSprite(particle.kind, particle.variant),
      FOLIAGE[particle.kind],
      particle.x,
      particle.y,
      particle.rot,
      fade,
      particle.variant + 3,
    )
  }
}

export function paintScene(
  frame: Frame,
  plants: PlantInstance[],
  poses: BonePose[][],
  placements: Placement[],
  pool: Particle[],
  showSkeleton: boolean,
) {
  clearFrame(frame)
  for (let index = 0; index < plants.length; index += 1) {
    const placement = placements[index]
    if (!placement?.visible) continue
    drawPlant(frame, plants[index], poses[index], placement, false)
  }
  paintParticles(frame, pool)
  if (!showSkeleton) return
  for (let index = 0; index < plants.length; index += 1) {
    const placement = placements[index]
    if (!placement?.visible) continue
    drawSkeleton(frame, poses[index], placement)
  }
}
