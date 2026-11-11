import { emptySpring } from './interaction'
import { mulberry32 } from './random'
import { foliageSprite } from './sprites'
import type { Bone, Cluster, Litter, PlantInstance, PlantKind } from './types'

type BoneDraft = {
  id: string
  parent: string | null
  along?: number
  side?: number
  length: number
  rest: number
  thickness: number
  wind: number
  phase?: number
}

type ClusterDraft = {
  bone: string
  along: number
  side: number
  sprite: string
  turn: number
  leaves: number
}

type LitterDraft = {
  x: number
  y: number
  sprite: string
}

const CHERRY_BONES: BoneDraft[] = [
  { id: 'trunk', parent: null, length: 20, rest: 0.02, thickness: 5.4, wind: 0.14, phase: 0.2 },
  { id: 'trunk2', parent: 'trunk', along: 1, length: 16, rest: -0.06, thickness: 4.2, wind: 0.28, phase: 0.8 },
  { id: 'lowL', parent: 'trunk', along: 0.55, length: 22, rest: -1.08, thickness: 3, wind: 0.55, phase: 1.4 },
  { id: 'lowLOut', parent: 'lowL', along: 0.72, length: 15, rest: -0.48, thickness: 2, wind: 0.94, phase: 2.1 },
  { id: 'lowLUp', parent: 'lowL', along: 1, length: 13, rest: 0.42, thickness: 1.8, wind: 0.9, phase: 0.4 },
  { id: 'lowR', parent: 'trunk', along: 0.62, length: 24, rest: 1.02, thickness: 3, wind: 0.55, phase: 2.6 },
  { id: 'lowROut', parent: 'lowR', along: 0.7, length: 15, rest: 0.5, thickness: 2, wind: 0.96, phase: 1.1 },
  { id: 'lowRUp', parent: 'lowR', along: 1, length: 13, rest: -0.38, thickness: 1.8, wind: 0.9, phase: 3.2 },
  { id: 'midL', parent: 'trunk2', along: 0.35, length: 20, rest: -0.72, thickness: 2.7, wind: 0.7, phase: 0.6 },
  { id: 'midLOut', parent: 'midL', along: 0.78, length: 14, rest: -0.46, thickness: 1.8, wind: 1, phase: 1.8 },
  { id: 'midLUp', parent: 'midL', along: 1, length: 12, rest: 0.3, thickness: 1.7, wind: 0.95, phase: 2.4 },
  { id: 'midR', parent: 'trunk2', along: 0.48, length: 22, rest: 0.68, thickness: 2.7, wind: 0.72, phase: 1.5 },
  { id: 'midROut', parent: 'midR', along: 0.76, length: 14, rest: 0.44, thickness: 1.8, wind: 1, phase: 0.9 },
  { id: 'midRUp', parent: 'midR', along: 1, length: 12, rest: -0.28, thickness: 1.7, wind: 0.95, phase: 2.8 },
  { id: 'lead', parent: 'trunk2', along: 1, length: 18, rest: 0.04, thickness: 2.8, wind: 0.64, phase: 0.3 },
  { id: 'leadL', parent: 'lead', along: 0.58, length: 14, rest: -0.66, thickness: 1.8, wind: 0.98, phase: 1.7 },
  { id: 'leadR', parent: 'lead', along: 0.64, length: 14, rest: 0.62, thickness: 1.8, wind: 0.98, phase: 2.2 },
  { id: 'crown', parent: 'lead', along: 1, length: 12, rest: -0.04, thickness: 1.7, wind: 1, phase: 0.5 },
]

function cloud(bone: string, sprites: string[], leaves = 12): ClusterDraft[] {
  const spots: Array<[number, number, number]> = [
    [0.58, -4, -0.12],
    [0.66, 5, 0.14],
    [0.82, -1, 0.02],
    [0.9, 3, 0.16],
    [1.02, -5, -0.2],
    [1.08, 2, 0.08],
  ]
  return sprites.map((sprite, index) => ({
    bone,
    along: spots[index][0],
    side: spots[index][1],
    sprite,
    turn: spots[index][2],
    leaves,
  }))
}

