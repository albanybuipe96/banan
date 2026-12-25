/** For the race: a desert road, going by as fast as one types. Each race won, the hour changes. */
import type { Race } from '@/domain/games/race'
import { seededRandom } from '@/domain/drills/random'
import {
  fillDown,
  glow,
  paintPalm,
  paintRidge,
  paintSheet,
  paintStars,
  showTiled,
  type Brush,
  type Sheet,
  type Size,
  type Stop,
} from './paint'
import { towards, type Scene } from './scene'

interface Hour {
  sky: readonly Stop[]
  stars: number
  /** The sun, or the moon: its place, its size and its light. */
  disc: { x: number; y: number; size: number; colour: string; light: string }
  /** The dunes, from the furthest to the nearest: crest and foot. */
  dunes: readonly (readonly [string, string])[]
  palms: string
}

const HOURS: readonly Hour[] = [
  {
    sky: [
      [0, '#231d4a'],
      [0.25, '#59336a'],
      [0.42, '#b3546a'],
      [0.56, '#ee9a5c'],
      [0.62, '#f9c67d'],
    ],
    stars: 60,
    disc: { x: 0.15, y: 0.5, size: 0.055, colour: '#ffe9b8', light: 'rgb(255 190 110 / 62%)' },
    dunes: [
      ['#a45c63', '#8d4d5e'],
      ['#8a4452', '#6d3650'],
      ['#6a3044', '#472440'],
      ['#3f1e35', '#22122a'],
    ],
    palms: '#2c1530',
  },
  {
    sky: [
      [0, '#050918'],
      [0.3, '#0d1a3a'],
      [0.5, '#1f3560'],
      [0.62, '#3b5680'],
    ],
    stars: 420,
    disc: { x: 0.74, y: 0.2, size: 0.042, colour: '#fbf4dc', light: 'rgb(190 210 255 / 34%)' },
    dunes: [
      ['#3a527a', '#2a3f66'],
      ['#2b4068', '#1d2e52'],
      ['#1c2b4c', '#121e3a'],
      ['#101a33', '#080e20'],
    ],
    palms: '#0a1226',
  },
  {
    sky: [
      [0, '#1c3358'],
      [0.28, '#4d5f8c'],
      [0.45, '#c07f8f'],
      [0.57, '#f2b48a'],
      [0.62, '#f9d9a6'],
    ],
    stars: 24,
    disc: { x: 0.86, y: 0.52, size: 0.05, colour: '#fff3cf', light: 'rgb(255 214 150 / 58%)' },
    dunes: [
      ['#c08a7c', '#a87373'],
      ['#a06a63', '#83565f'],
      ['#7a4a4e', '#583745'],
      ['#49292f', '#2a1822'],
    ],
    palms: '#3a1f2c',
  },
]

/** How fast each line of dunes goes by, from the furthest. */
const SPEEDS = [0.05, 0.14, 0.34, 0.8]
/** Pixels of road for a character typed. */
const STRIDE = 34
const FADE = 1600

interface Painted {
  sky: Sheet
  dunes: Sheet[]
}

function paintDune(brush: Brush, size: Size, hour: Hour, index: number) {
  const [crest, foot] = hour.dunes[index]!
  const line = paintRidge(brush, size, {
    ...{ seed: 40 + index * 7, base: 0.585 + index * 0.085, rise: 0.035 + index * 0.016 },
    ...{ bumps: 3 + (index % 2), octaves: 2 },
    stops: [
      [0, crest],
      [0.75, foot],
    ],
  })
  // the side of each crest away from the light
  brush.save()
  brush.globalCompositeOperation = 'source-atop'
  for (let x = 0; x < size.width; x += 3) {
    const slope = line(x + 6) - line(x)
    if (slope <= 0) continue
    const y = line(x)
    const fill = brush.createLinearGradient(0, y, 0, y + size.height * 0.16)
    fill.addColorStop(0, `rgb(20 8 30 / ${Math.min(slope * 0.16, 0.34)})`)
    fill.addColorStop(1, 'rgb(20 8 30 / 0%)')
    brush.fillStyle = fill
    brush.fillRect(x, y, 3.5, size.height * 0.16)
  }
  brush.restore()
  const random = seededRandom(60 + index)
  if (index === 1)
    paintFort(
      brush,
      size.width * 0.63,
      line(size.width * 0.63) + 6,
      size.height * 0.05,
      hour.dunes[1]![1],
    )
  if (index === 0) return
  for (let grove = 0; grove < 3; grove++) {
    const middle = size.width * ((grove + 0.2 + random() * 0.5) / 3)
    for (let palm = 0; palm < 2 + index; palm++) {
      const x = middle + (random() - 0.5) * size.width * 0.05 * index
      const tall = size.height * (0.035 + index * 0.035) * (0.75 + random() * 0.5)
      paintPalm(
        brush,
        x,
        line(x) + 4,
        tall,
        index === 1 ? hour.dunes[2]![0] : hour.palms,
        (random() - 0.5) * 0.35,
      )
    }
  }
}

