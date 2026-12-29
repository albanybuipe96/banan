/**
 * Al-Ḥārith b. Hammām, who tells the maqāmāt: a cloak and a turban, and no face. He is in the camel's
 * measure (camel.ts), and looks to the left as it does.
 */
import { headOf, seatOf, type CamelPose } from './camel'
import type { Brush } from './paint'

export interface RiderColours {
  cloak: string
  /** The folds of the cloak, and the face, which is left in the shade. */
  fold: string
  turban: string
  trim: string
}

/** The head, its middle at 0: a turban wound round it, with its end hanging behind. */
function paintHead(brush: Brush, { fold, turban, trim }: RiderColours, wind: number) {
  brush.fillStyle = turban
  brush.beginPath()
  brush.moveTo(0.05, -0.045)
  brush.quadraticCurveTo(0.13, 0.02 + wind * 0.02, 0.115 + wind * 0.05, 0.14)
  brush.lineTo(0.07 + wind * 0.04, 0.13)
  brush.quadraticCurveTo(0.07, 0.03, 0.02, -0.01)
  brush.fill()
  brush.fillStyle = fold
  brush.beginPath()
  brush.ellipse(-0.012, 0.01, 0.05, 0.066, 0.08, 0, Math.PI * 2)
  brush.fill()
  brush.fillStyle = turban
  brush.beginPath()
  brush.ellipse(0.002, -0.05, 0.08, 0.05, -0.12, 0, Math.PI * 2)
  brush.fill()
  brush.strokeStyle = trim
  brush.lineWidth = 0.009
  brush.beginPath()
  brush.moveTo(-0.07, -0.03)
  brush.quadraticCurveTo(0.0, -0.085, 0.072, -0.066)
  brush.stroke()
}

export function paintRiding(brush: Brush, pose: CamelPose, colours: RiderColours) {
  const { cloak, fold, trim } = colours
  const [x, y] = seatOf(pose)
  const [headX, headY] = headOf(pose)
  const wind = Math.sin(pose.time * 0.0032) * 0.5 + pose.stride * 0.7
  // he bends a little when the way is hard
  const bent = pose.tired * 0.05
  brush.strokeStyle = trim
  brush.lineWidth = 0.009
  brush.beginPath()
  brush.moveTo(x - 0.17, y - 0.13)
  const muzzle = headY + 0.03 + pose.knelt * 0.43
  brush.quadraticCurveTo((x + headX) / 2 - 0.06, (y + muzzle) / 2 + 0.1, headX - 0.1, muzzle)
  brush.stroke()
  brush.save()
  brush.translate(x, y)
  // the cloak behind him, in the wind
  brush.fillStyle = fold
  brush.beginPath()
  brush.moveTo(0.05, -0.31)
  brush.bezierCurveTo(0.14, -0.2, 0.17 + wind * 0.05, -0.06, 0.25 + wind * 0.07, 0.05 - wind * 0.03)
  brush.quadraticCurveTo(0.13, 0.1, 0.02, 0.05)
  brush.fill()
  brush.fillStyle = cloak
  brush.beginPath()
  brush.moveTo(-0.05 - bent, -0.335)
  brush.bezierCurveTo(-0.11 - bent, -0.25, -0.1, -0.12, -0.16, -0.05)
  // over the knee, and down the leg
  brush.bezierCurveTo(-0.24, 0.0, -0.215, 0.12, -0.19, 0.2)
  brush.lineTo(-0.1, 0.215)
  brush.bezierCurveTo(-0.1, 0.1, 0.02, 0.09, 0.13, 0.06)
  brush.bezierCurveTo(0.13, -0.08, 0.12, -0.24, 0.05, -0.33)
  brush.quadraticCurveTo(0.0, -0.36, -0.05 - bent, -0.335)
  brush.fill()
  // the foot, and the arm that holds the rein
  brush.fillStyle = fold
  brush.beginPath()
  brush.ellipse(-0.165, 0.222, 0.045, 0.017, 0.15, 0, Math.PI * 2)
  brush.fill()
  brush.strokeStyle = fold
  brush.lineCap = 'round'
  brush.lineWidth = 0.03
  brush.beginPath()
  brush.moveTo(0.02, -0.26)
  brush.quadraticCurveTo(0.02, -0.12, -0.15, -0.125)
  brush.stroke()
  brush.translate(-0.02 - bent * 1.6, -0.415 + bent * 0.4)
  paintHead(brush, colours, wind)
  brush.restore()
}

/** On his feet before the gate, with his staff: his own feet are at 0. */
export function paintStanding(brush: Brush, time: number, colours: RiderColours) {
  const { cloak, fold, trim } = colours
  const wind = Math.sin(time * 0.0018) * 0.5
  brush.strokeStyle = trim
  brush.lineCap = 'round'
  brush.lineWidth = 0.016
  brush.beginPath()
  brush.moveTo(-0.17, -0.62)
  brush.lineTo(-0.19, 0)
  brush.stroke()
  brush.fillStyle = cloak
  brush.beginPath()
  brush.moveTo(-0.05, -0.645)
  brush.bezierCurveTo(-0.12, -0.5, -0.1, -0.2, -0.12, -0.015)
  brush.quadraticCurveTo(0.02, 0.012, 0.14 + wind * 0.02, -0.02)
  brush.bezierCurveTo(0.12, -0.24, 0.13, -0.5, 0.06, -0.64)
  brush.quadraticCurveTo(0, -0.67, -0.05, -0.645)
  brush.fill()
  brush.fillStyle = fold
  brush.beginPath()
  brush.moveTo(0.05, -0.6)
  brush.bezierCurveTo(0.1, -0.44, 0.07, -0.2, 0.09 + wind * 0.01, -0.012)
  brush.lineTo(0.14 + wind * 0.02, -0.02)
  brush.bezierCurveTo(0.12, -0.24, 0.13, -0.5, 0.05, -0.6)
  brush.fill()
  brush.strokeStyle = cloak
  brush.lineWidth = 0.05
  brush.beginPath()
  brush.moveTo(-0.04, -0.56)
  brush.quadraticCurveTo(-0.1, -0.44, -0.165, -0.48)
  brush.stroke()
  brush.save()
  brush.translate(-0.01, -0.725)
  paintHead(brush, colours, wind)
  brush.restore()
}
