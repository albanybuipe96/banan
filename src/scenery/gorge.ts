/** For the chain: a gorge at dusk, which the chain crosses link by link. Broken, it falls. */
import type { Chain } from '@/domain/games/chain'
import { seededRandom } from '@/domain/drills/random'
import { smoothNoise } from './noise'
import {
  fillDown,
  glow,
  paintClouds,
  paintRidge,
  paintSheet,
  paintStars,
  showTiled,
  type Brush,
  type Sheet,
  type Size,
} from './paint'
import { towards, type Scene } from './scene'

/** Links from one side to the other; then another strand is begun over it. */
export const LINKS_ACROSS = 20
const STRANDS_SHOWN = 3
const [EDGE, HIGH, SAG] = [0.145, 0.235, 0.075]

const RIDGES = [
  {
    seed: 31,
    base: 0.5,
    rise: 0.2,
    bumps: 5,
    octaves: 6,
    stops: [
      [0, '#8a5a78'],
      [0.45, '#c98479'],
    ],
  },
  {
    seed: 77,
    base: 0.62,
    rise: 0.16,
    bumps: 6,
    octaves: 6,
    stops: [
      [0, '#573d64'],
      [0.5, '#94616f'],
    ],
  },
  {
    seed: 52,
    base: 0.78,
    rise: 0.12,
    bumps: 5,
    octaves: 6,
    stops: [
      [0, '#33284b'],
      [0.7, '#5c4059'],
    ],
  },
] as const

interface Falling {
  x: number
  y: number
  turn: number
  vx: number
  vy: number
  spin: number
  isGold: boolean
}

/** One wall of the gorge: broken rock in steps, lit on the side of the sunset. */
function paintCliff(brush: Brush, { width, height }: Size, isRight: boolean) {
  const side = (x: number) => (isRight ? width - x : x)
  const layers = [
    { seed: 91, reach: 0.185, colour: '#3a2746', edge: '#a8605f' },
    { seed: 17, reach: 0.15, colour: '#261a35', edge: '#7a4257' },
    { seed: 64, reach: 0.105, colour: '#150f22', edge: '#3d2440' },
  ]
  for (const { seed, reach, colour, edge } of layers) {
    const noise = smoothNoise(seed + (isRight ? 5 : 0), 7, 5)
    const top = height * (HIGH + 0.035 - (0.185 - reach) * 1.6)
    // rock breaks in ledges: the noise is held for a while, then gives way
    const face = (y: number) => {
      const ledge = noise(Math.round((y / height) * 26) / 26)
      return (
        width *
        (reach + (ledge - 0.5) * 0.055 + (noise(y / height) - 0.5) * 0.03 - (y / height) * 0.035)
      )
    }
    brush.beginPath()
    brush.moveTo(side(0), top - height * 0.05)
    for (let x = 0; x < face(top); x += 6) {
      brush.lineTo(
        side(x),
        top - height * 0.05 * (1 - x / face(top)) + (noise(x / width + 0.4) - 0.5) * 16,
      )
    }
    for (let y = top; y <= height; y += 5) brush.lineTo(side(face(y)), y)
    brush.lineTo(side(0), height)
    brush.closePath()
    const fill = brush.createLinearGradient(side(0), 0, side(width * reach * 1.15), 0)
    fill.addColorStop(0, colour)
    fill.addColorStop(0.72, colour)
    fill.addColorStop(1, edge)
    brush.fillStyle = fill
    brush.fill()
    brush.save()
    brush.clip()
    const random = seededRandom(seed)
    brush.lineWidth = 1.5
    for (let crack = 0; crack < 34; crack++) {
      const y = top + random() * (height - top)
      const x = random() * width * reach
      brush.strokeStyle = `rgb(8 4 16 / ${0.12 + random() * 0.3})`
      brush.beginPath()
      brush.moveTo(side(x), y)
      brush.lineTo(side(x + 14 + random() * 40), y + 6 + random() * 40)
      brush.lineTo(side(x + 10 + random() * 30), y + 40 + random() * 70)
      brush.stroke()
    }
    brush.restore()
  }
}

