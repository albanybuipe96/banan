/** A city of the journey: its houses and walls, with the buildings it is known by. Painted once. */
import type { CityPlan, Landmark } from './city-plans'
import { seededRandom } from '@/domain/drills/random'
import { glow, pointedArch, type Brush } from './paint'

/** Every measure below is in the city's height, its foot at 0, 0 and up being less. */
type Draw = (brush: Brush, mark: Landmark, plan: CityPlan) => void

/** The side away from the light is darker. */
function lit(brush: Brush, x: number, wide: number, light: string, dark: string) {
  const fill = brush.createLinearGradient(x - wide / 2, 0, x + wide / 2, 0)
  fill.addColorStop(0, light)
  fill.addColorStop(0.45, light)
  fill.addColorStop(1, dark)
  return fill
}

function block(brush: Brush, x: number, foot: number, wide: number, tall: number) {
  brush.fillRect(x - wide / 2, foot - tall, wide, tall)
}

function teeth(brush: Brush, x: number, top: number, wide: number, size: number) {
  const count = Math.max(Math.round(wide / size / 2), 1)
  const step = wide / count
  for (let i = 0; i < count; i++) {
    brush.fillRect(x - wide / 2 + step * (i + 0.2), top - size, step * 0.6, size * 1.1)
  }
}

function domeOn(brush: Brush, x: number, foot: number, wide: number) {
  const half = wide / 2
  brush.beginPath()
  brush.moveTo(x - half, foot)
  brush.bezierCurveTo(
    ...([x - half * 1.24, foot - wide * 0.43] as const),
    ...([x - half * 0.32, foot - wide * 0.6] as const),
    ...([x, foot - wide * 0.82] as const),
  )
  brush.bezierCurveTo(
    ...([x + half * 0.32, foot - wide * 0.6] as const),
    ...([x + half * 1.24, foot - wide * 0.43] as const),
    ...([x + half, foot] as const),
  )
  brush.fill()
}

const DRAW: Readonly<Record<Landmark['kind'], Draw>> = {
  /** A dome on its drum. */
  dome(brush, { x, size, colour }, { look }) {
    brush.fillStyle = lit(brush, x, size, look.wall, look.shade)
    block(brush, x, 0, size * 1.3, size * 0.5)
    block(brush, x, -size * 0.48, size * 0.98, size * 0.22)
    brush.fillStyle = lit(brush, x, size, colour ?? look.wall, look.domeShade)
    domeOn(brush, x, -size * 0.7, size)
    block(brush, x, -size * 1.48, size * 0.03, size * 0.16)
  },
  /** A tall round minaret with a balcony. */
  round(brush, { x, size }, { look }) {
    const wide = size * 0.1
    brush.fillStyle = lit(brush, x, wide, look.wall, look.shade)
    block(brush, x, 0, wide, size * 0.78)
    block(brush, x, -size * 0.62, wide * 1.8, size * 0.035)
    block(brush, x, -size * 0.78, wide * 0.7, size * 0.1)
    brush.fillStyle = lit(brush, x, wide, look.dome, look.domeShade)
    domeOn(brush, x, -size * 0.88, wide * 0.95)
  },
  /** A square tower, a smaller one on it, and a little dome. */
  square(brush, { x, size }, { look }) {
    const wide = size * 0.2
    brush.fillStyle = lit(brush, x, wide, look.wall, look.shade)
    block(brush, x, 0, wide, size * 0.7)
    teeth(brush, x, -size * 0.7, wide, size * 0.03)
    block(brush, x, -size * 0.7, wide * 0.55, size * 0.17)
    brush.fillStyle = look.window
    for (const at of [0.3, 0.5]) {
      pointedArch(brush, x, -size * at, wide * 0.24, size * 0.09)
      brush.fill()
    }
    brush.fillStyle = lit(brush, x, wide, look.dome, look.domeShade)
    domeOn(brush, x, -size * 0.87, wide * 0.5)
  },
  /** A tall house of many floors, with white bands and white around its windows. */
  tower(brush, { x, size }, { look }) {
    const wide = 0.22
    brush.fillStyle = lit(brush, x, wide, look.wall, look.shade)
    block(brush, x, 0, wide, size)
    teeth(brush, x, -size, wide, 0.02)
    for (let floor = 0.26; floor < size - 0.06; floor += 0.13) {
      brush.fillStyle = look.dome
      block(brush, x, -floor + 0.035, wide, 0.009)
      for (const side of [-0.055, 0.055]) {
        brush.fillStyle = look.dome
        pointedArch(brush, x + side, -floor, 0.056, 0.082)
        brush.fill()
        brush.fillStyle = look.window
        pointedArch(brush, x + side, -floor, 0.03, 0.058)
        brush.fill()
      }
    }
  },
  /** A long hall of arches under a sloping roof. */
  hall(brush, { x, size, colour }, { look }) {
    const tall = size * 0.24
    brush.fillStyle = lit(brush, x, size, look.wall, look.shade)
    block(brush, x, 0, size, tall)
    brush.fillStyle = colour ?? look.roof
    brush.beginPath()
    brush.moveTo(x - size * 0.54, -tall)
    brush.lineTo(x - size * 0.47, -tall - size * 0.09)
    brush.lineTo(x + size * 0.47, -tall - size * 0.09)
    brush.lineTo(x + size * 0.54, -tall)
    brush.fill()
    brush.fillStyle = look.window
    for (let arch = 0; arch < 9; arch++) {
      pointedArch(brush, x + size * (arch - 4) * 0.108, 0, size * 0.07, tall * 0.72)
      brush.fill()
    }
  },
}

