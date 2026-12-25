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
  little: { x: 0.58, y: 1.78 },
  ring: { x: 0.31, y: 1.98 },
  middle: { x: 0.06, y: 2.06 },
  index: { x: -0.2, y: 1.98 },
  thumb: { x: -0.72, y: 1.7 },
}
const SIZES: Readonly<Record<Finger, [tip: number, knuckle: number]>> = {
  little: [0.25, 0.33],
  ring: [0.29, 0.37],
  middle: [0.3, 0.39],
  index: [0.3, 0.39],
  thumb: [0.34, 0.43],
}
/** A fingertip lies a little below the middle of its key, so the letter is seen above it. */
const BELOW_CENTRE = 0.43
/** Each thumb rests this far from the middle of Space. */
const THUMB_APART = 0.62
/** How far the knuckle goes along when the finger reaches. */
const KNUCKLE_FOLLOWS = 0.42

/** A finger doesn't stretch to a far key: the whole hand goes this much of the way with it. */
const HAND_FOLLOWS = 0.5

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

/** The fingertip's place when it presses a key. */
function pressingTip(layout: LayoutId, code: string): Point {
  const key = KEY_CENTRES[layout].get(code)!
  return { x: key.x, y: key.y + BELOW_CENTRE }
}

/** How far the hand has moved from its place to bring its finger to the key. */
function moveOf(layout: LayoutId, hand: Hand, targets: Map<string, string>): Point {
  const reaching = FINGERS.find((finger) => targets.has(`${hand} ${finger}`))
  if (!reaching || reaching === 'thumb') return { x: 0, y: 0 }
  const from = restingTip(layout, hand, reaching)
  const to = pressingTip(layout, targets.get(`${hand} ${reaching}`)!)
  return { x: HAND_FOLLOWS * (to.x - from.x), y: HAND_FOLLOWS * (to.y - from.y) }
}

function poseOf(
  layout: LayoutId,
  hand: Hand,
  finger: Finger,
  target: string | undefined,
  move: Point,
): FingerPose {
  const home = restingTip(layout, hand, finger)
  const rest = { x: home.x + move.x, y: home.y + move.y }
  const tip = target && target !== 'Space' ? pressingTip(layout, target) : rest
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
    isActive: target !== undefined,
  }
}

export function handsFor(layout: LayoutId, press: KeyPress | null): FingerPose[] {
  const targets = targetsOf(press)
  return (['left', 'right'] as const).flatMap((hand) => {
    const move = moveOf(layout, hand, targets)
    return FINGERS.map((finger) =>
      poseOf(layout, hand, finger, targets.get(`${hand} ${finger}`), move),
    )
  })
}
