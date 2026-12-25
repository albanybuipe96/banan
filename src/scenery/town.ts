/** A walled town by the water, with its domes and minarets. Its foot is at x, y. */
import { seededRandom } from '@/domain/drills/random'
import { glow, type Brush } from './paint'

export interface TownLook {
  colour: string
  /** The colour of its lit windows; null by day. */
  windows: string | null
}

function minaret(brush: Brush, x: number, y: number, tall: number) {
  const wide = tall * 0.085
  brush.fillRect(x - wide / 2, y - tall * 0.8, wide, tall * 0.8)
  for (const at of [0.42, 0.68]) brush.fillRect(x - wide, y - tall * at, wide * 2, tall * 0.022)
  brush.beginPath()
  brush.moveTo(x - wide * 0.6, y - tall * 0.8)
  brush.lineTo(x, y - tall)
  brush.lineTo(x + wide * 0.6, y - tall * 0.8)
  brush.fill()
}

function dome(brush: Brush, x: number, y: number, wide: number) {
  brush.fillRect(x - wide * 0.55, y - wide * 0.42, wide * 1.1, wide * 0.42)
  brush.beginPath()
  brush.moveTo(x - wide / 2, y - wide * 0.42)
  brush.bezierCurveTo(
    x - wide * 0.62,
    y - wide * 0.85,
    x - wide * 0.16,
    y - wide * 1.02,
    x,
    y - wide * 1.24,
  )
  brush.bezierCurveTo(
    x + wide * 0.16,
    y - wide * 1.02,
    x + wide * 0.62,
    y - wide * 0.85,
    x + wide / 2,
    y - wide * 0.42,
  )
  brush.fill()
}

export function paintTown(brush: Brush, x: number, y: number, tall: number, look: TownLook) {
  const random = seededRandom(33)
  brush.fillStyle = look.colour
  const houses: [number, number, number][] = []
  for (let at = -2.6; at < 2.6; at += 0.2 + random() * 0.2) {
    const high = tall * (0.14 + random() * 0.26) * (1 - Math.abs(at) * 0.18)
    houses.push([x + at * tall, high, tall * (0.22 + random() * 0.2)])
  }
  for (const [left, high, wide] of houses) brush.fillRect(left, y - high, wide, high + 4)
  dome(brush, x, y - tall * 0.12, tall * 0.62)
  dome(brush, x - tall * 1.35, y - tall * 0.06, tall * 0.34)
  dome(brush, x + tall * 1.5, y - tall * 0.05, tall * 0.28)
  minaret(brush, x - tall * 0.62, y, tall * 1.25)
  minaret(brush, x + tall * 0.66, y, tall * 1.25)
  minaret(brush, x + tall * 1.95, y, tall * 0.8)
  if (!look.windows) return
  for (const [left, high, wide] of houses) {
    for (let window = 0; window < 3; window++) {
      if (random() < 0.45) continue
      const [atX, atY] = [left + wide * (0.2 + random() * 0.6), y - high * (0.2 + random() * 0.6)]
      glow(
        brush,
        atX,
        atY,
        tall * 0.09,
        `color-mix(in srgb, ${look.windows} 55%, transparent)`,
        'rgb(255 180 80 / 0%)',
      )
      brush.fillStyle = look.windows
      brush.fillRect(atX - tall * 0.012, atY - tall * 0.018, tall * 0.024, tall * 0.036)
    }
  }
}
