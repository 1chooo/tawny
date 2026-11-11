import type { PlantKind, RGB, Sprite } from './types'

export function hex(value: string): RGB {
  const n = Number.parseInt(value.slice(1), 16)
  return { r: (n >> 16) & 255, g: (n >> 8) & 255, b: n & 255 }
}

export function sprite(name: string, rows: string[], legend: Record<string, number>): Sprite {
  const w = rows[0]?.length ?? 0
  const pixels = new Int16Array(w * rows.length)
  rows.forEach((row, y) => {
    if (row.length !== w) {
      throw new Error(`${name} row ${y} is ${row.length}, expected ${w}`)
    }
    for (let x = 0; x < w; x += 1) {
      const ch = row[x]
      if (ch === '.') {
        pixels[y * w + x] = -1
        continue
      }
      const index = legend[ch]
      if (index === undefined) throw new Error(`${name} has unknown pixel "${ch}"`)
      pixels[y * w + x] = index
    }
  })
  return { name, w, h: rows.length, pixels }
}

const cherryLegend = { D: 0, M: 1, L: 2, H: 3, W: 4, G: 5 }
const bushLegend = { D: 0, M: 1, L: 2, H: 3, G: 4 }
const mapleLegend = { D: 0, M: 1, O: 2, L: 3, H: 4, S: 5 }

export const FOLIAGE: Record<PlantKind, RGB[]> = {
  cherry: [
    hex('#9a3454'),
    hex('#e08aa3'),
    hex('#f4c4d2'),
    hex('#fff5f7'),
    hex('#f2d4a4'),
    hex('#6d8a4e'),
  ],
  bush: [
    hex('#1c341c'),
    hex('#3e6a34'),
    hex('#6aa64a'),
    hex('#d7eba8'),
    hex('#8fbc6a'),
  ],
  maple: [
    hex('#8a3014'),
    hex('#d85a22'),
    hex('#ef8a3a'),
    hex('#f2c14e'),
    hex('#fff0c4'),
    hex('#6a3a22'),
  ],
}

export const WOOD: Record<PlantKind, RGB[]> = {
  cherry: [hex('#2a1612'), hex('#5b3a2c'), hex('#8a5e48')],
  bush: [hex('#24301c'), hex('#3e4e2c'), hex('#617044')],
  maple: [hex('#3a2416'), hex('#6b4630'), hex('#8d6246')],
}

export const GROUND: Record<PlantKind, RGB> = {
  cherry: hex('#c9b5a6'),
  bush: hex('#8a7a58'),
  maple: hex('#b08968'),
}

const puff = sprite('puff', [
  '................',
  '...LLLLMMM......',
  '..LLLHHMMMMM....',
  '.LLLHHHMMMMMM...',
  '.LLHHHHLMMMMM...',
  '.LMHHHHLMMMM....',
  '..MMHHMMMMM.....',
  '...MMMMMMM......',
  '....MGGM........',
  '.....GG.........',
  '................',
  '................',
], cherryLegend)

const puffDeep = sprite('puffDeep', [
  '................',
  '...DDDMMM.......',
  '..DDMMMMMMMM....',
  '.DDMMMMMMMMMM...',
  '.DMMMMWDMMMMM...',
  '..MMMMMDMMMM....',
  '...MMMMMMMM.....',
  '....DDDDDD......',
  '.....GG.........',
  '................',
  '................',
  '................',
], cherryLegend)

const spray = sprite('spray', [
  '................',
  '..LLL...........',
  '.LLLLMMM........',
  'LLHHHMMMMM......',
  '.LHWWHMMMM......',
  '..MMHMMMM.......',
  '...MMMM.........',
  '....GG..........',
  '................',
  '................',
  '................',
  '................',
], cherryLegend)

const tuft = sprite('tuft', [
  '................',
  '................',
  '......MM........',
  '....MMLLM.......',
  '...MLHHMM.......',
  '....MHWMM.......',
  '.....MMG........',
  '......G.........',
  '................',
  '................',
  '................',
  '................',
], cherryLegend)