const CHERRY_CLUSTERS: ClusterDraft[] = [
  ...cloud('lowLOut', ['puffDeep', 'puff', 'spray', 'puff', 'tuft']),
  ...cloud('lowLUp', ['puffDeep', 'puff', 'tuft']),
  ...cloud('lowROut', ['puffDeep', 'puff', 'spray', 'puff', 'tuft']),
  ...cloud('lowRUp', ['puff', 'puffDeep', 'tuft']),
  ...cloud('midLOut', ['puffDeep', 'puff', 'spray', 'puff']),
  ...cloud('midLUp', ['puff', 'tuft', 'puffDeep']),
  ...cloud('midROut', ['puffDeep', 'puff', 'spray', 'puff']),
  ...cloud('midRUp', ['puff', 'tuft', 'puffDeep']),
  ...cloud('leadL', ['puffDeep', 'puff', 'spray', 'tuft']),
  ...cloud('leadR', ['puffDeep', 'puff', 'spray', 'tuft']),
  ...cloud('crown', ['puffDeep', 'puff', 'puff', 'tuft', 'spray']),
  { bone: 'midL', along: 0.55, side: -3, sprite: 'puffDeep', turn: -0.08, leaves: 10 },
  { bone: 'midR', along: 0.52, side: 3, sprite: 'puffDeep', turn: 0.1, leaves: 10 },
  { bone: 'lowL', along: 0.62, side: 3, sprite: 'tuft', turn: 0.2, leaves: 8 },
  { bone: 'lowR', along: 0.58, side: -3, sprite: 'tuft', turn: -0.16, leaves: 8 },
]

const CHERRY_LITTER: LitterDraft[] = [
  { x: -30, y: 2, sprite: 'petal' },
  { x: -18, y: 3, sprite: 'petal' },
  { x: -8, y: 2, sprite: 'petal' },
  { x: 7, y: 3, sprite: 'petal' },
  { x: 16, y: 2, sprite: 'petal' },
  { x: 28, y: 3, sprite: 'petal' },
  { x: 38, y: 2, sprite: 'petal' },
  { x: -40, y: 3, sprite: 'petal' },
]

const BUSH_BONES: BoneDraft[] = [
  { id: 'root', parent: null, length: 10, rest: 0, thickness: 3.4, wind: 0.18, phase: 0.4 },
  { id: 'farL', parent: 'root', along: 0.5, length: 22, rest: -1.25, thickness: 2.1, wind: 0.7, phase: 1.2 },
  { id: 'farLTip', parent: 'farL', along: 1, length: 8, rest: -0.18, thickness: 1.4, wind: 1, phase: 2.4 },
  { id: 'left', parent: 'root', along: 0.8, length: 30, rest: -0.78, thickness: 2.2, wind: 0.58, phase: 0.7 },
  { id: 'leftTip', parent: 'left', along: 0.9, length: 9, rest: -0.2, thickness: 1.4, wind: 0.95, phase: 1.6 },
  { id: 'midL', parent: 'root', along: 1, length: 34, rest: -0.32, thickness: 2.3, wind: 0.5, phase: 2.1 },
  { id: 'midLTip', parent: 'midL', along: 0.88, length: 9, rest: -0.16, thickness: 1.4, wind: 0.92, phase: 0.3 },
  { id: 'center', parent: 'root', along: 1, length: 38, rest: 0.04, thickness: 2.4, wind: 0.44, phase: 1.1 },
  { id: 'centerTip', parent: 'center', along: 1, length: 8, rest: 0.06, thickness: 1.5, wind: 0.9, phase: 2.7 },
  { id: 'midR', parent: 'root', along: 1, length: 33, rest: 0.36, thickness: 2.3, wind: 0.52, phase: 0.9 },
  { id: 'midRTip', parent: 'midR', along: 0.88, length: 9, rest: 0.18, thickness: 1.4, wind: 0.94, phase: 1.8 },
  { id: 'right', parent: 'root', along: 0.75, length: 28, rest: 0.82, thickness: 2.2, wind: 0.64, phase: 2.5 },
  { id: 'rightTip', parent: 'right', along: 0.9, length: 8, rest: 0.16, thickness: 1.4, wind: 0.98, phase: 0.5 },
  { id: 'farR', parent: 'root', along: 0.45, length: 20, rest: 1.28, thickness: 2, wind: 0.74, phase: 1.4 },
  { id: 'farRTip', parent: 'farR', along: 1, length: 8, rest: 0.16, thickness: 1.4, wind: 1, phase: 3 },
]

