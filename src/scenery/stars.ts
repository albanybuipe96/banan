/**
 * The family's eight-pointed stars, alive: they turn, ring within ring, so that their pattern is always
 * another; a light passes through them as through coloured glass. Typing turns them faster, and a
 * finished line sends a wave of gold through them all.
 */
import type { ThemeId } from '../../shared/learning'
import { seededRandom } from '@/domain/drills/random'
import { NO_LIFE, type Backdrop, type Life } from './backdrop'
import { birdsAt, showFoldedBird } from './birds'
import { fillDown, glow, type Brush, type Size } from './paint'
import { towards } from './scene'
import { STAR_LOOKS, type Glass, type StarLook } from './star-colours'

interface Star {
  /** Its place, for a window of 1440 by 960. */
  x: number
  y: number
  /** Half the side of its squares. */
  size: number
  glass: Glass
  /** How near it is: near stars move more. */
  depth: number
  turns: 1 | -1
}

const STARS: readonly Star[] = [
  { x: 560, y: 180, size: 88, glass: 'leaf', depth: 0.4, turns: 1 },
  { x: 1010, y: 640, size: 96, glass: 'deep', depth: 0.45, turns: -1 },
  { x: 60, y: 300, size: 84, glass: 'leaf', depth: 0.4, turns: -1 },
  { x: 930, y: 60, size: 74, glass: 'gold', depth: 0.5, turns: 1 },
  { x: 480, y: 620, size: 80, glass: 'gold', depth: 0.5, turns: -1 },
  { x: 1400, y: 520, size: 100, glass: 'deep', depth: 0.6, turns: 1 },
  { x: 1240, y: 210, size: 230, glass: 'leaf', depth: 0.8, turns: -1 },
  { x: 200, y: 640, size: 270, glass: 'deep', depth: 1, turns: 1 },
  { x: 760, y: 440, size: 130, glass: 'gold', depth: 0.75, turns: -1 },
  { x: 1190, y: 830, size: 170, glass: 'gold', depth: 0.95, turns: 1 },
  { x: 320, y: 90, size: 140, glass: 'gold', depth: 0.7, turns: 1 },
  { x: 720, y: 900, size: 130, glass: 'leaf', depth: 0.9, turns: -1 },
]

/** Each star has smaller ones inside, as in a leaded window; they turn against each other. */
const RINGS = [
  { share: 1, turn: 1 },
  { share: 0.78, turn: -1.4 },
  { share: 0.5, turn: 2.1 },
  { share: 0.26, turn: -3 },
] as const

const SPARKS = 34
const WAVE_TIME = 1500
const TURN = 0.00005
/** How much a character typed turns them, and how fast that dies away. */
const PUSH = 0.016
const MOST_PUSH = 0.5

/** The outline of two crossed squares, as a path to be drawn at any size. */
function starPath(size: number): Path2D {
  const far = size * Math.SQRT2
  const near = size / Math.cos(Math.PI / 8)
  const path = new Path2D()
  for (let point = 0; point < 16; point++) {
    const reach = point % 2 ? near : far
    const angle = (point * Math.PI) / 8
    path.lineTo(reach * Math.cos(angle), reach * Math.sin(angle))
  }
  path.closePath()
  return path
}

export class Stars implements Backdrop {
  private size: Size = { width: 0, height: 0 }
  private look: StarLook = STAR_LOOKS.green
  private readonly path = starPath(1)
  private time = 0
  private turned = 0
  private push = 0
  private wave: number | null = null
  private shadow = 0
  private life: Life = NO_LIFE
  private readonly sparks = Array.from({ length: SPARKS }, (_, index) => {
    const random = seededRandom(index + 3)
    return { x: random(), y: random(), pace: 0.4 + random(), size: 2.5 + random() * 5 }
  })

  fit(size: Size) {
    this.size = size
  }

  /** Puts on the colours of a theme. */
  wear(theme: ThemeId) {
    this.look = STAR_LOOKS[theme]
  }

  keep(life: Life) {
    this.life = life
  }
  travel(characters: number) {
    this.push = Math.min(this.push + characters * PUSH, MOST_PUSH)
  }
  shine() {
    this.wave = 0
  }
  shade() {
    this.shadow = 1
  }
  get isLively(): boolean {
    return (
      this.life.birds !== 'none' || this.push > 0.004 || this.wave !== null || this.shadow > 0.02
    )
  }

  move(ms: number) {
    this.time += ms
    const push = towards(this.push, 0, ms, 600)
    this.turned += ms * TURN + (this.push - push)
    this.push = push
    this.shadow = towards(this.shadow, 0, ms, 320)
    if (this.wave !== null && (this.wave += ms) > WAVE_TIME) this.wave = null
  }

  /** The light passing through them: from side to side, and up and down more slowly. */
  private get light(): [number, number] {
    const { width, height } = this.size
    return [
      width * (0.5 + 0.56 * Math.sin(this.time * 0.00021)),
      height * (0.45 + 0.4 * Math.sin(this.time * 0.00013 + 1)),
    ]
  }

