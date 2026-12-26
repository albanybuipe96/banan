/**
 * Birds over the background, for a learner who wants them: silhouettes in its own colours, without
 * features. Each flock crosses the sky, and comes back another way at another height. Where they are is
 * worked out from the time alone.
 */
import type { LifeAmount } from '../../shared/learning'
import { seededRandom } from '@/domain/drills/random'
import type { Brush, Size } from './paint'

export type Distance = 'far' | 'near'
interface Flock {
  distance: Distance
  birds: number
  /** Milliseconds to cross the window. */
  crossing: number
  seed: number
}

const FLOCKS: Readonly<Record<LifeAmount, readonly Flock[]>> = {
  none: [],
  few: [
    { distance: 'far', birds: 7, crossing: 70_000, seed: 1 },
    { distance: 'near', birds: 3, crossing: 38_000, seed: 5 },
  ],
  many: [
    { distance: 'far', birds: 11, crossing: 70_000, seed: 1 },
    { distance: 'far', birds: 8, crossing: 88_000, seed: 14 },
    { distance: 'near', birds: 3, crossing: 38_000, seed: 5 },
    { distance: 'near', birds: 5, crossing: 47_000, seed: 23 },
    { distance: 'near', birds: 2, crossing: 31_000, seed: 41 },
  ],
}

/** The length of a wing, and where they fly, as shares of the window's height. */
const LOOKS = {
  far: { wing: 0.0105, top: 0.08, depth: 0.26, beat: 0.0125 },
  near: { wing: 0.024, top: 0.06, depth: 0.42, beat: 0.0098 },
} as const
/** A flock is out of sight for this share of the window's width before it turns back. */
const AWAY = 0.35

export interface Bird {
  x: number
  y: number
  /** The length of its wing. */
  size: number
  turns: 1 | -1
  /** How far its wings are up, from 1 to -1, at the wrist and at the tip, which follows it. */
  wrist: number
  tip: number
  tilt: number
}

function wingsAt(time: number, beat: number, own: number): { wrist: number; tip: number } {
  // some strokes, then a glide with the wings a little up
  const effort = Math.min(Math.max(Math.sin(time * 0.00055 + own * 2.1) * 1.6 + 0.9, 0.08), 1)
  const up = (behind: number) =>
    Math.sin(time * beat + own * 1.9 - behind) * effort + 0.3 * (1 - effort)
  return { wrist: up(0), tip: up(0.9) }
}

function flockAt({ distance, birds, crossing, seed }: Flock, size: Size, time: number): Bird[] {
  const { wing, top, depth, beat } = LOOKS[distance]
  const { width, height } = size
  const gone = time / crossing / (1 + 2 * AWAY) + seededRandom(seed)()
  const crossed = Math.floor(gone)
  const random = seededRandom(seed * 100 + crossed)
  const turns = random() < 0.5 ? 1 : -1
  const across = ((gone - crossed) * (1 + 2 * AWAY) - AWAY) * width
  const level = height * (top + random() * depth)
  const climb = (random() - 0.5) * height * 0.12
  const reach = wing * height
  return Array.from({ length: birds }, (_, index) => {
    // the two arms of a wedge behind the first, none quite in its place
    const row = Math.ceil(index / 2)
    const arm = index % 2 ? 1 : -1
    const back = row * reach * 2.3 + random() * reach * 1.1
    const aside = arm * row * reach * 1.1 + (random() - 0.5) * reach * 1.4
    const drift = Math.sin(time * 0.0004 + index * 1.3)
    const x = across - back + drift * reach * 0.5
    const sway = time * 0.00023 + seed + index * 0.1
    return {
      x: turns > 0 ? x : width - x,
      y: level + aside + climb * (across / width) + Math.sin(sway) * height * 0.018,
      size: reach * (0.88 + random() * 0.24),
      turns,
      ...wingsAt(time, beat, index + seed),
      tilt: Math.cos(sway) * 0.1,
    }
  })
}

