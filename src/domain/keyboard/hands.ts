/**
 * The two hands over the keyboard, in key widths. At rest the fingers lie on the home row and the
 * thumbs on Space; the finger that types next reaches for its key, and when Shift is needed the
 * other hand's little finger holds it.
 */
import { placeOf } from '../layouts/key-places'
import type { Finger, Hand, KeyPress, LayoutId } from '../layouts/types'
import { KEY_CENTRES, type Point } from './key-rows'

export interface FingerPose {
  hand: Hand
  finger: Finger
  /** The middle of the fingertip. */
  tip: Point
  /** Where the finger leaves the hand. */
  knuckle: Point
  /** Half the finger's width, at the tip and at the knuckle. */
  tipSize: number
  knuckleSize: number
  /** Whether this finger is to press now. */
  isActive: boolean
}

const FINGERS: readonly Finger[] = ['little', 'ring', 'middle', 'index', 'thumb']

/** The keys the fingers rest on. */
const HOME: Readonly<Record<Hand, Readonly<Record<Finger, string>>>> = {
  left: { little: 'KeyA', ring: 'KeyS', middle: 'KeyD', index: 'KeyF', thumb: 'Space' },
  right: { little: 'Semicolon', ring: 'KeyL', middle: 'KeyK', index: 'KeyJ', thumb: 'Space' },
}

/** The left hand's knuckles, from the resting fingertip; the right hand's are their mirror. */
const TO_KNUCKLE: Readonly<Record<Finger, Point>> = {
  little: { x: 0.55, y: 1.85 },
  ring: { x: 0.3, y: 2.05 },
  middle: { x: 0.08, y: 2.12 },
  index: { x: -0.16, y: 2.05 },
  thumb: { x: -1.05, y: 0.95 },
}
const SIZES: Readonly<Record<Finger, [tip: number, knuckle: number]>> = {
  little: [0.3, 0.42],
  ring: [0.34, 0.47],
  middle: [0.35, 0.49],
  index: [0.34, 0.49],
  thumb: [0.38, 0.56],
}
/** A fingertip lies a little below the middle of its key, so the letter is seen above it. */
const BELOW_CENTRE = 0.36
/** Each thumb rests this far from the middle of Space. */
const THUMB_APART = 0.62
/** How far the knuckle goes along when the finger reaches. */
const KNUCKLE_FOLLOWS = 0.42

/** When a little finger goes out to Shift, its whole hand leans that far after it. */
const HAND_FOLLOWS = 0.32

const leanOf = (layout: LayoutId, hand: Hand, target: string | undefined): number => {
  const shift = target?.startsWith('Shift') ? KEY_CENTRES[layout].get(target)! : null
  return shift ? HAND_FOLLOWS * (shift.x - KEY_CENTRES[layout].get(HOME[hand].little)!.x) : 0
}

function restingTip(layout: LayoutId, hand: Hand, finger: Finger): Point {
  const key = KEY_CENTRES[layout].get(HOME[hand][finger])!
  const apart = finger === 'thumb' ? (hand === 'left' ? -THUMB_APART : THUMB_APART) : 0
  // the hands meet between F and J, wherever the middle of Space is
  const x = finger === 'thumb' ? 6.75 + apart : key.x
  // Space has no letter to leave in sight
  return { x, y: finger === 'thumb' ? key.y : key.y + BELOW_CENTRE }
}

/** The key each finger has to press now, by hand and finger. */
function targetsOf(press: KeyPress | null): Map<string, string> {
  const targets = new Map<string, string>()
  const place = press && placeOf(press.code)
  if (!place) return targets
  targets.set(`${place.hand} ${place.finger}`, place.code)
  if (press.shift) {
    const isLeft = place.hand === 'right'
    targets.set(`${isLeft ? 'left' : 'right'} little`, isLeft ? 'ShiftLeft' : 'ShiftRight')
  }
  return targets
}

