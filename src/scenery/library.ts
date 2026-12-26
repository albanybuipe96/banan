/** For memory: an old library at night. Its lamps sink when the line hides, and more are lit as
 *  lines are remembered. */
import type { Memory } from '@/domain/games/memory'
import { seededRandom } from '@/domain/drills/random'
import {
  fillDown,
  glow,
  paintSheet,
  paintStars,
  pointedArch,
  type Brush,
  type Sheet,
  type Size,
} from './paint'
import { towards, type Scene } from './scene'

/** The lamps: across, how far down, and how large. The first are lit from the beginning. */
const LAMPS = [
  { x: 0.31, y: 0.27, size: 1 },
  { x: 0.69, y: 0.27, size: 1 },
  { x: 0.12, y: 0.36, size: 1.25 },
  { x: 0.88, y: 0.36, size: 1.25 },
  { x: 0.42, y: 0.2, size: 0.72 },
  { x: 0.58, y: 0.2, size: 0.72 },
] as const
const LIT_AT_FIRST = 2
const LINES_A_LAMP = 2

const SPINES = [
  '#6e2a25',
  '#23463b',
  '#2b3b5e',
  '#7d5a26',
  '#4c2f45',
  '#5b3a1f',
  '#324d52',
  '#833f2a',
]

/** Shelves full of books, from the floor up. */
function paintShelves(
  brush: Brush,
  x: number,
  y: number,
  wide: number,
  tall: number,
  seed: number,
) {
  const random = seededRandom(seed)
  const rows = 7
  const row = tall / rows
  brush.fillStyle = '#1b0f08'
  brush.fillRect(x, y, wide, tall)
  for (let level = 0; level < rows; level++) {
    const foot = y + row * (level + 1) - row * 0.11
    for (let at = x + 6; at < x + wide - 12;) {
      const thick = row * (0.09 + random() * 0.13)
      const high = row * (0.56 + random() * 0.26)
      if (random() < 0.07) {
        at += thick * 2.5
        continue
      }
      const colour = SPINES[Math.floor(random() * SPINES.length)]!
      const fill = brush.createLinearGradient(at, 0, at + thick, 0)
      fill.addColorStop(0, colour)
      fill.addColorStop(0.4, colour)
      fill.addColorStop(1, '#140b07')
      brush.fillStyle = fill
      brush.fillRect(at, foot - high, thick - 1, high)
      brush.fillStyle = `rgb(222 178 96 / ${0.25 + random() * 0.4})`
      brush.fillRect(at + 1, foot - high * 0.84, thick - 3, 1.6)
      brush.fillRect(at + 1, foot - high * 0.2, thick - 3, 1.6)
      at += thick
    }
    const wood = brush.createLinearGradient(0, foot, 0, foot + row * 0.11)
    wood.addColorStop(0, '#7a4c28')
    wood.addColorStop(1, '#2c180c')
    brush.fillStyle = wood
    brush.fillRect(x, foot, wide, row * 0.11)
  }
  brush.fillStyle = '#4a2b16'
  for (const post of [x, x + wide / 2 - 4, x + wide - 9]) brush.fillRect(post, y, 9, tall)
}

/** The night through the great arch: stars, a moon, and the domes of the town. */
function paintNight(brush: Brush, size: Size, x: number, foot: number, wide: number, tall: number) {
  brush.save()
  pointedArch(brush, x, foot, wide, tall)
  brush.clip()
  fillDown(brush, size, [
    [0, '#070d22'],
    [0.35, '#152a50'],
    [0.62, '#3f5f86'],
    [0.75, '#6f86a0'],
  ])
  brush.save()
  brush.translate(x - wide / 2, foot - tall)
  paintStars(brush, { width: wide, height: tall * 0.75 }, 150, 21)
  brush.restore()
  glow(
    brush,
    x + wide * 0.13,
    foot - tall * 0.68,
    tall * 0.4,
    'rgb(200 216 255 / 34%)',
    'rgb(160 190 255 / 0%)',
  )
  brush.fillStyle = '#fdf6df'
  brush.beginPath()
  brush.arc(x + wide * 0.13, foot - tall * 0.8, tall * 0.036, 0, Math.PI * 2)
  brush.fill()
  paintTown(brush, x, foot - tall * 0.31, wide, tall)
  brush.restore()
}