const BUSH_CLUSTERS: ClusterDraft[] = [
  ...cloud('farL', ['moundDark', 'mound', 'bushTuft'], 10),
  ...cloud('farLTip', ['mound', 'moundBright'], 11),
  ...cloud('left', ['moundDark', 'mound', 'moundBright', 'bushTuft'], 12),
  ...cloud('leftTip', ['moundBright', 'mound'], 11),
  ...cloud('midL', ['moundDark', 'mound', 'mound', 'moundBright'], 12),
  ...cloud('midLTip', ['moundBright', 'bushTuft'], 10),
  ...cloud('center', ['moundDark', 'mound', 'moundBright', 'mound'], 13),
  ...cloud('centerTip', ['moundBright', 'mound'], 11),
  ...cloud('midR', ['moundDark', 'mound', 'moundBright', 'mound'], 12),
  ...cloud('midRTip', ['moundBright', 'bushTuft'], 10),
  ...cloud('right', ['moundDark', 'mound', 'moundBright', 'bushTuft'], 12),
  ...cloud('rightTip', ['mound', 'moundBright'], 11),
  ...cloud('farR', ['moundDark', 'mound', 'bushTuft'], 10),
  ...cloud('farRTip', ['mound', 'moundBright'], 11),
]

const BUSH_LITTER: LitterDraft[] = [
  { x: -32, y: 2, sprite: 'bushBit' },
  { x: -18, y: 3, sprite: 'bushBit' },
  { x: -6, y: 2, sprite: 'bushBit' },
  { x: 8, y: 3, sprite: 'bushBit' },
  { x: 20, y: 2, sprite: 'bushBit' },
  { x: 34, y: 3, sprite: 'bushBit' },
  { x: -42, y: 3, sprite: 'bushBit' },
  { x: 44, y: 2, sprite: 'bushBit' },
]

const MAPLE_BONES: BoneDraft[] = [
  { id: 'trunk', parent: null, length: 22, rest: -0.03, thickness: 5.6, wind: 0.14, phase: 0.5 },
  { id: 'trunk2', parent: 'trunk', along: 1, length: 16, rest: 0.08, thickness: 4.3, wind: 0.3, phase: 1.3 },
  { id: 'lowL', parent: 'trunk', along: 0.48, length: 26, rest: -1.2, thickness: 3.1, wind: 0.58, phase: 2.2 },
  { id: 'lowLOut', parent: 'lowL', along: 0.68, length: 16, rest: -0.35, thickness: 2, wind: 0.95, phase: 0.6 },
  { id: 'lowLUp', parent: 'lowL', along: 1, length: 13, rest: 0.48, thickness: 1.8, wind: 0.9, phase: 1.9 },
  { id: 'lowR', parent: 'trunk', along: 0.58, length: 28, rest: 1.15, thickness: 3.1, wind: 0.58, phase: 0.8 },
  { id: 'lowROut', parent: 'lowR', along: 0.7, length: 16, rest: 0.32, thickness: 2, wind: 0.96, phase: 2.5 },
  { id: 'lowRUp', parent: 'lowR', along: 1, length: 13, rest: -0.42, thickness: 1.8, wind: 0.9, phase: 1.2 },
  { id: 'midL', parent: 'trunk2', along: 0.3, length: 24, rest: -0.78, thickness: 2.8, wind: 0.74, phase: 1.6 },
  { id: 'midLOut', parent: 'midL', along: 0.75, length: 15, rest: -0.4, thickness: 1.8, wind: 1, phase: 0.2 },
  { id: 'midLUp', parent: 'midL', along: 1, length: 12, rest: 0.36, thickness: 1.7, wind: 0.94, phase: 2.8 },
  { id: 'midR', parent: 'trunk2', along: 0.42, length: 25, rest: 0.74, thickness: 2.8, wind: 0.74, phase: 0.4 },
  { id: 'midROut', parent: 'midR', along: 0.74, length: 15, rest: 0.38, thickness: 1.8, wind: 1, phase: 1.7 },
  { id: 'midRUp', parent: 'midR', along: 1, length: 12, rest: -0.3, thickness: 1.7, wind: 0.94, phase: 2.1 },
  { id: 'lead', parent: 'trunk2', along: 1, length: 16, rest: -0.02, thickness: 2.9, wind: 0.62, phase: 1 },
  { id: 'leadL', parent: 'lead', along: 0.5, length: 15, rest: -0.72, thickness: 1.8, wind: 0.98, phase: 2.6 },
  { id: 'leadR', parent: 'lead', along: 0.55, length: 15, rest: 0.7, thickness: 1.8, wind: 0.98, phase: 0.7 },
  { id: 'crown', parent: 'lead', along: 1, length: 13, rest: 0.05, thickness: 1.8, wind: 1, phase: 1.5 },
]

