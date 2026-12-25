/**
 * What a hand looks like from above: one outline round its fingers, thumb and back, and where its
 * joints, nails and tendons are. Sizes are in key widths; paths have a hundred units to a key.
 */
import type { Hand } from '../layouts/types'
import type { FingerPose } from './hands'
import type { Point } from './key-rows'

/** The hands go past the last row, where they fade away. */
export const HANDS_HEIGHT = 6.4
/** Below that, where the outline ends out of sight. */
const WRIST = 8.4

/** Where a finger's joints are, from its tip (0) to its knuckle (1). */
const JOINTS = { end: 0.27, middle: 0.58 }
/** A finger is narrow between its joints and wide at them; these are parts of its knuckle's size. */
const WIDTHS = { end: 0.84, waist: 0.82, middle: 0.97, root: 0.95 }

export interface Joint extends Point {
  /** Half the finger's width here. */
  size: number
  /** The finger's turn from pointing straight up, in degrees. */
  turn: number
}

const sideOf = (hand: Hand): 1 | -1 => (hand === 'left' ? 1 : -1)

const between = (a: Point, b: Point, part: number): Point => ({
  x: a.x + (b.x - a.x) * part,
  y: a.y + (b.y - a.y) * part,
})

const turnOf = (from: Point, to: Point) =>
  (Math.atan2(to.x - from.x, from.y - to.y) * 180) / Math.PI

/** How far a finger bows sideways at its middle joint; the thumb stands well out from the hand. */
const bowOf = ({ hand, finger }: FingerPose) =>
  sideOf(hand) * { little: -0.09, ring: -0.04, middle: 0, index: 0.05, thumb: 0.2 }[finger]

/** The finger's line at `part` of the way from tip to knuckle, bowed. */
function onFinger(pose: FingerPose, part: number): Point {
  const straight = between(pose.tip, pose.knuckle, part)
  return { x: straight.x + bowOf(pose) * Math.sin(Math.PI * part), y: straight.y }
}

function jointAt(pose: FingerPose, part: number, size: number): Joint {
  const turn = turnOf(onFinger(pose, part + 0.08), onFinger(pose, part - 0.08))
  return { ...onFinger(pose, part), size, turn }
}

/** The fingertip, the two joints, and the knuckle. */
export function jointsOf(pose: FingerPose) {
  const at = (part: number, width: number) => jointAt(pose, part, pose.knuckleSize * width)
  return {
    tip: jointAt(pose, 0, pose.tipSize),
    end: at(JOINTS.end, WIDTHS.end),
    middle: at(JOINTS.middle, WIDTHS.middle),
    knuckle: at(1, 1),
  }
}

/** A point off a joint: `across` to its right and `up` towards the tip, in its own sizes. */
function off({ x, y, size, turn }: Joint, across: number, up = 0): Point {
  const angle = (turn * Math.PI) / 180
  const [cos, sin] = [Math.cos(angle) * size, Math.sin(angle) * size]
  return { x: x + across * cos + up * sin, y: y + across * sin - up * cos }
}

/** Up a finger's left side, round its tip, and down its right side, as far as the web of the hand. */
function roundFinger(pose: FingerPose): Point[] {
  const { tip, end, middle } = jointsOf(pose)
  const waist = jointAt(pose, (JOINTS.end + JOINTS.middle) / 2, pose.knuckleSize * WIDTHS.waist)
  const root = jointAt(pose, 0.76, pose.knuckleSize * WIDTHS.root)
  const side = (across: number) => [root, middle, waist, end].map((joint) => off(joint, across))
  const top = [
    [-0.98, 0.05],
    [-0.74, 0.72],
    [0, 1.06],
    [0.74, 0.72],
    [0.98, 0.05],
  ].map(([across, up]) => off(tip, across!, up))
  return [...side(-1), ...top, ...side(1).reverse()]
}

const show = ({ x, y }: Point) => `${(x * 100).toFixed(1)} ${(y * 100).toFixed(1)}`

/** A smooth line through the points (Catmull-Rom, as Bézier curves). */
function smooth(points: readonly Point[]): string {
  const at = (index: number) => points[Math.min(Math.max(index, 0), points.length - 1)]!
  const curves = points.slice(1).map((to, i) => {
    const [before, from, after] = [at(i - 1), at(i), at(i + 2)]
    const a = { x: from.x + (to.x - before.x) / 6, y: from.y + (to.y - before.y) / 6 }
    const b = { x: to.x - (after.x - from.x) / 6, y: to.y - (after.y - from.y) / 6 }
    return `C${show(a)} ${show(b)} ${show(to)}`
  })
  return `M${show(points[0]!)}${curves.join('')}`
}

/** One finger by itself, down to its knuckle: for colouring the one that is to press. */
export function fingerPath(pose: FingerPose): string {
  const { knuckle } = jointsOf(pose)
  return `${smooth([off(knuckle, -0.9), ...roundFinger(pose), off(knuckle, 0.9)])}Z`
}

/** The whole hand in one line. Its poses go from the little finger to the thumb. */
export function handPath(poses: readonly FingerPose[]): string {
  const [little, ring, middle, index, thumb] = poses as [
    FingerPose,
    FingerPose,
    FingerPose,
    FingerPose,
    FingerPose,
  ]
  const side = sideOf(little.hand)
  // the left hand is followed from left to right, and the right hand from right to left
  const round = (pose: FingerPose) => (side === 1 ? roundFinger(pose) : roundFinger(pose).reverse())
  const web = (a: FingerPose, b: FingerPose) => between(onFinger(a, 0.84), onFinger(b, 0.84), 0.5)
  const { knuckle: heel } = jointsOf(little)
  const { knuckle: base } = jointsOf(thumb)
  return `${smooth([
    { x: heel.x + side * 0.2, y: WRIST },
    { x: heel.x - side * 0.3, y: heel.y + 1.5 },
    { x: heel.x - side * 0.4, y: heel.y + 0.35 },
    ...round(little),
    web(little, ring),
    ...round(ring),
    web(ring, middle),
    ...round(middle),
    web(middle, index),
    ...round(index),
    { x: index.knuckle.x + side * 0.42, y: index.knuckle.y + 0.1 },
    { x: index.knuckle.x + side * 0.46, y: index.knuckle.y + 0.62 },
    ...round(thumb),
    { x: base.x + side * 0.4, y: base.y + 0.2 },
    { x: base.x - side * 0.1, y: WRIST },
  ])}Z`
}

/** The tendons that stand out on the back of the hand, from each finger's knuckle to the wrist. */
export function tendonPaths(poses: readonly FingerPose[]): string[] {
  const fingers = poses.filter((pose) => pose.finger !== 'thumb')
  const middle = fingers.find((pose) => pose.finger === 'middle')!
  return fingers.map(({ knuckle }) => {
    const wrist = { x: middle.knuckle.x + (knuckle.x - middle.knuckle.x) * 0.45, y: WRIST }
    return smooth([{ x: knuckle.x, y: knuckle.y + 0.3 }, between(knuckle, wrist, 0.5), wrist])
  })
}