function paintTown(brush: Brush, x: number, foot: number, wide: number, tall: number) {
  const random = seededRandom(33)
  brush.fillStyle = '#0d1a33'
  brush.fillRect(x - wide / 2, foot, wide, tall)
  for (let at = -0.5; at < 0.5; at += 0.06 + random() * 0.05) {
    const [left, high, across] = [
      x + at * wide,
      tall * (0.04 + random() * 0.09),
      wide * (0.06 + random() * 0.05),
    ]
    brush.fillRect(left, foot - high, across, high + 2)
    if (random() < 0.4) {
      brush.beginPath()
      brush.arc(left + across / 2, foot - high, across * 0.36, Math.PI, 0)
      brush.fill()
    }
  }
  for (const at of [-0.27, 0.33]) {
    brush.fillRect(x + at * wide - 5, foot - tall * 0.34, 10, tall * 0.36)
    brush.fillRect(x + at * wide - 9, foot - tall * 0.27, 18, 4)
    brush.beginPath()
    brush.moveTo(x + at * wide - 6, foot - tall * 0.34)
    brush.lineTo(x + at * wide, foot - tall * 0.41)
    brush.lineTo(x + at * wide + 6, foot - tall * 0.34)
    brush.fill()
  }
}

/** Each arch frames the one behind it, darker as it comes near. */
function paintHall(brush: Brush, size: Size) {
  const { width, height } = size
  fillDown(brush, size, [
    [0, '#1c1009'],
    [0.6, '#3a2212'],
    [1, '#170c07'],
  ])
  const foot = height * 0.9
  paintShelves(brush, width * 0.2, height * 0.16, width * 0.16, foot - height * 0.16, 5)
  paintShelves(brush, width * 0.64, height * 0.16, width * 0.16, foot - height * 0.16, 9)
  paintNight(brush, size, width / 2, foot, width * 0.27, height * 0.78)
  paintFrame(brush, width / 2, foot, width * 0.27, height * 0.78, width * 0.018)
  paintShelves(brush, -8, height * 0.04, width * 0.2, height, 14)
  paintShelves(brush, width * 0.8 + 8, height * 0.04, width * 0.2, height, 27)
  const floor = brush.createLinearGradient(0, foot - height * 0.02, 0, height)
  floor.addColorStop(0, '#4d2d18')
  floor.addColorStop(1, '#140a06')
  brush.fillStyle = floor
  brush.fillRect(width * 0.2, foot, width * 0.6, height - foot)
}

/** Stone around an arch, in two colours by turns. */
function paintFrame(
  brush: Brush,
  x: number,
  foot: number,
  wide: number,
  tall: number,
  thick: number,
) {
  brush.save()
  brush.lineWidth = thick
  brush.strokeStyle = '#c79a5b'
  pointedArch(brush, x, foot, wide + thick, tall + thick / 2)
  brush.stroke()
  brush.strokeStyle = '#7c3f2a'
  brush.setLineDash([thick * 1.5, thick * 1.5])
  pointedArch(brush, x, foot, wide + thick, tall + thick / 2)
  brush.stroke()
  brush.setLineDash([])
  brush.lineWidth = 2
  brush.strokeStyle = 'rgb(255 226 160 / 55%)'
  pointedArch(brush, x, foot, wide, tall)
  brush.stroke()
  brush.restore()
}

export class Library implements Scene<Memory> {
  private size: Size = { width: 0, height: 0 }
  private hall!: Sheet
  private time = 0
  /** 1 while the line is seen, less while it is hidden. */
  private light = 1
  private readonly lit: number[] = LAMPS.map((_, index) => (index < LIT_AT_FIRST ? 1 : 0))
  private readonly dust = Array.from({ length: 60 }, (_, index) => {
    const random = seededRandom(index + 9)
    return { x: random(), y: random(), pace: 0.4 + random(), size: 0.6 + random() * 1.3 }
  })

