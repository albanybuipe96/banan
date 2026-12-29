/**
 * The camel of the journey, from its side, going to the left. Everything is in its own measure: its hump
 * is 1 above the ground, which is at 0, and up is less than 0.
 */
import type { Brush } from './paint'

export type Spot = readonly [x: number, y: number]

export interface CamelColours {
  hide: string
  /** The legs of the far side, and what is in the shade. */
  shade: string
  blanket: string
  trim: string
  skin: string
}

export interface CamelPose {
  /** Where it is in its walk: a whole step of all its legs is 1. */
  step: number
  /** How much it walks: 0 standing, 1 in its stride. */
  stride: number
  /** Its head hangs as the water goes down. */
  tired: number
  /** 1 when it has knelt down for its rider. */
  knelt: number
  /** The skin of water at its side, from 0 to 1. */
  water: number
  time: number
}

const mix = (a: number, b: number, share: number) => a + (b - a) * share
export const between = (a: Spot, b: Spot, share: number): Spot => [
  mix(a[0], b[0], share),
  mix(a[1], b[1], share),
]

/** How far the body goes down when it kneels. */
const KNEELS = 0.43
/** The upper and the lower part of a leg. */
const THIGH = 0.29
const SHIN = 0.3

interface Leg {
  hip: Spot
  /** Which way the joint points: a knee to the front, a hock to the back. */
  bends: 1 | -1
  /** The joint and the foot of one that kneels. */
  folded: readonly [Spot, Spot]
  thick: number
}
const FORE: Leg = {
  ...{ hip: [-0.2, -0.56], bends: -1, thick: 0.092 },
  folded: [
    [-0.36, -0.035],
    [-0.1, -0.03],
  ],
}
const HIND: Leg = {
  ...{ hip: [0.27, -0.57], bends: 1, thick: 0.125 },
  folded: [
    [0.08, -0.045],
    [0.38, -0.03],
  ],
}

/** Where a foot is: on the ground it goes back with the ground, then it is lifted and put down in front. */
function footAt(step: number, stride: number): Spot {
  const part = step - Math.floor(step)
  const reach = 0.17 * stride
  const DOWN = 0.62
  if (part < DOWN) return [reach * (2 * (part / DOWN) - 1), 0]
  const lifted = (part - DOWN) / (1 - DOWN)
  return [reach * Math.cos(lifted * Math.PI), -0.1 * stride * Math.sin(lifted * Math.PI)]
}

/** The joint between hip and foot, so that both parts of the leg keep their length. */
function jointOf(hip: Spot, foot: Spot, bends: number): Spot {
  const [x, y] = [foot[0] - hip[0], foot[1] - hip[1]]
  const away = Math.min(Math.hypot(x, y), THIGH + SHIN - 0.001)
  const along = (THIGH ** 2 - SHIN ** 2 + away ** 2) / (2 * away)
  const aside = Math.sqrt(Math.max(THIGH ** 2 - along ** 2, 0)) * -bends
  return [hip[0] + (x * along + y * -aside) / away, hip[1] + (y * along + x * aside) / away]
}

export function legOf(leg: Leg, step: number, { stride, knelt }: CamelPose) {
  const down = knelt * KNEELS
  const [x, y] = footAt(step, stride)
  const foot: Spot = [leg.hip[0] + x + 0.02 * leg.bends, y]
  const joint = jointOf(leg.hip, foot, leg.bends)
  return {
    hip: [leg.hip[0], leg.hip[1] + down] as Spot,
    joint: between(joint, leg.folded[0], knelt),
    foot: between(foot, leg.folded[1], knelt),
  }
}

