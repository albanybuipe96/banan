/**
 * Fish in the valley's lake, for a learner who wants them: shapes under the water, one of which leaps now
 * and then. Like the birds, they are silhouettes, and are where the time says.
 */
import type { LifeAmount } from '../../shared/learning'
import { seededRandom } from '@/domain/drills/random'
import type { Brush, Size } from './paint'
import { SHORE } from './valley-lands'

const COUNT: Readonly<Record<LifeAmount, number>> = { none: 0, few: 6, many: 15 }
/** Milliseconds from one leap to the next, and how long one takes, its rings after it. */
const LEAPS_EVERY: Readonly<Record<LifeAmount, number>> = { none: Infinity, few: 7000, many: 3200 }
const LEAP = 1150
const RINGS = 1700

/** The open water, between the far shore and the hills, as shares of the window's height. */
const NEAREST = 0.79
/** How far down the lake something is, from 0 at the far shore, and how large it is there. */
const placeOf = (depth: number, { height }: Size) => ({
  y: height * (SHORE + 0.018 + depth * (NEAREST - SHORE - 0.018)),
  long: height * (0.0085 + depth * 0.0165),
})

export interface FishColours {
  under: string
  leaping: string
  ring: string
}

/** One fish, its nose at the right, in its own measure: half its length is about 0.6. */
function paintFish(brush: Brush, colour: string, wag: number) {
  brush.fillStyle = colour
  brush.beginPath()
  brush.moveTo(0.62, 0)
  brush.quadraticCurveTo(0.22, -0.3, -0.4, -0.05 + wag * 0.3)
  brush.lineTo(-0.78, -0.22 + wag)
  brush.quadraticCurveTo(-0.62, wag, -0.78, 0.22 + wag)
  brush.lineTo(-0.4, 0.05 + wag * 0.3)
  brush.quadraticCurveTo(0.22, 0.3, 0.62, 0)
  brush.fill()
  // the fin on its back
  brush.beginPath()
  brush.moveTo(0.18, -0.16)
  brush.quadraticCurveTo(-0.06, -0.4, -0.2, -0.3)
  brush.lineTo(-0.14, -0.1)
  brush.fill()
}

function showSwimming(
  brush: Brush,
  size: Size,
  time: number,
  road: number,
  index: number,
  colour: string,
) {
  const random = seededRandom(index * 7 + 300)
  // spread over the lake, whatever their number
  const depth = (index * 0.618 + 0.2) % 1
  const { y, long } = placeOf(depth, size)
  const turns = random() < 0.5 ? 1 : -1
  const pace = (0.012 + random() * 0.014) * (0.4 + depth) * turns
  const room = size.width + long * 4
  // the water goes by with the land around it
  const x = random() * room + time * pace - road * 0.3 + Math.sin(time * 0.0003 + index) * long
  const left = (((x % room) + room) % room) - long * 2
  const rise = Math.sin(time * 0.00047 + index * 2.4)
  brush.save()
  brush.translate(left, y + rise * long * 0.4)
  // seen from the side and a little from above
  brush.scale(long * turns, long * 0.72)
  brush.rotate(Math.cos(time * 0.00047 + index * 2.4) * 0.12)
  brush.globalAlpha *= 0.42 + 0.2 * depth + 0.12 * rise
  paintFish(brush, colour, Math.sin(time * 0.006 + index * 1.7) * 0.13)
  brush.restore()
}

/** Rings going out on the water from where a fish went in or came out. */
function showRings(brush: Brush, x: number, y: number, long: number, age: number, colour: string) {
  if (age < 0 || age > RINGS) return
  const part = age / RINGS
  brush.save()
  brush.strokeStyle = colour
  brush.lineWidth = Math.max(long * 0.07, 1)
  for (const behind of [0, 0.22]) {
    const reach = (part - behind) * long * 3.4
    if (reach <= 0) continue
    brush.globalAlpha = (1 - part) * 0.7
    brush.beginPath()
    brush.ellipse(x, y, reach, reach * 0.24, 0, 0, Math.PI * 2)
    brush.stroke()
  }
  brush.restore()
}

/** Where the fish that leaps now is, if one does: for the drawing and its tests. */
export function leapAt(amount: LifeAmount, size: Size, time: number) {
  const every = LEAPS_EVERY[amount]
  if (every === Infinity) return null
  const age = time % every
  const random = seededRandom(Math.floor(time / every) * 13 + 900)
  const { y, long } = placeOf(0.25 + random() * 0.6, size)
  const turns: 1 | -1 = random() < 0.5 ? 1 : -1
  const from = size.width * (0.06 + random() * 0.88)
  const part = age / LEAP
  const high = long * 5
  return {
    ...{ age, y, long, turns, from },
    to: from + turns * long * 5,
    isOut: part < 1,
    x: from + turns * long * 5 * part,
    above: 4 * high * part * (1 - part),
    /** Nose up on the way up, and down on the way down. */
    angle: Math.atan2(-4 * high * (1 - 2 * part), long * 5),
  }
}

function showLeap(
  brush: Brush,
  size: Size,
  time: number,
  amount: LifeAmount,
  colours: FishColours,
) {
  const leap = leapAt(amount, size, time)
  if (!leap) return
  const { age, y, long, turns } = leap
  showRings(brush, leap.from, y, long, age, colours.ring)
  showRings(brush, leap.to, y, long, age - LEAP, colours.ring)
  if (!leap.isOut) return
  brush.save()
  // what is under the water isn't seen
  brush.beginPath()
  brush.rect(0, 0, size.width, y)
  brush.clip()
  brush.translate(leap.x, y - leap.above + long * 0.3)
  brush.scale(long * 1.15 * turns, long * 1.15)
  brush.rotate(leap.angle)
  paintFish(brush, colours.leaping, Math.sin(time * 0.02) * 0.16)
  brush.restore()
}

export function showFish(
  brush: Brush,
  size: Size,
  { time, road, amount }: { time: number; road: number; amount: LifeAmount },
  colours: FishColours,
) {
  for (let index = 0; index < COUNT[amount]; index++) {
    showSwimming(brush, size, time, road, index, colours.under)
  }
  showLeap(brush, size, time, amount, colours)
}