export class Gorge implements Scene<Chain> {
  private size: Size = { width: 0, height: 0 }
  private back!: Sheet
  private mist!: Sheet
  private front!: Sheet
  private links = 0
  private falling: Falling[] = []
  /** The link just added swings into its place. */
  private fresh = 0
  private time = 0
  private readonly random = seededRandom(4)

  fit(size: Size, sharpness: number) {
    this.size = size
    this.back = paintSheet(size, sharpness, (brush, whole) => {
      fillDown(brush, whole, [
        [0, '#15132e'],
        [0.22, '#3b2a56'],
        [0.4, '#8b4c6d'],
        [0.53, '#dd8465'],
        [0.63, '#f6bd82'],
      ])
      paintStars(brush, { width: whole.width, height: whole.height * 0.3 }, 130, 12)
      glow(
        brush,
        whole.width * 0.5,
        whole.height * 0.56,
        whole.height * 0.62,
        'rgb(255 196 120 / 48%)',
        'rgb(255 160 110 / 0%)',
      )
      for (const ridge of RIDGES) paintRidge(brush, whole, ridge)
      // the river far below, with the last of the light on it
      const river = brush.createLinearGradient(0, whole.height * 0.8, 0, whole.height)
      river.addColorStop(0, 'rgb(246 189 130 / 60%)')
      river.addColorStop(1, 'rgb(120 72 100 / 10%)')
      brush.fillStyle = river
      brush.beginPath()
      brush.moveTo(whole.width * 0.49, whole.height * 0.79)
      brush.bezierCurveTo(...at(whole, 0.56, 0.86), ...at(whole, 0.42, 0.9), ...at(whole, 0.4, 1))
      brush.lineTo(...at(whole, 0.6, 1))
      brush.bezierCurveTo(...at(whole, 0.5, 0.92), ...at(whole, 0.6, 0.86), ...at(whole, 0.5, 0.79))
      brush.fill()
    })
    this.mist = paintSheet({ width: size.width * 1.5, height: size.height }, 0.4, (brush, whole) =>
      paintClouds(brush, whole, {
        ...{ seed: 6, count: 40, y: 0.74, spread: 0.22 },
        ...{ light: 'rgb(255 214 190 / 15%)', dark: 'rgb(90 60 100 / 12%)' },
      }),
    )
    this.front = paintSheet(size, sharpness, (brush, whole) => {
      paintCliff(brush, whole, false)
      paintCliff(brush, whole, true)
    })
  }

  move(ms: number, game: Chain) {
    this.time += ms
    if (game.links > this.links) this.fresh = 1
    if (game.links < this.links) this.drop()
    this.links = game.links
    this.fresh = towards(this.fresh, 0, ms, 110)
    const seconds = ms / 1000
    for (const link of this.falling) {
      link.vy += this.size.height * 1.5 * seconds
      link.x += link.vx * seconds
      link.y += link.vy * seconds
      link.turn += link.spin * seconds
    }
    this.falling = this.falling.filter(({ y }) => y < this.size.height + 60)
  }

  /** Where a link hangs, and how it is turned. The chain is begun on the right. */
  private place(index: number) {
    const { width, height } = this.size
    const strand = Math.min(Math.floor(index / LINKS_ACROSS), STRANDS_SHOWN - 1)
    const along = ((index % LINKS_ACROSS) + 0.5) / LINKS_ACROSS
    const wind =
      Math.sin(this.time * 0.0011 + along * 3) * height * 0.004 * Math.sin(along * Math.PI)
    const curve = (u: number) => height * (HIGH - strand * 0.04 + SAG * 4 * u * (1 - u))
    const x = width * (1 - EDGE - along * (1 - EDGE * 2))
    const slope = (curve(along + 0.01) - curve(along - 0.01)) / (-0.02 * width * (1 - EDGE * 2))
    return { x, y: curve(along) + wind, turn: Math.atan(slope) }
  }