/** A small walled town with its dome and minaret, far away. */
function paintFort(brush: Brush, x: number, y: number, tall: number, colour: string) {
  brush.fillStyle = colour
  brush.fillRect(x - tall * 1.9, y - tall * 0.55, tall * 3.8, tall * 0.6)
  for (let tooth = -9; tooth <= 9; tooth++)
    brush.fillRect(x + tooth * tall * 0.2, y - tall * 0.63, tall * 0.1, tall * 0.1)
  brush.fillRect(x + tall * 0.75, y - tall * 1.7, tall * 0.2, tall * 1.6)
  brush.fillRect(x + tall * 0.68, y - tall * 1.35, tall * 0.34, tall * 0.07)
  brush.beginPath()
  brush.moveTo(x + tall * 0.75, y - tall * 1.7)
  brush.lineTo(x + tall * 0.85, y - tall * 2.05)
  brush.lineTo(x + tall * 0.95, y - tall * 1.7)
  brush.fill()
  brush.beginPath()
  brush.arc(x - tall * 0.35, y - tall * 0.55, tall * 0.48, Math.PI, 0)
  brush.fill()
}

export class Desert implements Scene<Race> {
  private size: Size = { width: 0, height: 0 }
  private sharpness = 1
  private now!: Painted
  private before: Painted | null = null
  private fade = 0
  private hour = 0
  private road = 0
  private goal = 0
  private typed = 0
  private speed = 0
  private time = 0
  private readonly sand = Array.from({ length: 70 }, (_, index) => {
    const random = seededRandom(index + 1)
    return { x: random(), y: 0.56 + random() * 0.42, long: 20 + random() * 70 }
  })

  fit(size: Size, sharpness: number) {
    this.size = size
    this.sharpness = sharpness
    this.before = null
    this.now = this.paint(HOURS[this.hour % HOURS.length]!)
  }

  private paint(hour: Hour): Painted {
    const { size } = this
    const sky = paintSheet(size, this.sharpness, (brush, whole) => {
      fillDown(brush, whole, hour.sky)
      paintStars(brush, { width: whole.width, height: whole.height * 0.5 }, hour.stars, 90)
      const [x, y] = [whole.width * hour.disc.x, whole.height * hour.disc.y]
      const radius = whole.height * hour.disc.size
      glow(brush, x, y, radius * 9, hour.disc.light, 'rgb(255 255 255 / 0%)')
      brush.fillStyle = hour.disc.colour
      brush.beginPath()
      brush.arc(x, y, radius, 0, Math.PI * 2)
      brush.fill()
    })
    const wide = { width: size.width * 1.6, height: size.height }
    const dunes = hour.dunes.map((_, index) =>
      paintSheet(wide, this.sharpness, (brush, whole) => paintDune(brush, whole, hour, index)),
    )
    return { sky, dunes }
  }

  move(ms: number, game: Race) {
    this.time += ms
    this.goal += Math.max(game.typed - this.typed, 0) * STRIDE
    this.typed = game.typed
    const road = towards(this.road, this.goal, ms, 420)
    this.speed = towards(this.speed, (road - this.road) / Math.max(ms, 1), ms, 200)
    this.road = road
    this.fade = Math.max(this.fade - ms, 0)
    if (!this.fade) this.before = null
    if (game.won !== this.hour) {
      this.hour = game.won
      this.before = this.now
      this.fade = FADE
      this.now = this.paint(HOURS[this.hour % HOURS.length]!)
    }
  }

  show(brush: Brush) {
    this.showHour(brush, this.now)
    if (this.before) {
      brush.save()
      brush.globalAlpha = this.fade / FADE
      this.showHour(brush, this.before)
      brush.restore()
    }
    const { width, height } = this.size
    // the wind, stronger the faster one goes
    brush.lineWidth = 1.2
    for (const { x, y, long } of this.sand) {
      const at = (((x + this.time * 0.00004 + this.road * 0.0011) % 1.2) + 1.2) % 1.2
      brush.strokeStyle = `rgb(255 232 196 / ${Math.min(0.05 + this.speed * 0.5, 0.35)})`
      brush.beginPath()
      brush.moveTo(at * width - 80, y * height)
      brush.lineTo(at * width - 80 - long * (0.4 + this.speed * 3), y * height + 1.5)
      brush.stroke()
    }
  }

  /** The road is run from right to left, so the land goes by to the right. */
  private showHour(brush: Brush, { sky, dunes }: Painted) {
    brush.drawImage(sky.image, 0, 0, this.size.width, this.size.height)
    dunes.forEach((dune, index) =>
      showTiled(
        brush,
        dune,
        -this.road * SPEEDS[index]! - this.time * 0.002 * index,
        0,
        this.size.width,
      ),
    )
  }
}