  fit(size: Size, sharpness: number) {
    this.size = size
    this.hall = paintSheet(size, sharpness, paintHall)
  }

  move(ms: number, game: Memory) {
    this.time += ms
    const goal = { seen: 1, typed: 0.4, missed: 0.12, done: 1 }[game.phase]
    this.light = towards(this.light, goal, ms, game.phase === 'missed' ? 90 : 420)
    const count = LIT_AT_FIRST + Math.floor(game.remembered / LINES_A_LAMP)
    LAMPS.forEach((_, index) => {
      this.lit[index] = towards(this.lit[index]!, index < count ? 1 : 0, ms, 700)
    })
  }

  show(brush: Brush) {
    const { width, height } = this.size
    brush.drawImage(this.hall.image, 0, 0, width, height)
    brush.fillStyle = `rgb(8 4 6 / ${0.62 - this.light * 0.3})`
    brush.fillRect(0, 0, width, height)
    brush.save()
    brush.globalCompositeOperation = 'lighter'
    LAMPS.forEach(({ x, y, size }, index) => {
      const flicker =
        0.9 + 0.1 * Math.sin(this.time * 0.008 + index * 1.9) * Math.sin(this.time * 0.0031 + index)
      const strength = this.lit[index]! * this.light * flicker
      const warm = `rgb(255 170 78 / ${0.5 * strength})`
      glow(brush, x * width, y * height, height * 0.42 * size, warm, 'rgb(255 130 40 / 0%)')
    })
    for (const { x, y, pace, size } of this.dust) {
      const [left, top] = [
        (x + this.time * 0.0000085 * pace) % 1,
        (((y - this.time * 0.000012 * pace) % 1) + 1) % 1,
      ]
      const shine = 0.5 + 0.5 * Math.sin(this.time * 0.001 * pace + x * 40)
      brush.fillStyle = `rgb(255 214 150 / ${shine * this.light * 0.4})`
      brush.fillRect(left * width, top * height, size, size)
    }
    brush.restore()
    LAMPS.forEach((lamp, index) => this.showLamp(brush, lamp, this.lit[index]!))
  }

  /** A glass lamp on its three chains, as in the mosques. */
  private showLamp(brush: Brush, { x, y, size }: (typeof LAMPS)[number], lit: number) {
    const { width, height } = this.size
    const tall = height * 0.075 * size
    brush.save()
    brush.translate(x * width, y * height)
    brush.rotate(Math.sin(this.time * 0.0007 + x * 9) * 0.02)
    brush.strokeStyle = '#8d6a35'
    brush.lineWidth = 1.4
    for (const side of [-0.3, 0, 0.3]) {
      brush.beginPath()
      brush.moveTo(0, -height)
      brush.lineTo(0, -tall * 1.3)
      brush.lineTo(side * tall, -tall * 0.42)
      brush.stroke()
    }
    const glass = brush.createLinearGradient(0, -tall * 0.5, 0, tall * 0.5)
    const light = lit * (0.35 + 0.65 * this.light)
    glass.addColorStop(0, `rgb(255 224 160 / ${0.3 + 0.6 * light})`)
    glass.addColorStop(0.5, `rgb(255 190 96 / ${0.3 + 0.7 * light})`)
    glass.addColorStop(1, `rgb(150 84 34 / ${0.5 + 0.4 * light})`)
    brush.fillStyle = glass
    brush.beginPath()
    brush.moveTo(-tall * 0.34, -tall * 0.5)
    brush.quadraticCurveTo(-tall * 0.12, -tall * 0.2, -tall * 0.38, tall * 0.05)
    brush.quadraticCurveTo(-tall * 0.3, tall * 0.42, 0, tall * 0.5)
    brush.quadraticCurveTo(tall * 0.3, tall * 0.42, tall * 0.38, tall * 0.05)
    brush.quadraticCurveTo(tall * 0.12, -tall * 0.2, tall * 0.34, -tall * 0.5)
    brush.closePath()
    brush.fill()
    brush.strokeStyle = '#caa050'
    brush.lineWidth = 1.6
    brush.stroke()
    brush.restore()
  }
}