function paintHouses(brush: Brush, plan: CityPlan, row: 0 | 1) {
  const { look, seed, wide } = plan
  const random = seededRandom(seed + row * 11)
  for (let at = -wide; at < wide; at += 0.1 + random() * 0.13) {
    const [across, away] = [0.15 + random() * 0.14, Math.abs(at) / wide]
    const tall = (row ? 0.1 + random() * 0.13 : 0.2 + random() * 0.17) * (1 - away * 0.45)
    brush.fillStyle = lit(brush, at, across, row ? look.wall : look.back, look.shade)
    block(brush, at, 0, across, tall)
    for (let i = 0; i < 3; i++) {
      const [x, y] = [at + (random() - 0.5) * across * 0.7, -tall * (0.35 + random() * 0.45)]
      if (random() < 0.35) continue
      if (look.isLit) glow(brush, x, y, 0.06, 'rgb(255 196 100 / 45%)', 'rgb(255 180 80 / 0%)')
      brush.fillStyle = look.window
      brush.fillRect(x, y, 0.014, 0.026)
    }
  }
}

function paintWall(brush: Brush, { look, wide }: CityPlan) {
  brush.fillStyle = look.wall
  block(brush, 0, 0.02, wide * 2.2, 0.11)
  teeth(brush, 0, -0.09, wide * 2.2, 0.022)
  brush.fillStyle = look.shade
  block(brush, 0, 0.02, wide * 2.2, 0.03)
  for (let tower = -3; tower <= 3; tower++) {
    const x = (tower * wide * 1.06) / 3
    brush.fillStyle = lit(brush, x, 0.1, look.wall, look.shade)
    block(brush, x, 0.02, 0.1, 0.17)
    teeth(brush, x, -0.15, 0.1, 0.022)
  }
  brush.fillStyle = lit(brush, 0, 0.24, look.wall, look.shade)
  block(brush, 0, 0.02, 0.24, 0.23)
  teeth(brush, 0, -0.21, 0.24, 0.022)
  brush.fillStyle = look.window
  pointedArch(brush, 0, 0.02, 0.1, 0.16)
  brush.fill()
}

/** @param tall the height, in pixels, that the plan calls 1. The foot of the city is at x, y. */
export function paintCity(brush: Brush, x: number, y: number, tall: number, plan: CityPlan) {
  brush.save()
  brush.translate(x, y)
  brush.scale(tall, tall)
  paintHouses(brush, plan, 0)
  for (const mark of plan.landmarks) DRAW[mark.kind](brush, mark, plan)
  paintHouses(brush, plan, 1)
  if (plan.isWalled) paintWall(brush, plan)
  brush.restore()
}