  show(brush: Brush) {
    const { size, time, look } = this
    const { width, height } = size
    fillDown(brush, size, look.sky)
    // colours moving in the mist behind the stars
    const clouds = [
      [look.mist[0], 0.24, 0.0001],
      [look.mist[1], 0.72, 0.00013],
      [look.mist[2], 0.52, 0.00008],
    ] as const
    clouds.forEach(([colour, at, pace], index) =>
      glow(
        brush,
        width * (at + 0.2 * Math.sin(time * pace + index * 2)),
        height * (0.5 + 0.34 * Math.cos(time * pace * 1.3 + index)),
        height * 0.72,
        colour,
        'rgb(0 0 0 / 0%)',
      ),
    )
    for (const [index, star] of STARS.entries()) this.showStar(brush, star, index)
    const [x, y] = this.light
    glow(brush, x, y, height * 0.6, look.light, 'rgb(0 0 0 / 0%)')
    this.showBirds(brush)
    this.showSparks(brush)
    if (this.wave !== null) this.showWave(brush, this.wave)
    if (this.shadow > 0.01) {
      brush.fillStyle = `rgb(18 46 40 / ${this.shadow * 0.16})`
      brush.fillRect(0, 0, width, height)
    }
  }

  /** How much the wave lights what is at this place, from 0 to 1. */
  private waveAt(x: number, y: number): number {
    if (this.wave === null) return 0
    const { width, height } = this.size
    const front = (this.wave / WAVE_TIME) * width * 0.85
    const distance = Math.abs(Math.hypot(x - width / 2, y - height / 2) - front)
    return Math.max(1 - distance / 260, 0) * (1 - this.wave / WAVE_TIME)
  }

  private showStar(brush: Brush, star: Star, index: number) {
    const { width, height } = this.size
    const scale = Math.max(width / 1440, height / 960)
    const { depth, turns, glass } = star
    const sway = this.time * 0.00018
    const x = width / 2 + (star.x - 720) * scale + Math.sin(sway + index) * 34 * depth
    const y = height / 2 + (star.y - 480) * scale + Math.cos(sway * 1.3 + index * 2) * 26 * depth
    const [lightX, lightY] = this.light
    const lit = Math.max(1 - Math.hypot(x - lightX, y - lightY) / (height * 0.85), 0)
    const wave = this.waveAt(x, y)
    const size =
      star.size * scale * (1 + 0.035 * Math.sin(this.time * 0.0005 + index * 1.4) + wave * 0.16)
    const [pale, full] = this.look.glass[wave > 0.12 ? 'gold' : glass]
    brush.save()
    brush.translate(x, y)
    for (const ring of RINGS) {
      const reach = size * ring.share
      brush.save()
      brush.rotate(this.turned * turns * ring.turn * (1.5 - depth * 0.6) + index)
      brush.scale(reach, reach)
      const fill = brush.createLinearGradient(-1.2, -1.2, 1.2, 1.2)
      fill.addColorStop(0, pale)
      fill.addColorStop(1, full)
      brush.fillStyle = fill
      brush.globalAlpha = 0.2 + depth * 0.12 + lit * 0.16 + wave * 0.3
      brush.fill(this.path)
      brush.globalAlpha = 0.45 + lit * 0.5 + wave * 0.3
      brush.strokeStyle = this.look.line
      brush.lineWidth = (1.4 + depth * 0.9) / reach
      brush.stroke(this.path)
      brush.restore()
    }
    brush.restore()
  }

  private showBirds(brush: Brush) {
    const { glass, line } = this.look
    for (const distance of ['far', 'near'] as const) {
      brush.globalAlpha = distance === 'far' ? 0.6 : 0.92
      const kinds = distance === 'far' ? (['leaf', 'gold'] as const) : (['gold', 'deep'] as const)
      birdsAt(this.life.birds, distance, this.size, this.time).forEach((bird, index) => {
        const [pale, full] = glass[kinds[index % 2]!]
        showFoldedBird(brush, bird, { pale, full, line })
      })
    }
    brush.globalAlpha = 1
  }

  /** Small stars rising, coming and going. */
  private showSparks(brush: Brush) {
    const { width, height } = this.size
    for (const { x, y, pace, size } of this.sparks) {
      const left = width * (x + 0.02 * Math.sin(this.time * 0.0004 * pace + y * 20))
      const top =
        height * ((((y - this.time * 0.000014 * pace - this.turned * 0.05 * pace) % 1) + 1) % 1)
      const twinkle = Math.sin(this.time * 0.0011 * pace + x * 60) ** 2
      const wave = this.waveAt(left, top)
      brush.save()
      brush.translate(left, top)
      brush.rotate(this.time * 0.0004 * pace)
      brush.scale(size * (0.6 + twinkle * 0.6 + wave * 2), size * (0.6 + twinkle * 0.6 + wave * 2))
      brush.globalAlpha = 0.25 + twinkle * 0.7
      brush.fillStyle = wave > 0.1 ? this.look.wave : this.look.spark
      brush.fill(this.path)
      brush.restore()
    }
  }

  private showWave(brush: Brush, age: number) {
    const { width, height } = this.size
    const part = age / WAVE_TIME
    brush.save()
    brush.translate(width / 2, height / 2)
    brush.rotate(part * 0.5)
    for (const behind of [0, 0.07, 0.15]) {
      const reach = Math.max((part - behind) * width * 0.6, 1)
      brush.save()
      brush.scale(reach, reach)
      brush.globalAlpha = (1 - part) * (0.85 - behind * 3)
      brush.strokeStyle = this.look.wave
      brush.lineWidth = (9 - behind * 40) / reach
      brush.stroke(this.path)
      brush.restore()
    }
    brush.restore()
  }
}