export const birdsAt = (amount: LifeAmount, distance: Distance, size: Size, time: number): Bird[] =>
  FLOCKS[amount]
    .filter((flock) => flock.distance === distance)
    .flatMap((flock) => flockAt(flock, size, time))
    // the tails of a flock that is away
    .filter(({ x, size: wing }) => x > -wing * 2 && x < size.width + wing * 2)

/**
 * The birds are seen a little from the side: one wing comes nearer and lies lower, the other goes away
 * and lies higher, so that both are seen even when they are level.
 */
const WINGS = { near: { side: 0.4, beat: 1.25 }, away: { side: -0.52, beat: 0.72 } } as const
/** How high a wing's wrist and its tip are now. */
function heightsOf({ wrist, tip }: Bird, { side, beat }: { side: number; beat: number }) {
  // wings go further up than down
  const [first, last] = [wrist, tip].map((up) => (up < 0 ? up * 0.5 : up) * beat)
  return { bend: side * 0.5 - first! * 0.42, end: side - first! * 0.4 - last! * 0.5 }
}

/** One wing, from the shoulder over the wrist to the tip and back. */
function wing(brush: Brush, bird: Bird, which: keyof typeof WINGS) {
  const { bend, end } = heightsOf(bird, WINGS[which])
  brush.beginPath()
  brush.moveTo(0.26, -0.04)
  brush.quadraticCurveTo(0.34, bend, -0.34, end)
  brush.quadraticCurveTo(0.02, bend * 0.9, -0.12, 0.02)
  brush.closePath()
  brush.fill()
}

/** Draws in the bird's own measure: its wing is 1 long, and it flies to the right. */
function inPlace(brush: Brush, bird: Bird, draw: () => void) {
  brush.save()
  brush.translate(bird.x, bird.y)
  brush.scale(bird.size * bird.turns, bird.size)
  brush.rotate(bird.tilt)
  brush.translate(0, bird.wrist * 0.07)
  draw()
  brush.restore()
}

export function showBird(brush: Brush, bird: Bird, colour: string) {
  inPlace(brush, bird, () => {
    brush.fillStyle = colour
    const { globalAlpha } = brush
    brush.globalAlpha = globalAlpha * 0.72
    wing(brush, bird, 'away')
    brush.globalAlpha = globalAlpha
    brush.beginPath()
    brush.moveTo(0.66, -0.05)
    brush.quadraticCurveTo(0.34, -0.2, -0.1, -0.1)
    brush.lineTo(-0.68, -0.08)
    brush.lineTo(-0.56, 0)
    brush.lineTo(-0.7, 0.08)
    brush.quadraticCurveTo(0.12, 0.2, 0.66, -0.05)
    brush.fill()
    wing(brush, bird, 'near')
  })
}

/** Of the pieces of the stars: straight edges, with the lead of the window between them. */
export function showFoldedBird(
  brush: Brush,
  bird: Bird,
  { pale, full, line }: { pale: string; full: string; line: string },
) {
  const away = heightsOf(bird, WINGS.away)
  const near = heightsOf(bird, WINGS.near)
  // prettier-ignore
  const pieces: readonly [string, readonly (readonly [number, number])[]][] = [
    [full, [[0.28, -0.06], [0.2, away.bend], [-0.34, away.end], [-0.1, 0]]],
    [full, [[-0.24, 0], [-0.78, -0.14], [-0.64, 0.12]]],
    [pale, [[0.76, -0.06], [0.2, -0.15], [-0.3, 0], [0.12, 0.14]]],
    [pale, [[0.28, -0.02], [0.2, near.bend], [-0.34, near.end], [-0.1, 0.04]]],
  ]
  inPlace(brush, bird, () => {
    brush.lineJoin = 'round'
    brush.lineWidth = 0.05
    brush.strokeStyle = line
    for (const [colour, corners] of pieces) {
      brush.fillStyle = colour
      brush.beginPath()
      corners.forEach(([x, y], index) => (index ? brush.lineTo(x, y) : brush.moveTo(x, y)))
      brush.closePath()
      brush.fill()
      brush.stroke()
    }
  })
}
