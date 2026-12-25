/** For the rain: a storm over a valley. The river rises with every word that lands. */
import type { Rain } from '@/domain/games/rain'
import { LIVES } from '@/domain/games/game'
import { seededRandom } from '@/domain/drills/random'
import {
  fillDown,
  paintCypress,
  paintClouds,
  paintRidge,
  paintSheet,
  showTiled,
  type Brush,
  type Sheet,
  type Size,
} from './paint'
import { towards, type Scene } from './scene'

const HILLS = [
  {
    seed: 11,
    base: 0.47,
    rise: 0.17,
    bumps: 5,
    octaves: 6,
    stops: [
      [0, '#4a6b77'],
      [0.5, '#5d7d84'],
    ],
  },
  {
    seed: 23,
    base: 0.6,
    rise: 0.13,
    bumps: 6,
    octaves: 6,
    stops: [
      [0, '#28474f'],
      [0.6, '#47686c'],
    ],
  },
  {
    seed: 5,
    base: 0.76,
    rise: 0.1,
    bumps: 4,
    octaves: 5,
    stops: [
      [0, '#122e2f'],
      [0.8, '#1d3f3d'],
    ],
  },
] as const

/** A line of hills with mist at its foot, and trees on the nearer ones. */
function paintHill(brush: Brush, size: Size, index: number) {
  const line = paintRidge(brush, size, HILLS[index]!)
  const random = seededRandom(70 + index)
  if (index > 0) {
    const trees = index === 1 ? 70 : 46
    const colour = index === 1 ? '#1d3a42' : '#0a2022'
    for (let tree = 0; tree < trees; tree++) {
      // in groves, not in a row
      const grove = Math.floor(random() * 6)
      const x = size.width * ((grove + 0.5) / 6 + (random() - 0.5) * 0.15)
      const tall = size.height * (index === 1 ? 0.035 : 0.085) * (0.55 + random() * 0.6)
      paintCypress(brush, x, line(x) + 5, tall, colour)
    }
  }
  brush.save()
  brush.globalCompositeOperation = 'source-atop'
  const top = size.height * (HILLS[index]!.base + 0.02)
  const mist = brush.createLinearGradient(0, top, 0, top + size.height * 0.2)
  mist.addColorStop(0, 'rgb(150 176 178 / 0%)')
  mist.addColorStop(1, `rgb(150 176 178 / ${[46, 30, 0][index]}%)`)
  brush.fillStyle = mist
  brush.fillRect(0, top, size.width, size.height)
  brush.restore()
}

interface Bolt {
  points: [number, number][]
  branch: [number, number][]
  age: number
}

const DROPS = 420
/** Milliseconds a flash takes to go, and the least between two: a storm, not a strobe. */
const FLASH = 520
const LEAST_BETWEEN = 3800

export class Storm implements Scene<Rain> {
  private size: Size = { width: 0, height: 0 }
  private sky!: Sheet
  private clouds: Sheet[] = []
  private hills: Sheet[] = []
  private readonly random = seededRandom(7)
  private readonly drops = Array.from({ length: DROPS }, () => ({
    x: this.random(),
    y: this.random(),
    depth: 0.35 + this.random() * 0.65,
  }))
  private time = 0
  private water = 0
  private fury = 0
  private lives = LIVES
  private bolt: Bolt | null = null
  private untilBolt = 2500

  fit(size: Size, sharpness: number) {
    this.size = size
    this.sky = paintSheet(size, 0.5, (brush, whole) =>
      fillDown(brush, whole, [
        [0, '#0a171f'],
        [0.3, '#1b3440'],
        [0.55, '#5f7f84'],
        [0.7, '#93a79f'],
        [1, '#2b474a'],
      ]),
    )
    const wide = { width: size.width * 1.4, height: size.height }
    this.clouds = [
      {
        seed: 3,
        count: 46,
        y: 0.06,
        spread: 0.3,
        light: 'rgb(150 172 178 / 26%)',
        dark: 'rgb(16 32 40 / 60%)',
      },
      {
        seed: 8,
        count: 34,
        y: 0.0,
        spread: 0.24,
        light: 'rgb(96 120 130 / 22%)',
        dark: 'rgb(6 15 20 / 78%)',
      },
    ].map((look) => paintSheet(wide, 0.5, (brush, whole) => paintClouds(brush, whole, look)))
    this.hills = HILLS.map((_, index) =>
      paintSheet(size, sharpness, (brush, whole) => paintHill(brush, whole, index)),
    )
  }