const petal = sprite('petal', [
  '.LL..',
  'LHHM.',
  '.LHM.',
  '..M..',
  '.....',
], cherryLegend)

const mound = sprite('mound', [
  '................',
  '....DDDDDD......',
  '..DDMMMMMMDD....',
  '.DMMMLLLLMMMD...',
  '.MMMLHHHHMMMM...',
  '.DMMMLLLMMMMD...',
  '..DDMMMMMMDD....',
  '...DDDDDDDD.....',
  '................',
  '................',
  '................',
  '................',
], bushLegend)

const moundBright = sprite('moundBright', [
  '................',
  '.....LLLL.......',
  '...LLHHHHLL.....',
  '..LLHHHHHHML....',
  '..LMHHHHHMML....',
  '...MMMLLMMM.....',
  '....DDMMDD......',
  '.....DDDD.......',
  '................',
  '................',
  '................',
  '................',
], bushLegend)

const moundDark = sprite('moundDark', [
  '................',
  '...DDDDDDD......',
  '..DDDDDDDDDD....',
  '.DDDMMMMMMDDD...',
  '.DDMMMMMMMMDD...',
  '..DDMMMMMMDD....',
  '...DDDDDDDD.....',
  '....DDDDDD......',
  '................',
  '................',
  '................',
  '................',
], bushLegend)

const bushTuft = sprite('bushTuft', [
  '................',
  '................',
  '.....MMM........',
  '...MMLLMM.......',
  '..MMLHHMM.......',
  '...MMGMM........',
  '....DDD.........',
  '................',
  '................',
  '................',
  '................',
  '................',
], bushLegend)

const bushBit = sprite('bushBit', [
  '.M.',
  'MLM',
  '.D.',
  '...',
  '...',
], bushLegend)

const clump = sprite('clump', [
  '................',
  '.....HH.LH......',
  '...HLLLLLLH.....',
  '..HLLLMMMMLL....',
  '.HLLMMMOMMLL....',
  '..LMMMDDMML.....',
  '...MMMMMMM......',
  '.....DDD........',
  '......S.........',
  '................',
  '................',
  '................',
], mapleLegend)

const clumpDeep = sprite('clumpDeep', [
  '................',
  '....DDM.MD......',
  '..DDMMMMMMD.....',
  '.DMMMMOOMMMM....',
  '.MMMOODDOMMM....',
  '..MMMDDDMM......',
  '...MMMMMM.......',
  '.....DDD........',
  '......S.........',
  '................',
  '................',
  '................',
], mapleLegend)

const clumpGold = sprite('clumpGold', [
  '................',
  '.....HH.HH......',
  '...HHLLLLHH.....',
  '..HLLLLLLLLL....',
  '.HLLLLOOLLLL....',
  '..LLLMOMLL......',
  '...LLMMML.......',
  '.....DD.........',
  '......S.........',
  '................',
  '................',
  '................',
], mapleLegend)

const mapleTuft = sprite('mapleTuft', [
  '................',
  '................',
  '.....LOL........',
  '....LOOOL.......',
  '...LMODOL.......',
  '....MMDM........',
  '.....S..........',
  '................',
  '................',
  '................',
  '................',
  '................',
], mapleLegend)

const mapleBit = sprite('mapleBit', [
  '.L.',
  'LOL',
  '.D.',
  '..S',
  '...',
], mapleLegend)

const byKind: Record<PlantKind, Record<string, Sprite>> = {
  cherry: { puff, puffDeep, spray, tuft, petal },
  bush: { mound, moundBright, moundDark, bushTuft, bushBit },
  maple: { clump, clumpDeep, clumpGold, mapleTuft, mapleBit },
}

export function foliageSprite(kind: PlantKind, name: string) {
  const found = byKind[kind][name]
  if (!found) throw new Error(`Missing ${kind} sprite ${name}`)
  return found
}

export function particleSprite(kind: PlantKind, variant: number) {
  if (kind === 'cherry') return variant % 2 === 0 ? petal : tuft
  if (kind === 'bush') return variant % 2 === 0 ? bushBit : bushTuft
  return variant % 2 === 0 ? mapleBit : mapleTuft
}
