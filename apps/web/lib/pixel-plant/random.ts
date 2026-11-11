/** Deterministic generator. The same seed always replays the same sequence. */
export function mulberry32(seed: number) {
  let a = seed >>> 0
  return function next() {
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 16)) >>> 0) / 4294967296
  }
}

export function hash2(x: number, y: number, salt: number) {
  let n = Math.imul(x | 0, 374761393) ^ Math.imul(y | 0, 668265263) ^ (salt | 0)
  n = Math.imul(n ^ (n >>> 13), 1274126177)
  return ((n ^ (n >>> 16)) >>> 0) / 4294967296
}

export function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value))
}

export function lerp(a: number, b: number, t: number) {
  return a + (b - a) * t
}

export function wrapAngle(angle: number) {
  let wrapped = (angle + Math.PI) % (Math.PI * 2)
  if (wrapped < 0) wrapped += Math.PI * 2
  return wrapped - Math.PI
}

export function capDelta(milliseconds: number) {
  if (!Number.isFinite(milliseconds) || milliseconds <= 0) return 0
  return Math.min(0.05, milliseconds / 1000)
}
