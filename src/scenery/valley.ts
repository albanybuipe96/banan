/**
 * The valley behind the whole app: sky, mountains, a lake with a town on its shore, and wooded hills.
 * Typing carries one through it, a finished line lights it up, and a mistake throws a shadow over it.
 */
import { seededRandom } from '@/domain/drills/random'
import {
  glow,
  paintClouds,
  paintSheet,
  showTiled,
  type Brush,
  type Sheet,
  type Size,
} from './paint'
import { NO_LIFE, type Backdrop, type Life } from './backdrop'
import { birdsAt, showBird, type Distance } from './birds'
import { showFish } from './fish'
import { towards } from './scene'
import { LANDS, PAINTERS, paintSky, SHORE, SPEEDS, type Land } from './valley-lands'
import { HOURS, type HourId, type HourLook } from './valley-hours'

const FADE = 2400
const STAR_FALLS_EVERY = 14_000
const STAR_FALLS_FOR = 1100
const MOTES = 46
/** Pixels of the nearest hill for a character typed. */
const STRIDE = 9

interface Painted {
  look: HourLook
  sky: Sheet
  clouds: Sheet[]
  lands: Record<Land, Sheet>
}

export class Valley implements Backdrop {
  private size: Size = { width: 0, height: 0 }
  private sharpness = 1
  private hour: HourId = 'day'
  private now: Painted | null = null
  private before: Painted | null = null
  private fade = 0
  private time = 0
  private road = 0
  private goal = 0
  private light = 0
  private shadow = 0
  private life: Life = NO_LIFE
  private readonly motes = Array.from({ length: MOTES }, (_, index) => {
    const random = seededRandom(index + 40)
    return { x: random(), y: 0.3 + random() * 0.65, pace: 0.4 + random(), size: 1 + random() * 1.8 }
  })

  fit(size: Size, sharpness: number) {
    this.size = size
    this.sharpness = sharpness
    this.before = null
    this.now = this.paint(HOURS[this.hour])
  }

  /** Turns to another hour, the one fading into the other. */
  turnTo(hour: HourId) {
    if (hour === this.hour) return
    this.hour = hour
    if (!this.now) return
    this.before = this.now
    this.fade = FADE
    this.now = this.paint(HOURS[hour])
  }

  keep(life: Life) {
    this.life = life
  }
  travel(characters: number) {
    this.goal += characters * STRIDE
  }
  shine() {
    this.light = 1
  }
  shade() {
    this.shadow = 1
  }
  get isLively(): boolean {
    // wings and fins look stiff when shown less often
    if (this.life.birds !== 'none' || this.life.fish !== 'none') return true
    return this.goal - this.road > 4 || this.light > 0.02 || this.shadow > 0.02 || this.fade > 0
  }

  private paint(look: HourLook): Painted {
    const { size, sharpness } = this
    const wide = { width: size.width * 1.5, height: size.height }
    const land = (name: Land) =>
      paintSheet(wide, sharpness, (brush, whole) => PAINTERS[name](brush, whole, look))
    return {
      look,
      sky: paintSheet(size, sharpness, (brush, whole) => paintSky(brush, whole, look)),
      clouds: [
        { seed: 3, count: 26, y: 0.3, spread: 0.2 },
        { seed: 15, count: 22, y: 0.13, spread: 0.2 },
      ].map((heap) =>
        paintSheet(wide, 0.5, (brush, whole) =>
          paintClouds(brush, whole, { ...heap, ...look.clouds }),
        ),
      ),
      lands: Object.fromEntries(LANDS.map((name) => [name, land(name)])) as Record<Land, Sheet>,
    }
  }

  move(ms: number) {
    this.time += ms
    // even at rest the land goes by, slower than a walk
    this.goal += ms * 0.0022
    this.road = towards(this.road, this.goal, ms, 650)
    this.light = towards(this.light, 0, ms, 900)
    this.shadow = towards(this.shadow, 0, ms, 320)
    this.fade = Math.max(this.fade - ms, 0)
    if (!this.fade) this.before = null
  }

  show(brush: Brush) {
    if (!this.now) return
    this.showHour(brush, this.now)
    if (this.before) {
      brush.save()
      brush.globalAlpha = this.fade / FADE
      this.showHour(brush, this.before)
      brush.restore()
    }
    if (HOURS[this.hour].stars > 200) this.showFallingStar(brush)
    this.showMotes(brush)
    if (this.light > 0.01) this.showLight(brush)
    if (this.shadow > 0.01) {
      brush.fillStyle = `rgb(16 14 34 / ${this.shadow * 0.2})`
      brush.fillRect(0, 0, this.size.width, this.size.height)
    }
  }