function paintLeg(brush: Brush, leg: Leg, step: number, pose: CamelPose, colour: string) {
  const { hip, joint, foot } = legOf(leg, step, pose)
  brush.strokeStyle = colour
  brush.fillStyle = colour
  brush.lineCap = 'round'
  // a leg grows thinner to its joint, and again to its foot
  for (const [from, to, thick, thin] of [
    [hip, joint, leg.thick, 0.062],
    [joint, foot, 0.06, 0.04],
  ] as const) {
    const [x, y] = [to[0] - from[0], to[1] - from[1]]
    const long = Math.hypot(x, y) || 1
    const [across, up] = [-y / long / 2, x / long / 2]
    brush.beginPath()
    brush.moveTo(from[0] + across * thick, from[1] + up * thick)
    brush.lineTo(to[0] + across * thin, to[1] + up * thin)
    brush.lineTo(to[0] - across * thin, to[1] - up * thin)
    brush.lineTo(from[0] - across * thick, from[1] - up * thick)
    brush.fill()
    brush.beginPath()
    brush.arc(to[0], to[1], thin / 2, 0, Math.PI * 2)
    brush.fill()
  }
  // the broad pad it walks on
  brush.beginPath()
  brush.ellipse(foot[0] - 0.016, foot[1] - 0.012, 0.052, 0.022, 0, 0, Math.PI * 2)
  brush.fill()
}

/** The two legs of a side go together: a camel paces. */
function paintSide(brush: Brush, pose: CamelPose, isFar: boolean, colour: string) {
  const step = pose.step + (isFar ? 0.5 : 0)
  brush.save()
  if (isFar) brush.translate(0.05, 0)
  paintLeg(brush, HIND, step + 0.08, pose, colour)
  paintLeg(brush, FORE, step, pose, colour)
  brush.restore()
}

/** Where its head is: held high, or hanging when it is tired. */
export const headOf = ({ tired, stride, step }: CamelPose): Spot => {
  const nod = Math.sin(step * Math.PI * 4) * 0.012 * stride
  return [mix(-0.63, -0.72, tired) + nod, mix(-1.04, -0.72, tired) + nod]
}

function paintBody(brush: Brush, pose: CamelPose, colour: string) {
  const [x, y] = headOf(pose)
  brush.fillStyle = colour
  brush.beginPath()
  brush.moveTo(-0.22, -0.8)
  // over the hump and down the back
  brush.bezierCurveTo(-0.12, -0.86, -0.1, -1.0, 0.04, -1.0)
  brush.bezierCurveTo(0.17, -1.0, 0.18, -0.85, 0.3, -0.79)
  brush.bezierCurveTo(0.4, -0.74, 0.39, -0.6, 0.31, -0.52)
  brush.quadraticCurveTo(0.12, -0.55, 0, -0.5)
  brush.quadraticCurveTo(-0.2, -0.44, -0.29, -0.54)
  // the neck goes down before it goes up
  brush.bezierCurveTo(-0.44, -0.52, x + 0.08, mix(-0.46, y + 0.2, 0.25), x - 0.02, y + 0.09)
  brush.lineTo(x + 0.06, y - 0.03)
  brush.bezierCurveTo(x + 0.13, mix(-0.62, y + 0.14, 0.3), -0.38, -0.66, -0.22, -0.8)
  brush.fill()
  // the head: a long face, a hanging lip, an ear
  brush.save()
  brush.translate(x, y)
  brush.rotate(-0.16 - pose.tired * 0.42)
  brush.beginPath()
  brush.moveTo(0.07, -0.035)
  brush.bezierCurveTo(0.02, -0.085, -0.06, -0.075, -0.12, -0.045)
  brush.bezierCurveTo(-0.17, -0.035, -0.225, -0.03, -0.235, 0.01)
  brush.bezierCurveTo(-0.235, 0.05, -0.2, 0.062, -0.165, 0.05)
  brush.bezierCurveTo(-0.1, 0.06, -0.04, 0.1, 0.03, 0.09)
  brush.fill()
  brush.beginPath()
  brush.moveTo(0.015, -0.06)
  brush.quadraticCurveTo(0.05, -0.125, 0.085, -0.1)
  brush.quadraticCurveTo(0.08, -0.06, 0.055, -0.035)
  brush.fill()
  brush.restore()
}