  move(ms: number, game: Rain) {
    this.time += ms
    this.fury = towards(this.fury, Math.min(game.score / 40, 1), ms, 1500)
    this.water = towards(this.water, (LIVES - game.lives) / LIVES, ms, 900)
    const hasLanded = game.lives < this.lives
    this.lives = game.lives
    if (this.bolt && (this.bolt.age += ms) > FLASH) this.bolt = null
    this.untilBolt -= ms
    if (this.untilBolt <= 0 || (hasLanded && !this.bolt)) {
      this.bolt = this.strike()
      this.untilBolt = LEAST_BETWEEN + this.random() * (9000 - 5000 * this.fury)
    }
  }

  private strike(): Bolt {
    const { width, height } = this.size
    const walk = (x: number, y: number, end: number, wander: number) => {
      const points: [number, number][] = [[x, y]]
      while (y < end) {
        y += height * (0.02 + this.random() * 0.035)
        x += (this.random() - 0.5) * wander
        points.push([x, y])
      }
      return points
    }
    const start = width * (0.08 + this.random() * 0.84)
    const points = walk(start, height * 0.06, height * (0.42 + this.random() * 0.12), width * 0.05)
    const [x, y] = points[Math.floor(points.length / 2)]!
    return { points, branch: walk(x, y, y + height * 0.14, width * 0.07), age: 0 }
  }

  show(brush: Brush) {
    const { size, time } = this
    const flash = this.bolt ? (1 - this.bolt.age / FLASH) ** 2 : 0
    brush.drawImage(this.sky.image, 0, 0, size.width, size.height)
    showTiled(brush, this.clouds[0]!, time * 0.008, 0, size.width)
    if (this.bolt) this.showBolt(brush, this.bolt, flash)
    showTiled(brush, this.clouds[1]!, time * 0.02, 0, size.width)
    this.hills.forEach((hill, index) => {
      brush.drawImage(hill.image, 0, 0, size.width, size.height)
      if (index === 1) this.showWater(brush)
    })
    this.showRain(brush)
    if (flash) {
      brush.fillStyle = `rgb(214 230 240 / ${flash * 0.3})`
      brush.fillRect(0, 0, size.width, size.height)
    }
  }

  private showWater(brush: Brush) {
    const { width, height } = this.size
    const top = height * (0.735 - this.water * 0.2)
    const fill = brush.createLinearGradient(0, top, 0, height)
    fill.addColorStop(0, '#9db7b4')
    fill.addColorStop(0.12, '#54777c')
    fill.addColorStop(1, '#12282d')
    brush.fillStyle = fill
    brush.beginPath()
    brush.moveTo(0, height)
    for (let x = 0; x <= width; x += 12) {
      brush.lineTo(
        x,
        top +
          Math.sin(x * 0.012 + this.time * 0.0016) * 3 +
          Math.sin(x * 0.031 - this.time * 0.0023) * 2,
      )
    }
    brush.lineTo(width, height)
    brush.fill()
    brush.strokeStyle = 'rgb(222 236 232 / 28%)'
    brush.lineWidth = 1.2
    for (let line = 0; line < 22; line++) {
      const y = top + 8 + line * line * 0.9
      const x = ((line * 377 + this.time * 0.02 * (1 + (line % 3))) % (width + 200)) - 100
      brush.beginPath()
      brush.moveTo(x, y)
      brush.lineTo(x + 40 + line * 5, y)
      brush.stroke()
    }
  }

  private showRain(brush: Brush) {
    const { width, height } = this.size
    const count = DROPS * (0.35 + 0.65 * this.fury)
    brush.lineCap = 'round'
    for (const { x, y, depth } of this.drops.slice(0, count)) {
      const fallen = (y + this.time * 0.0009 * depth) % 1.1
      const across = (((x - fallen * 0.16) % 1) + 1) % 1
      const long = 16 * depth + 8
      brush.strokeStyle = `rgb(206 224 230 / ${0.1 + depth * 0.22})`
      brush.lineWidth = depth * 1.4
      brush.beginPath()
      brush.moveTo(across * width, fallen * height)
      brush.lineTo(across * width - long * 0.22, fallen * height + long)
      brush.stroke()
    }
  }

  private showBolt(brush: Brush, { points, branch }: Bolt, flash: number) {
    brush.save()
    brush.lineJoin = 'round'
    brush.shadowColor = '#cfe6ff'
    brush.shadowBlur = 26
    const lines = [
      [points, 3.4],
      [branch, 1.6],
    ] as const
    for (const [line, thick] of lines) {
      brush.strokeStyle = `rgb(240 248 255 / ${Math.min(flash * 1.6, 1)})`
      brush.lineWidth = thick
      brush.beginPath()
      line.forEach(([x, y], index) => (index ? brush.lineTo(x, y) : brush.moveTo(x, y)))
      brush.stroke()
    }
    brush.restore()
  }
}