const MAPLE_CLUSTERS: ClusterDraft[] = [
  ...cloud('lowLOut', ['clumpDeep', 'clump', 'mapleTuft', 'clumpGold']),
  ...cloud('lowLUp', ['clump', 'clumpGold', 'mapleTuft']),
  ...cloud('lowROut', ['clumpDeep', 'clump', 'mapleTuft', 'clumpGold']),
  ...cloud('lowRUp', ['clumpGold', 'clump', 'mapleTuft']),
  ...cloud('midLOut', ['clumpDeep', 'clump', 'clumpGold', 'mapleTuft']),
  ...cloud('midLUp', ['clumpGold', 'clump', 'mapleTuft']),
  ...cloud('midROut', ['clumpDeep', 'clump', 'clumpGold', 'mapleTuft']),
  ...cloud('midRUp', ['clump', 'clumpGold', 'mapleTuft']),
  ...cloud('leadL', ['clump', 'clumpGold', 'clumpDeep', 'mapleTuft']),
  ...cloud('leadR', ['clump', 'clumpGold', 'clumpDeep', 'mapleTuft']),
  ...cloud('crown', ['clumpDeep', 'clumpGold', 'clump', 'mapleTuft', 'clumpGold']),
  { bone: 'midL', along: 0.5, side: -3, sprite: 'clumpDeep', turn: -0.08, leaves: 10 },
  { bone: 'midR', along: 0.48, side: 3, sprite: 'clumpDeep', turn: 0.1, leaves: 10 },
]

const MAPLE_LITTER: LitterDraft[] = [
  { x: -34, y: 2, sprite: 'mapleBit' },
  { x: -20, y: 3, sprite: 'mapleBit' },
  { x: -8, y: 2, sprite: 'mapleBit' },
  { x: 9, y: 3, sprite: 'mapleBit' },
  { x: 22, y: 2, sprite: 'mapleBit' },
  { x: 34, y: 3, sprite: 'mapleBit' },
  { x: -46, y: 3, sprite: 'mapleBit' },
  { x: 46, y: 2, sprite: 'mapleBit' },
]

const RECIPES: Record<PlantKind, { bones: BoneDraft[]; clusters: ClusterDraft[]; litter: LitterDraft[] }> = {
  cherry: { bones: CHERRY_BONES, clusters: CHERRY_CLUSTERS, litter: CHERRY_LITTER },
  bush: { bones: BUSH_BONES, clusters: BUSH_CLUSTERS, litter: BUSH_LITTER },
  maple: { bones: MAPLE_BONES, clusters: MAPLE_CLUSTERS, litter: MAPLE_LITTER },
}

function depthOf(drafts: BoneDraft[], id: string): number {
  const draft = drafts.find((bone) => bone.id === id)
  if (!draft || !draft.parent) return 0
  return depthOf(drafts, draft.parent) + 1
}

export function createPlant(kind: PlantKind, seed: number): PlantInstance {
  const recipe = RECIPES[kind]
  const rng = mulberry32(seed >>> 0)
  const indexById = new Map(recipe.bones.map((bone, index) => [bone.id, index]))
  const bones: Bone[] = recipe.bones.map((draft) => ({
    id: draft.id,
    parent: draft.parent ? indexById.get(draft.parent)! : -1,
    along: draft.along ?? 0,
    side: draft.side ?? 0,
    length: draft.length,
    rest: draft.rest,
    thickness: draft.thickness,
    depth: depthOf(recipe.bones, draft.id),
    phase: (draft.phase ?? 0) + rng() * 0.85,
    wind: draft.wind,
  }))
  const clusters: Cluster[] = recipe.clusters.map((draft) => {
    const bone = indexById.get(draft.bone)
    if (bone === undefined) throw new Error(`${kind} cluster is missing bone ${draft.bone}`)
    foliageSprite(kind, draft.sprite)
    return {
      bone,
      along: draft.along,
      side: draft.side + (rng() - 0.5) * 1.4,
      sprite: draft.sprite,
      turn: draft.turn + (rng() - 0.5) * 0.1,
      leaves: draft.leaves,
      shed: 0,
    }
  })
  const litter: Litter[] = recipe.litter.map((bit) => {
    foliageSprite(kind, bit.sprite)
    return {
      x: bit.x + (rng() - 0.5) * 1.5,
      y: bit.y,
      sprite: bit.sprite,
    }
  })
  return {
    kind,
    seed,
    bones,
    clusters,
    litter,
    springs: bones.map(() => emptySpring()),
  }
}

export function shedLeaves(plant: PlantInstance) {
  let count = 0
  for (const cluster of plant.clusters) count += cluster.shed
  return count
}

export function clusterCover(cluster: Cluster) {
  if (cluster.leaves <= 0) return 0
  return Math.max(0, 1 - cluster.shed / cluster.leaves)
}