function paintTail(brush: Brush, { time, stride, knelt }: CamelPose, colour: string) {
  // it lies on the ground beside one that kneels
  const end = -0.44 - knelt * 0.05
  const swing = Math.sin(time * 0.0021) * (0.03 + 0.02 * stride)
  brush.strokeStyle = colour
  brush.lineWidth = 0.022
  brush.beginPath()
  brush.moveTo(0.365, -0.7)
  brush.quadraticCurveTo(0.43, -0.62, 0.41 + swing + knelt * 0.05, end)
  brush.stroke()
  brush.fillStyle = colour
  brush.beginPath()
  brush.ellipse(
    0.41 + swing + knelt * 0.07,
    end + 0.03,
    0.018,
    0.048,
    -swing * 3 - knelt,
    0,
    Math.PI * 2,
  )
  brush.fill()
}

/** The blanket over the hump, and the skin of water, which hangs empty at the end. */
function paintLoad(brush: Brush, pose: CamelPose, { blanket, trim, skin }: CamelColours) {
  const shape = () => {
    brush.beginPath()
    brush.moveTo(-0.15, -0.85)
    brush.bezierCurveTo(-0.09, -0.96, -0.08, -1.02, 0.04, -1.02)
    brush.bezierCurveTo(0.15, -1.02, 0.16, -0.92, 0.22, -0.85)
    brush.quadraticCurveTo(0.225, -0.72, 0.205, -0.61)
    brush.quadraticCurveTo(0.03, -0.565, -0.155, -0.6)
    brush.quadraticCurveTo(-0.17, -0.72, -0.15, -0.85)
  }
  brush.fillStyle = blanket
  shape()
  brush.fill()
  brush.save()
  shape()
  brush.clip()
  brush.strokeStyle = trim
  for (const [level, width] of [
    [-0.61, 0.03],
    [-0.67, 0.012],
  ] as const) {
    brush.lineWidth = width
    brush.beginPath()
    brush.moveTo(-0.2, level)
    brush.quadraticCurveTo(0.03, level + 0.035, 0.25, level - 0.01)
    brush.stroke()
  }
  brush.restore()
  const sway = Math.sin(pose.step * Math.PI * 4) * 0.012 * pose.stride
  const full = 0.35 + 0.65 * pose.water
  brush.strokeStyle = trim
  brush.lineWidth = 0.012
  brush.beginPath()
  brush.moveTo(0.17, -0.86)
  brush.lineTo(0.255 + sway, -0.73)
  brush.stroke()
  brush.fillStyle = skin
  brush.beginPath()
  brush.moveTo(0.235 + sway, -0.745)
  brush.bezierCurveTo(0.24 - 0.08 * full, -0.68, 0.25 - 0.09 * full, -0.54, 0.262 + sway, -0.53)
  brush.bezierCurveTo(0.27 + 0.09 * full, -0.54, 0.27 + 0.08 * full, -0.68, 0.275 + sway, -0.745)
  brush.fill()
}

/** Where the saddle is now, for the one who sits in it. */
export const seatOf = ({ knelt, step, stride }: CamelPose): Spot => [
  Math.sin(step * Math.PI * 2) * 0.016 * stride,
  -0.99 + knelt * KNEELS + Math.sin(step * Math.PI * 4) * 0.011 * stride,
]

export function paintCamel(brush: Brush, pose: CamelPose, colours: CamelColours) {
  const { hide, shade } = colours
  paintSide(brush, pose, true, shade)
  brush.save()
  brush.translate(0, pose.knelt * KNEELS + Math.sin(pose.step * Math.PI * 4) * 0.011 * pose.stride)
  paintTail(brush, pose, shade)
  paintBody(brush, pose, hide)
  brush.restore()
  paintSide(brush, pose, false, hide)
  brush.save()
  brush.translate(0, pose.knelt * KNEELS + Math.sin(pose.step * Math.PI * 4) * 0.011 * pose.stride)
  paintLoad(brush, pose, colours)
  brush.restore()
}