  private drop() {
    this.falling = Array.from(
      { length: Math.min(this.links, LINKS_ACROSS * STRANDS_SHOWN) },
      (_, index) => ({
        ...this.place(index),
        vx: (this.random() - 0.5) * 160,
        vy: -this.random() * 160,
        spin: (this.random() - 0.5) * 9,
        isGold: (index + 1) % 10 === 0,
      }),
    )
  }

  show(brush: Brush) {
    const { width, height } = this.size
    brush.drawImage(this.back.image, 0, 0, width, height)
    showTiled(brush, this.mist, this.time * 0.012, 0, width)
    brush.drawImage(this.front.image, 0, 0, width, height)
    this.showLamps(brush)
    const shown = Math.min(this.links, LINKS_ACROSS * STRANDS_SHOWN)
    const hidden = this.links - shown
    for (let index = 0; index < shown; index++) {
      const { x, y, turn } = this.place(index)
      const isFresh = index === shown - 1
      this.showLink(
        brush,
        x,
        y - (isFresh ? this.fresh * 46 : 0),
        turn + (isFresh ? this.fresh : 0),
        {
          isGold: (index + hidden + 1) % 10 === 0,
          isFlat: index % 2 === 1,
        },
      )
    }
    this.falling.forEach(({ x, y, turn, isGold }, index) =>
      this.showLink(brush, x, y, turn, { isGold, isFlat: index % 2 === 1 }),
    )
  }

  private showLink(
    brush: Brush,
    x: number,
    y: number,
    turn: number,
    look: { isGold: boolean; isFlat: boolean },
  ) {
    const long = (this.size.width * (1 - EDGE * 2)) / LINKS_ACROSS
    const [wide, tall] = [long * 0.68, long * (look.isFlat ? 0.09 : 0.21)]
    brush.save()
    brush.translate(x, y)
    brush.rotate(turn)
    brush.shadowColor = 'rgb(10 4 20 / 60%)'
    brush.shadowBlur = 8
    brush.shadowOffsetY = 4
    const metal = brush.createLinearGradient(0, -tall, 0, tall)
    const [light, middle, dark] = look.isGold
      ? ['#fff0bd', '#e0ad4b', '#8a5f1c']
      : ['#e9eef2', '#8c9aa8', '#3c4654']
    metal.addColorStop(0, light!)
    metal.addColorStop(0.45, middle!)
    metal.addColorStop(1, dark!)
    brush.strokeStyle = metal
    brush.lineWidth = long * 0.1
    brush.beginPath()
    brush.roundRect(-wide, -tall, wide * 2, tall * 2, tall)
    brush.stroke()
    brush.restore()
  }

  /** A lamp on each side, where the chain is fastened. */
  private showLamps(brush: Brush) {
    const { width, height } = this.size
    brush.save()
    brush.globalCompositeOperation = 'lighter'
    for (const [index, x] of [EDGE - 0.02, 1 - EDGE + 0.02].entries()) {
      const flicker =
        0.85 + 0.15 * Math.sin(this.time * 0.009 + index * 2) * Math.sin(this.time * 0.0037)
      glow(
        brush,
        x * width,
        height * HIGH,
        height * 0.15 * flicker,
        'rgb(255 176 84 / 55%)',
        'rgb(255 140 50 / 0%)',
      )
      glow(
        brush,
        x * width,
        height * HIGH,
        height * 0.012,
        'rgb(255 244 210)',
        'rgb(255 200 120 / 0%)',
      )
    }
    brush.restore()
  }
}

const at = ({ width, height }: Size, x: number, y: number): [number, number] => [
  width * x,
  height * y,
]