function poseOf(
  layout: LayoutId,
  hand: Hand,
  finger: Finger,
  target: string | undefined,
  lean: number,
) {
  const home = restingTip(layout, hand, finger)
  const rest = { x: home.x + lean, y: home.y }
  const key = target === undefined ? undefined : KEY_CENTRES[layout].get(target)
  const tip = key && target !== 'Space' ? { x: key.x, y: key.y + BELOW_CENTRE } : rest
  const side = hand === 'left' ? 1 : -1
  const [tipSize, knuckleSize] = SIZES[finger]
  return {
    hand,
    finger,
    tip,
    knuckle: {
      x: rest.x + side * TO_KNUCKLE[finger].x + KNUCKLE_FOLLOWS * (tip.x - rest.x),
      y: rest.y + TO_KNUCKLE[finger].y + KNUCKLE_FOLLOWS * (tip.y - rest.y),
    },
    tipSize,
    knuckleSize,
    isActive: key !== undefined,
  }
}

export function handsFor(layout: LayoutId, press: KeyPress | null): FingerPose[] {
  const targets = targetsOf(press)
  return (['left', 'right'] as const).flatMap((hand) =>
    FINGERS.map((finger) => {
      const lean = leanOf(layout, hand, targets.get(`${hand} little`))
      return poseOf(layout, hand, finger, targets.get(`${hand} ${finger}`), lean)
    }),
  )
}

/** The hands are drawn a little past the last row, where they fade away. */
export const HANDS_HEIGHT = 5.6

const show = (value: number) => (value * 100).toFixed(1)

/**
 * A finger's outline: two circles, the tip and the knuckle, and the lines that touch both. As an
 * SVG path, a hundred units to a key.
 */
export function fingerPath({ tip, knuckle, tipSize, knuckleSize }: FingerPose): string {
  const length = Math.hypot(tip.x - knuckle.x, tip.y - knuckle.y)
  const along = Math.atan2(tip.y - knuckle.y, tip.x - knuckle.x)
  // from the finger's axis to where its sides touch the circles
  const lean = Math.acos((knuckleSize - tipSize) / length)
  const at = (centre: Point, size: number, side: 1 | -1) => {
    const angle = along + side * lean
    return `${show(centre.x + size * Math.cos(angle))} ${show(centre.y + size * Math.sin(angle))}`
  }
  const [small, large] = [show(tipSize), show(knuckleSize)]
  return [
    `M${at(knuckle, knuckleSize, -1)}`,
    `L${at(tip, tipSize, -1)}`,
    `A${small} ${small} 0 0 1 ${at(tip, tipSize, 1)}`,
    `L${at(knuckle, knuckleSize, 1)}`,
    `A${large} ${large} 0 1 1 ${at(knuckle, knuckleSize, -1)}Z`,
  ].join('')
}

/** The turn of a finger from pointing straight up, in degrees: its nail turns with it. */
export const fingerTurn = ({ tip, knuckle }: FingerPose): number =>
  (Math.atan2(tip.x - knuckle.x, knuckle.y - tip.y) * 180) / Math.PI

/** The back of the hand, from its knuckles down past the edge of the keyboard. */
export function palmPath(poses: readonly FingerPose[], hand: Hand): string {
  const own = poses.filter((pose) => pose.hand === hand)
  const [little, ring, middle, index, thumb] = own.map((pose) => pose.knuckle) as [
    Point,
    Point,
    Point,
    Point,
    Point,
  ]
  const side = hand === 'left' ? 1 : -1
  const points = [
    { x: little.x - side * 0.4, y: little.y },
    { x: ring.x, y: ring.y - 0.36 },
    { x: middle.x, y: middle.y - 0.4 },
    { x: index.x + side * 0.45, y: index.y - 0.1 },
    { x: thumb.x + side * 0.42, y: thumb.y + 0.3 },
    { x: middle.x + side * 0.9, y: 7 },
    { x: little.x - side * 0.2, y: 7 },
  ]
  return `M${points.map(({ x, y }) => `${show(x)} ${show(y)}`).join('L')}Z`
}