  private showHour(brush: Brush, { look, sky, clouds, lands }: Painted) {
    const { width, height } = this.size
    const land = (name: Land) => showTiled(brush, lands[name], -this.road * SPEEDS[name], 0, width)
    brush.drawImage(sky.image, 0, 0, width, height)
    showTiled(brush, clouds[0]!, this.time * 0.006, 0, width)
    land('far')
    this.showBirds(brush, look, 'far')
    land('middle')
    showTiled(brush, clouds[1]!, this.time * 0.013, 0, width)
    this.showLake(brush, look)
    const { time, road, life } = this
    showFish(brush, this.size, { time, road, amount: life.fish }, look.fish)
    land('shore')
    this.showBirds(brush, look, 'near')
    land('hill')
    land('near')
  }

  private showBirds(brush: Brush, look: HourLook, distance: Distance) {
    for (const bird of birdsAt(this.life.birds, distance, this.size, this.time)) {
      showBird(brush, bird, look.birds[distance])
    }
  }

  /** The lake, with the light of the sky on it, broken by small waves. */
  private showLake(brush: Brush, look: HourLook) {
    const { width, height } = this.size
    const top = height * SHORE
    const fill = brush.createLinearGradient(0, top, 0, height * 0.86)
    fill.addColorStop(0, look.water[0])
    fill.addColorStop(1, look.water[1])
    brush.fillStyle = fill
    brush.fillRect(0, top, width, height - top)
    brush.lineCap = 'round'
    for (let wave = 0; wave < 46; wave++) {
      const depth = (wave / 46) ** 1.6
      const y = top + 3 + depth * height * 0.17
      const sway = Math.sin(this.time * 0.0009 + wave * 1.7)
      const isUnderDisc = wave % 2 === 0
      const middle = isUnderDisc
        ? width * look.disc.x + sway * 26 * (0.4 + depth)
        : (wave * 397) % width
      const long = (14 + depth * 90) * (0.7 + 0.3 * Math.sin(this.time * 0.0021 + wave * 2.3))
      brush.strokeStyle = isUnderDisc
        ? `color-mix(in srgb, ${look.disc.colour} ${Math.round(62 - depth * 34)}%, transparent)`
        : 'rgb(255 255 255 / 15%)'
      brush.lineWidth = 1 + depth * 2
      brush.beginPath()
      brush.moveTo(middle - long / 2, y)
      brush.lineTo(middle + long / 2, y)
      brush.stroke()
    }
  }

  private showMotes(brush: Brush) {
    const { width, height } = this.size
    brush.fillStyle = HOURS[this.hour].motes
    for (const { x, y, pace, size } of this.motes) {
      const left = (((x + this.time * 0.000011 * pace + this.road * 0.0004 * pace) % 1) + 1) % 1
      const top = y + Math.sin(this.time * 0.0005 * pace + x * 30) * 0.022
      brush.globalAlpha = 0.25 + 0.45 * Math.sin(this.time * 0.0012 * pace + x * 50) ** 2
      brush.beginPath()
      brush.arc(left * width, top * height, size, 0, Math.PI * 2)
      brush.fill()
    }
    brush.globalAlpha = 1
  }

  private showFallingStar(brush: Brush) {
    const age = this.time % STAR_FALLS_EVERY
    if (age > STAR_FALLS_FOR) return
    const { width, height } = this.size
    const random = seededRandom(Math.floor(this.time / STAR_FALLS_EVERY) + 2)
    const part = age / STAR_FALLS_FOR
    const [x, y] = [
      width * (0.25 + random() * 0.6) - part * width * 0.24,
      height * (0.05 + random() * 0.12) + part * height * 0.2,
    ]
    const tail = brush.createLinearGradient(x, y, x + width * 0.09, y - height * 0.075)
    tail.addColorStop(0, `rgb(255 250 230 / ${Math.sin(part * Math.PI)})`)
    tail.addColorStop(1, 'rgb(255 250 230 / 0%)')
    brush.strokeStyle = tail
    brush.lineWidth = 2.4
    brush.beginPath()
    brush.moveTo(x, y)
    brush.lineTo(x + width * 0.09, y - height * 0.075)
    brush.stroke()
  }

  /** The sun (or the moon) breaks through: beams from it over the whole valley. */
  private showLight(brush: Brush) {
    const { width, height } = this.size
    const { disc } = HOURS[this.hour]
    const [x, y] = [width * disc.x, height * disc.y]
    brush.save()
    brush.globalCompositeOperation = 'lighter'
    brush.globalAlpha = this.light * 0.8
    glow(brush, x, y, height * 0.9, disc.light, 'rgb(255 200 120 / 0%)')
    brush.globalAlpha = this.light * 0.2
    brush.translate(x, y)
    brush.rotate(this.time * 0.00006)
    brush.fillStyle = disc.colour
    for (let beam = 0; beam < 14; beam++) {
      brush.rotate((Math.PI * 2) / 14)
      brush.beginPath()
      brush.moveTo(0, 0)
      brush.lineTo(width, -height * 0.05)
      brush.lineTo(width, height * 0.05)
      brush.fill()
    }
    brush.restore()
  }
}
