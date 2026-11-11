export type PlantKind = 'cherry' | 'bush' | 'maple'

export type WindDirection = -1 | 1

/** Ambient wind. Speed and gust are 0–1. Disabled wind holds the rest pose. */
export type Wind = {
  enabled: boolean
  direction: WindDirection
  speed: number
  gust: number
}

export type RGB = { r: number; g: number; b: number }

export type Sprite = {
  name: string
  w: number
  h: number
  /** Row-major palette indices. -1 is empty. */
  pixels: Int16Array
}

export type Bone = {
  id: string
  parent: number
  /** 0 at the parent start, 1 at the parent tip. */
  along: number
  side: number
  length: number
  /** Radians relative to the parent. 0 continues straight up from the root. */
  rest: number
  thickness: number
  depth: number
  /** Loop phase, jittered by the plant seed. */
  phase: number
  /** 0 on the trunk, 1 on outer twigs. Scales wind and shake. */
  wind: number
}

export type Cluster = {
  bone: number
  along: number
  side: number
  sprite: string
  turn: number
  leaves: number
  shed: number
}

export type Litter = {
  x: number
  y: number
  sprite: string
}

export type Spring = {
  offset: number
  velocity: number
  target: number
}

export type PlantInstance = {
  kind: PlantKind
  seed: number
  bones: Bone[]
  clusters: Cluster[]
  litter: Litter[]
  springs: Spring[]
}

export type BonePose = {
  x0: number
  y0: number
  x1: number
  y1: number
  /** Angle after wind and spring, 0 pointing up. */
  angle: number
  /** Angle without this bone's spring, so a grab can aim the joint. */
  baseAngle: number
}

export type Placement = {
  index: number
  originX: number
  originY: number
  scale: number
  visible: boolean
}

export type SceneView = 'all' | 'one'

export type Hit = {
  plantIndex: number
  boneIndex: number
  clusterIndex: number | null
  outward: number
}

export type Particle = {
  alive: boolean
  x: number
  y: number
  vx: number
  vy: number
  rot: number
  vr: number
  life: number
  maxLife: number
  kind: PlantKind
  variant: number
  flutter: number
}

export type Frame = {
  width: number
  height: number
  data: Uint8ClampedArray
}
